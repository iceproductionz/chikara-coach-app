# Chikara Coach App — Feature Plan

Mobile-first AI career coach for Android, iPhone and (optionally) Web. This is a new
standalone application; it consumes the existing Chikara People Intelligence API and
evolves the career-coach prototype currently living at
`chikara-people-intelligence-app/src/app/(main)/toolbox/career-coach`.

> **Updated July 2026** after the design-prototype phase. New: subscription/payments
> (08), voice sessions (09), and a full UI spec from the approved hi-fi prototype (07).
> The Focus tab is now a **Dashboard**; branding is "Career Coach. by Chikara
> Intelligence"; visual system matches the parent app (Tailwind tokens, Satoshi,
> primary `#5750F1`).

## Documents

| Doc | Covers |
|-----|--------|
| [01-tech-stack.md](01-tech-stack.md) | Framework research & recommendation (React Native + Expo) |
| [02-authentication.md](02-authentication.md) | Two-part login: single users & tenant users (slug + credentials); post-login subscription gate |
| [03-chat-system.md](03-chat-system.md) | Main Chat with persistent memory + Focus Chats; dashboard navigation |
| [04-career-data.md](04-career-data.md) | Career journey data (overview, activities, goals, influence) on mobile |
| [05-api-requirements.md](05-api-requirements.md) | New/changed endpoints needed in chikara-people-intelligence-api |
| [06-mobile-ux.md](06-mobile-ux.md) | Navigation, offline behaviour, notifications, mobile patterns |
| [07-ui-design-system.md](07-ui-design-system.md) | **NEW** — hi-fi UI spec: tokens, screens, components, branding (from approved prototype) |
| [08-payments-subscription.md](08-payments-subscription.md) | **NEW** — £8.99/mo, 3-day free trial, Stripe integration, store-policy considerations |
| [09-voice-sessions.md](09-voice-sessions.md) | **NEW** — chat ⇄ audio-call hybrid: live transcript, in-call tool captures, summarise-back |
| [10-screen-specs.md](10-screen-specs.md) | **NEW** — page-by-page expectations for all 11 screens (purpose → elements → interactions → states → data/API), from the approved prototype |

## Product summary

1. **Login** — two paths from one screen (segmented Individual / Organisation):
   - *Individual users*: username + password; after first sign-in they hit the
     **subscription gate**: 3-day free trial, then £8.99/month via Stripe (08).
   - *Tenant users*: tenant slug + username + password; tenant-scoped API calls;
     billing covered by the organisation — no paywall.
2. **Chat-based UI** (messenger-style, coach as a contact):
   - **Main Chat** — the long-running coaching relationship with persistent memory.
   - **Focus Chats** — scoped sessions created from templates; outcomes summarised
     back into main memory.
   - **Voice sessions** — any Main Chat can escalate to an audio call; spoken turns
     appear as transcript bubbles in the same thread (09).
3. **Dashboard** — the Focus tab is a dashboard: stats row, "Continue" row into Main
   Chat, live + archived focus sessions, FAB → template picker bottom sheet.
4. **Career data** — four screens (Overview, Activities & Evidence, Strategic Goals,
   Network & Influence) fed by LLM tool-calls (`capture_goal`, `capture_achievement`,
   `capture_influence`, `capture_stakeholder`, `coach_next_steps`, `summarize_progress`).
5. **Platforms** — Android + iOS from one codebase, optional web build (01).

## Existing assets to reuse

| Asset | Location | State |
|-------|----------|-------|
| Coach UI prototype (chat + 4 tabs) | `chikara-people-intelligence-app/src/components/Pages/Toolbox/CareerCoach/` | UI only; AI replies are simulated |
| LLM tool schemas | `.../CareerCoach/llm-tools/schemas.ts` | Defined, not wired |
| Coach system prompt | `.../CareerCoach/llm-tools/llm-setup.md` | Draft ("Chikara Career Coach", STAR/GROW) |
| Domain types | `.../CareerCoach/types.ts` | Candidate, Achievement, Goal, Influence, Stakeholder |
| Credentials auth | API `POST /v1/auth/credentials` + app NextAuth config | Live; returns `{user, token}`, user may carry `tenant` |
| Tenant slug resolution | API `Tenants::findBySlug` (used by portal auth) | Live |
| Parent design system | `chikara-people-intelligence-app` Tailwind config + `docs` design-system md files | Live; 07 maps it to mobile |
| Hi-fi prototype | Design project: `Chikara Coach App v2.dc.html` (+ v1 Modernist, explorations) | Approved reference for 07 |

## Constraints

- **UK data residency**: all storage and model inference must stay in `eu-west-2`
  (London). No `us-east-1` resources. Applies to chat history, career profile data,
  push notification services, voice STT/TTS (09) and the LLM provider (e.g. AWS
  Bedrock in eu-west-2). Stripe is the payment processor of record — card data never
  touches Chikara servers (see 08 for the DPA/residency note).
- Backend work happens in `chikara-people-intelligence-api` (PHP); this repo is client-only.

## Suggested phasing

1. **Phase 1 — Foundation**: Expo scaffold, two-part login, session handling,
   **subscription gate + Stripe trial (08)**, Main Chat with real streamed LLM
   responses and server-side persistence.
2. **Phase 2 — Memory & data capture**: tool-calling wired to career profile,
   career data screens read live data.
3. **Phase 3 — Focus Chats & Dashboard**: create/list/archive focus chats,
   summarise-back-to-memory, dashboard stats.
4. **Phase 4 — Voice, polish & stores**: voice sessions (09), push notifications,
   offline cache, app-store submission (EAS), optional web deployment.
