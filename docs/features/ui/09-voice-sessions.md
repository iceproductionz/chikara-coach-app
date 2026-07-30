# 09 — Voice Sessions (chat ⇄ audio call)

The Main Chat can escalate to a live audio conversation with the coach. Voice is not a
separate surface: the call runs **above the chat thread**, spoken turns appear as
transcript bubbles in the same message list (tagged "🎙 spoken"), and the user can type
while talking. Approved UX in `Chikara Coach App v2.dc.html`.

## UX spec

- **Entry**: phone icon in the Main Chat app bar (hidden while a call is active).
- **In call**: a persistent banner sits between app bar and message list:
  `🎤 Voice session · MM:SS ……… End & summarise`. Banner background = primary.
- **Transcript**: each finalised utterance is appended to the thread as a normal
  message with `spoken: true` (coach left, user right). Interim/partial ASR text may
  render in the banner area but is not persisted until finalised.
- **In-call tool calls**: the LLM can fire the same capture tools mid-call; results
  render as the standard inline tool cards ("Achievement updated") with tap-through.
- **End & summarise**: stops audio, then the coach posts a closing message + a
  "Memory updated · Voice session · MM:SS" card; transcript is distilled into the
  career profile and rolling summary (same write-back as focus chats, 03).
- Interruptions: incoming OS call / app background → auto-pause, banner shows
  "paused"; 60s grace then auto-end-and-summarise.
- Accessibility: live captions are the transcript itself; all controls ≥44pt.

## Architecture (residency-constrained)

All inference stays in **eu-west-2**, so a US-hosted end-to-end speech API is out.
Pipeline composed from EU-resident services:

```
mic (app) ──PCM/Opus──▶ API (WebSocket, PHP or sidecar)
   ├─ ASR: Amazon Transcribe Streaming (eu-west-2)      → partial + final text
   ├─ LLM: Claude via Bedrock (eu-west-2), same prompt   → streamed reply + tool calls
   │        assembly as text chat (03) + "voice mode"
   │        style hint (short conversational turns)
   └─ TTS: Amazon Polly (eu-west-2, neural EN-GB voice)  → audio chunks back to app
```

- **Transport**: one WebSocket per call (`wss …/v1/coach/chats/{ref}/voice`); events:
  `asr.partial`, `asr.final`, `assistant.delta`, `assistant.audio`, `tool.event`,
  `call.ended`. Reuse message persistence from 03 — every `asr.final` and completed
  assistant turn is stored as a `ChatMessage` with `spoken: true`.
- **Client audio**: `expo-av` / `expo-audio` for capture + playback; echo cancellation
  via OS voice-processing mode; barge-in = stop TTS playback when user starts talking
  (VAD on device or server).
- **Latency target**: < 1.5s utterance-end → first TTS audio. If the PHP API can't
  hold WebSockets comfortably, run a small Node/Go voice gateway in eu-west-2 that
  calls the same internal services.
- **Fallback (Phase 4a)**: if streaming voice slips, ship **voice notes**: hold-to-talk
  → upload → Transcribe batch → normal chat turn. Same data model (`spoken: true`).

## Data model additions

```ts
interface ChatMessage {           // extends 03
  spoken?: boolean;               // rendered with 🎙 tag
}
interface VoiceCall {
  reference: string;
  chatRef: string;
  startedAt: string;
  endedAt?: string;
  durationSecs?: number;
  summaryMessageRef?: string;     // the closing "Memory updated" message
}
```

`GET /v1/coach/chats/{ref}` gains `activeCall?: VoiceCall` so a re-opened app can
rejoin or close out a dangling call.

## Out of scope (launch)

- Voice for focus chats (main chat only first; the plumbing is chat-agnostic).
- Wake word, dedicated voice-only screen, call recording/audio retention — transcripts
  only; raw audio is discarded after ASR (state this in the privacy policy).
