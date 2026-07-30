# Chikara Coach App — Feature Plan

Mobile-first AI career coach for Android, iPhone and (optionally) Web. This is a new
standalone application; it consumes the existing Chikara People Intelligence API and
evolves the career-coach prototype currently living at
`chikara-people-intelligence-app/src/app/(main)/toolbox/career-coach`.

## Documents

| Doc | Covers |
|-----|--------|
| [01-tech-stack.md](01-tech-stack.md) | Framework research & recommendation (React Native + Expo) |
| [02-authentication.md](02-authentication.md) | Two-part login: single users & tenant users (slug + credentials) |
| [03-chat-system.md](03-chat-system.md) | Main Chat with persistent memory + Focus Chats |
| [04-career-data.md](04-career-data.md) | Career journey data (overview, activities, goals, influence) on mobile |
| [05-api-requirements.md](05-api-requirements.md) | New/changed endpoints needed in chikara-people-intelligence-api |
| [06-mobile-ux.md](06-mobile-ux.md) | Navigation, offline behaviour, notifications, mobile patterns |
| [07-guardrails.md](07-guardrails.md) | LLM guardrails: scope enforcement, misuse prevention, sensitive-moment handling |
| [08-voice-calls.md](08-voice-calls.md) | Daily 10–15 min voice call: architecture, transcription, cost model |

## Product summary

1. **Login** — two paths from one screen:
   - *Individual users*: username + password (and later social/magic-link), same as the Chikara app.
   - *Tenant users*: tenant slug + username + password; all subsequent API calls are tenant-scoped.
2. **Chat-based UI**:
   - **Main Chat** — the long-running coaching relationship. Retains overall memory of the
     user's career journey and progress; every conversation enriches a persistent career profile.
   - **Focus Chats** — user-initiated, scoped sessions (e.g. "Promotion case", "Interview prep",
     "Salary negotiation"). They read from the shared career profile but keep their own thread;
     key outcomes are summarised back into main memory.
3. **Career data** — the four panels of the existing prototype (Career Overview,
   Activities & Evidence, Strategic Goals, Network & Influence) redesigned as
   mobile screens, populated by the LLM tool-calls already sketched in
   `CareerCoach/llm-tools/schemas.ts` (capture_goal, capture_achievement,
   capture_influence, capture_stakeholder, coach_next_steps, summarize_progress).
4. **Platforms** — Android + iOS from one codebase, with a web build available from the
   same project (see 01-tech-stack).

## Existing assets to reuse

| Asset | Location | State |
|-------|----------|-------|
| Coach UI prototype (chat + 4 tabs) | `chikara-people-intelligence-app/src/components/Pages/Toolbox/CareerCoach/` | UI only; AI replies are simulated |
| LLM tool schemas | `.../CareerCoach/llm-tools/schemas.ts` | Defined, not wired |
| Coach system prompt | `.../CareerCoach/llm-tools/llm-setup.md` | Draft ("Chikara Career Coach", STAR/GROW) |
| Domain types | `.../CareerCoach/types.ts` | Candidate, Achievement, Goal, Influence, Stakeholder |
| Credentials auth | API `POST /v1/auth/credentials` + app NextAuth config | Live; returns `{user, token}`, user may carry `tenant` |
| Tenant slug resolution | API `Tenants::findBySlug` (used by portal auth) | Live |

## Constraints

- **UK data residency**: all storage and model inference must stay in `eu-west-2` (London).
  No `us-east-1` resources. This applies to chat history, career profile data, push
  notification services and the LLM provider (e.g. AWS Bedrock in eu-west-2).
- Backend work happens in `chikara-people-intelligence-api` (PHP); this repo is client-only.

## Suggested phasing

1. **Phase 1 — Foundation**: Expo app scaffold, two-part login, session handling, Main Chat
   with real streamed LLM responses and server-side persistence — shipped with baseline
   guardrails (scope rules, Bedrock Guardrails, rate/token limits; see 07-guardrails.md).
2. **Phase 2 — Memory & data capture**: tool-calling wired to career profile
   (goals/achievements/influence/stakeholders), career data screens read live data.
3. **Phase 3 — Focus Chats**: create/list/archive focus chats, summarise-back-to-memory;
   voice-call latency spike (08-voice-calls.md).
4. **Phase 4 — Voice, polish & stores**: daily voice call, push notifications, offline
   cache, app-store submission (EAS), optional web deployment.
