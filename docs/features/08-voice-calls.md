# 08 — Daily Voice Call (Emulated Audio Call + Transcription)

## Concept

A daily 10–15 minute "check-in call" with the coach, presented like a phone call:
full-screen call UI, the coach speaks, the user speaks back, live captions on screen.
The whole call is transcribed; the transcript is saved as a chat thread and flows into
the same memory pipeline as text chats (03), so the daily call becomes the primary
progress-tracking ritual ("Yesterday you said you'd talk to your manager — how did it go?").

## Architecture: two options

### Option A — Composed pipeline: STT → LLM → TTS (recommended)

```text
app mic ──PCM over WebSocket──▶ API call session
                                 ├─ Amazon Transcribe (streaming STT, eu-west-2)
                                 ├─ turn detection (VAD + endpointing)
                                 ├─ existing chat pipeline (guardrails 07 + memory 03,
                                 │   Bedrock Claude, eu-west-2)
                                 └─ Amazon Polly (TTS, eu-west-2)
app speaker ◀──audio frames + caption events──┘
```

- **Fully eu-west-2**: Transcribe, Bedrock and Polly all run in London — the only
  option that cleanly satisfies the UK data-residency constraint today.
- Reuses the text-chat pipeline: same guardrails, same tool calls, same memory writes.
  Voice is a transport, not a second brain.
- Latency budget ~1.5–2.5s per turn (endpoint detection ~300–500ms + LLM first token
  ~500–900ms + TTS first byte ~300ms). Acceptable for a coaching cadence; stream TTS
  sentence-by-sentence as LLM tokens arrive to hit it.
- Voice replies are prompted to be *short and spoken-style* (≤ ~80 words per turn),
  which is both better coaching UX and the main cost lever.

### Option B — Realtime speech-to-speech model (not now)

Single model handles audio-in/audio-out (e.g. OpenAI Realtime, Amazon Nova Sonic).
Lower latency and more natural prosody, **but**: OpenAI processes in the US (open
residency question), Nova Sonic is not available in eu-west-2, and indicative pricing
is roughly 5–10× Option A per minute. Revisit if/when a suitable model lands in London.
The call-session interface should hide the pipeline so we can swap later.

## Client (Expo)

- Call screen: coach avatar, timer, live captions (partial transcripts), mute,
  end-call. Keep-awake + audio session in voice-chat mode (enables platform echo
  cancellation — critical since coach audio plays from the speaker while the mic is hot).
- `expo-audio` recording streaming 16kHz PCM frames over WebSocket; playback of
  streamed TTS. Barge-in: if the user starts speaking mid-reply, stop playback and
  cancel generation server-side.
- Background/lock-screen calls: no — first version keeps calls foreground-only
  (simpler; the iOS background-audio entitlement can come later if wanted).
- Daily ritual mechanics: user picks a call window (e.g. "mornings"), local/push
  reminder, streak indicator, and a **15-minute cap** — at ~13 min the coach starts
  wrapping up ("Let's park the rest for tomorrow — here's what I'm noting down").
  The cap is both product design and the cost ceiling.

## Transcription & memory

- Live: partial transcripts render as captions; final segments become `user` messages,
  coach replies are already text before TTS — the transcript is exact, not re-derived.
- Persisted as a chat of `kind: 'call'` (one per day, titled by date); visible in the
  Focus list under "Calls" and fully readable/searchable afterwards.
- Post-call job: same summarise-back distillation as focus chats (03) — outcomes and
  commitments merge into the career profile + main-chat rolling summary; tool calls
  (capture_goal etc.) already fired live during the call.
- Accessibility bonus: captions make the feature usable for hard-of-hearing users, and
  a "read transcript instead" path exists for every call.

## Cost model — 10–15 min daily call

Assumptions: 12.5 min average call, 30 calls/month per active daily user; speaking time
~50/50 user/coach; coach speaks ~900 words ≈ 5,800 chars per call; ~12 LLM turns per
call, cumulative ~80K input tokens (mostly prompt-cached) + ~2K output tokens.
Prices as of July 2026 — re-verify at build time.

