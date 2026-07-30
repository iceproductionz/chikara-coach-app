# 05 — API Requirements (chikara-people-intelligence-api)

Backend work needed to support the coach app. All new resources live under existing
conventions (`src/Http/V1/...` handler-per-route, OpenAPI annotations, repositories via
Cycle ORM). All storage/inference in eu-west-2.

## Auth

| Endpoint | Status | Notes |
|----------|--------|-------|
| `POST /v1/auth/credentials` | exists | Individual login — reuse as-is |
| `POST /v1/auth/tenant/credentials` | **new** | `{ slug, username, password }` → resolve tenant (`Tenants::findBySlug`), authenticate user, assert membership via `TenantUsers`, issue token with tenant claim. Same error body for unknown slug vs bad password; rate-limit per IP+slug |
| `POST /v1/auth/refresh` | **new (recommended)** | Refresh-token exchange so mobile sessions survive without long-lived access tokens. If deferred, app falls back to re-login on 401 |
| `POST /v1/auth/logout` | optional | Server-side revocation |

Note: `POST /v1/portal/auth` (slug + access code for portal *clients*) is a different
audience — don't overload it for coach users.

## Coach chats

| Endpoint | Purpose |
|----------|---------|
| `GET /v1/coach/chats` | List chats (main + focus) for the authenticated user |
| `POST /v1/coach/chats` | Create focus chat `{ kind:'focus', title, objective, template }`. Main chat is auto-created on first use |
| `GET /v1/coach/chats/{ref}` | Chat metadata incl. rolling summary |
| `GET /v1/coach/chats/{ref}/messages?before=…` | Paginated transcript |
| `POST /v1/coach/chats/{ref}/messages` | Send user message → **SSE stream** of assistant tokens + tool events. Server runs the guardrail pipeline (07-guardrails.md: limits → input screening → scoped prompt → Bedrock eu-west-2 with Guardrails → output screening), executes tools, persists everything |
| `POST /v1/coach/chats/{ref}/archive` | Archive focus chat + trigger summarise-back into career profile / main-chat summary |

### Server-side LLM concerns
- Provider behind an interface (there are existing `config/llm` + `llm/` dirs — align
  with whatever conventions exist there).
- Tool execution maps the six schemas from the app prototype
  (`capture_goal`, `capture_achievement`, `capture_influence`, `capture_stakeholder`,
  `coach_next_steps`, `summarize_progress`) onto the career-profile repositories.
- Rolling summary maintenance: async job compacts old turns once a thread passes a
  token threshold; archive triggers focus→memory distillation.
- Per-user rate limits / token budgets; usage metering per tenant for billing later.
- Guardrails are server-side and mandatory on this endpoint — scope enforcement,
  injection screening, output policy checks, tool-call validation and moderation
  logging are specified in 07-guardrails.md.

## Career profile

CRUD used by both the LLM tools (server-side) and the Career screens (client-side), so
one write path serves both:

| Resource | Endpoints |
|----------|-----------|
| Goals | `GET/POST /v1/coach/profile/goals`, `PATCH/DELETE /v1/coach/profile/goals/{ref}` |
| Achievements (STAR) | same pattern under `/achievements` |
| Influence relationships | same pattern under `/influence` |
| Stakeholders | same pattern under `/stakeholders` |
| Profile summary | `GET /v1/coach/profile` — snapshot: information, summary, readiness, counts (mirrors `Candidate` type) |

## Persistence (new tables, indicative)

```
coach_chats            (id, user_id, tenant_id?, kind, title, objective, template,
                        status, rolling_summary, last_message_at, …)
coach_chat_messages    (id, chat_id, role, content, tool_events json, created_at)
coach_goals            (id, user_id, goal, status, start_date, due_date, …)
coach_achievements     (id, user_id, goal, situation, task, action, result, date_achieved, …)
coach_influences       (id, user_id, name, role, relationship, influence_type,
                        confidence_score, endorsement, …)
coach_stakeholders     (id, user_id, stakeholder, role, endorsement, date,
                        level_of_support, type, …)
```

All rows carry `tenant_id` nullable — set for tenant users, null for individuals — and
every query is scoped by the token's user/tenant claims.

## Tenant considerations

- Tenant admins do **not** get access to a user's coaching transcripts by default —
  coaching is personal. If tenant reporting is ever needed, expose only aggregated,
  anonymised usage. Flag this as an explicit product decision before building any
  tenant-visible reporting.
