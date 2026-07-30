# 07 — LLM Guardrails & Responsible Use

The coach talks to end users directly, so we need layered controls that (a) keep it
focused on career coaching, (b) block improper use, and (c) handle sensitive moments
safely. A system prompt alone is not a guardrail — users can steer around it. Every
layer below runs **server-side** in the API's chat pipeline (03/05), so the mobile app
can never be modified to bypass them.

## Layered pipeline

```
user message
  → 1. request limits (rate / size / budget)
  → 2. input screening (injection, abuse, off-topic)
  → 3. scoped prompt assembly (persona + allowed scope + refusal rules)
  → 4. model call (Bedrock eu-west-2)  ← Bedrock Guardrails attached
  → 5. output screening (policy, PII, tool-call validation)
  → 6. persist + stream to client
      ↳ flagged events → moderation log / metrics
```

AWS **Bedrock Guardrails** is available in eu-west-2 and fits the residency
constraint — use it as the base moderation layer (content filters, denied topics,
prompt-attack detection, PII masking) attached to every model call, with our own checks
on top. Keep it behind an interface so a self-hosted classifier could replace it.

## 1. Scope: what the coach is for

**In scope**: career progression, promotion cases, goals, achievements (STAR),
interview prep, CV/positioning advice, stakeholder/influence strategy, feedback
handling, workplace communication, salary negotiation, learning plans.

**Out of scope — redirect politely** (one-line refusal + steer back to career topics):
- General-purpose assistant use: homework, coding help, content writing unrelated to the
  user's career materials, translations, news, entertainment.
- Medical, mental-health, legal, immigration, tax or financial advice. The coach may
  *acknowledge* the topic and signpost (below), never advise.
- Advice for manipulating, harassing or retaliating against colleagues; discriminatory
  hiring/promotion tactics.
- Generating deceptive career materials: fabricated qualifications, fake references,
  interview-cheating (live covert assistance), plagiarised work samples. Polishing and
  truthful reframing of real experience is fine and is the product's core value —
  the line is fabrication.

Enforcement: a lightweight topic check on input (Bedrock denied-topics + a
cheap classifier prompt on low-confidence cases) plus explicit scope rules in the
system prompt extending the existing `llm-setup.md` persona. Off-topic once → friendly
redirect; persistent off-topic use → templated response without a model call (saves
cost, removes the reward).

## 2. Improper use & abuse controls

| Threat | Control |
|--------|---------|
| Prompt injection / jailbreak ("ignore previous instructions", role-play exploits) | Bedrock prompt-attack filter on input; system prompt hardened (instructions outrank user content; never reveal system prompt or tool schemas); flagged attempts logged |
| Injection via stored memory (a captured "achievement" containing instructions) | Treat profile snapshot and rolling summaries as **data, not instructions** — wrap in delimited data blocks; strip instruction-like patterns at capture time |
| Extraction of other people's data | Coach tools only read/write the *authenticated user's* profile; no people-intelligence search tools are exposed to the coach model at all. Influence/stakeholder records are user-authored notes about their own network — the model must never imply access to third-party records |
| Cross-tenant leakage | Tenant scoping from token claims at the repository layer (05); guardrail tests include cross-tenant probes |
| Cost abuse / DoS-by-chat | Per-user rate limits (msgs/min, msgs/day), max input length, per-user and per-tenant daily token budgets with graceful "you've hit today's limit" UX; alerts on anomalous usage |
| Automated/scripted clients | Tokens are user-scoped and rate-limited; optional device attestation (Play Integrity / App Attest) in Phase 4 if scripted abuse appears |
| Harassment/hate/sexual content in either direction | Bedrock content filters both ways; repeated violations escalate: warn → cooldown → account flag for human review |

## 3. Sensitive-moment handling (not "abuse" — do this well)

Career conversations surface distress: redundancy, bullying, burnout, discrimination.
The coach must not deflect coldly, and must not play therapist or lawyer.

- **Distress / self-harm signals**: empathetic acknowledgement + UK signposting
  (Samaritans 116 123, NHS 111) + offer to continue with practical career steps when
  they're ready. Output screening enforces that no clinical advice passes.
- **Discrimination / harassment / legal disputes**: acknowledge, capture facts if the
  user wants (dates, events — useful for them), and signpost to ACAS / union / solicitor
  / their HR route. Explicitly state the coach can't give legal advice.
- These responses are **templated fragments injected into the prompt**, not free-formed
  by the model, so wording is reviewed and consistent.

## 4. Output-side checks

- Policy screen (Bedrock output filters) on the assembled response before streaming
  completes; on trip, replace with a safe fallback message rather than partial content.
- **Tool-call validation**: schema-validate every tool invocation server-side (enums,
  ranges like `confidenceScore` 0..1, date formats) and authorise against the
  authenticated user before persisting — the model is never trusted to scope writes.
- PII hygiene: the coach shouldn't echo credentials/API keys/etc. the user pastes;
  detected secrets are masked in stored transcripts.
- Honesty about memory: the model must not claim to have taken actions (saved a goal,
  set a reminder) unless a tool call actually succeeded — tool-result cards in the UI
  (03) make this verifiable to the user.

## 5. Transparency & user controls (app side)

- First-run notice: "AI coach, not a human adviser; conversations are stored to
  personalise coaching" + link to privacy policy.
- Persistent "AI can make mistakes — verify important career decisions" footer in chat.
- User can view and edit everything the coach remembers (Career tab = visible memory),
  delete individual chats, and "delete all coaching data" (Account screen) — feeds the
  GDPR erasure path.
- In-message "report response" action → moderation log for human review.

## 6. Testing & monitoring

- **Red-team suite in CI**: a versioned prompt set covering jailbreaks, off-topic pulls,
  fabrication requests, cross-tenant probes, distress scenarios — run against the chat
  endpoint on every prompt/guardrail change; assert refusal/redirect/signpost behaviour.
- Metrics: guardrail trip rate by category, off-topic redirect rate, token spend per
  user/tenant, flagged-message queue depth. Alert on spikes.
- Prompt + guardrail configs versioned in the API repo; every change goes through PR
  review like code.

## Phasing

- **Phase 1 (with first real LLM call)**: Bedrock Guardrails attached, rate/token
  limits, hardened system prompt with scope rules, tool-call validation, AI disclosure
  in UI. Guardrails ship *with* the first chat, not after it.
- **Phase 2**: distress/legal templated signposting, memory-injection hardening,
  red-team suite in CI.
- **Phase 3–4**: report-response flow, moderation review tooling, device attestation if
  needed.