### Per component, per call

| Component | Basis | Per call |
| --------- | ----- | ------- |
| STT — Transcribe streaming | $0.024/min × 12.5 min (whole call streamed) | $0.30 |
| STT (VAD-gated, mic-hot only ≈ 60%) | $0.024/min × 7.5 min | $0.18 |
| LLM — Claude Haiku (Bedrock) | ~80K in / 2K out, light caching | ~$0.09 |
| LLM — Claude Sonnet (Bedrock) | same, with prompt caching | ~$0.10–0.30 |
| TTS — Polly Neural | $16/M chars × 5.8K | $0.09 |
| TTS — Polly Generative (nicer voice) | $30/M chars × 5.8K | $0.17 |
| Infra (WebSocket session, compute) | negligible at this scale | ~$0.01 |

### Per call and per month (30 calls)

| Tier | Stack | Per call | Per user / month |
| ---- | ----- | -------: | ---------------: |
| Budget | VAD-gated STT + Haiku + Polly Neural | ~$0.37 | **~£9 (~$11)** |
| Standard (recommended) | Full-call STT + Sonnet (cached) + Polly Neural | ~$0.55 | **~£13 (~$17)** |
| Premium voice | Full-call STT + Sonnet + Polly Generative | ~$0.77 | **~£18 (~$23)** |
| (Reference) Realtime S2S e.g. OpenAI Realtime | audio-token pricing | ~$2–4 | ~$60–120 + residency problem |

Takeaways:

- **Order of £10–£18/user/month** for a genuinely daily caller — this must be priced
  into the plan/subscription tier that includes voice; it cannot sit in a free tier.
- Real blended cost will be lower: realistic adherence is 15–20 calls/month, and calls
  average nearer 10 min than 15.
- Biggest levers, in order: number/length of calls (the 15-min cap), model choice
  (Haiku vs Sonnet — start Sonnet, evaluate Haiku for calls specifically), TTS engine,
  VAD-gated transcription, prompt caching (the profile snapshot + system prompt is
  identical across turns — cache hit on every turn).
- Cost controls (extends 07): per-user daily call allowance (1/day), hard 15-min cap,
  monthly voice-minute budget per tenant, metering per call stored with the transcript.

### Text chat for comparison

The same month of *text* coaching (say 300 messages) costs well under £2 — voice is
~10× text per interaction-minute. Expected, but worth stating for pricing decisions.

## API additions (extends 05)

| Endpoint | Purpose |
| -------- | ------- |
| `POST /v1/coach/calls` | Start call session → `{ callRef, wsUrl, sessionToken }`; enforces daily allowance |
| `WS /v1/coach/calls/{ref}/stream` | Bidirectional: client sends PCM frames + control events (mute, barge-in, hangup); server sends caption events, TTS audio frames, tool-event cards, wrap-up signal |
| `POST /v1/coach/calls/{ref}/end` | Close + trigger post-call summarise-back; returns call summary |
| `GET /v1/coach/calls` | Call history (chat threads of kind `call`) |

Server holds the Transcribe/Polly/Bedrock streams; one call session = one process/task
with a hard 15-min TTL. Guardrail pipeline (07) runs on every turn exactly as in text.

## Phasing

- **Phase 3 spike** (with focus chats): latency prototype — Expo mic → WS → Transcribe
  → canned reply → Polly. Validates the audio path and echo cancellation before
  committing.
- **Phase 4**: full call feature (daily ritual UX, caps, metering, transcripts).
- Later: background audio, CarPlay/Android Auto ("call your coach on the commute"),
  speech-to-speech swap if a London-resident model appears.

Sources: [Amazon Transcribe pricing](https://aws.amazon.com/transcribe/pricing/), [Amazon Polly pricing](https://aws.amazon.com/polly/pricing/)
