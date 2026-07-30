# 03 — Chat System: Main Chat + Focus Chats

## Concept

The app is chat-first. There are two kinds of conversation:

- **Main Chat** — one per user. The permanent coaching relationship: tracks the general
  career journey and progress, and holds the long-term memory.
- **Focus Chats** — user-initiated, scoped sessions ("Promotion case", "Interview prep
  for Acme", "Salary negotiation", "90-day plan"). Each has its own thread and objective;
  it *reads* the shared career profile but its transcript stays separate. On completion
  (or continuously), its key outcomes are distilled back into shared memory.

```
                       ┌───────────────────────────┐
                       │  Career Profile / Memory   │  ← single source of truth
                       │  goals · achievements ·    │
                       │  stakeholders · influence ·│
                       │  progress summaries        │
                       └─────▲──────────────▲───────┘
              writes/reads   │              │   reads + summarises back
                     ┌───────┴────┐   ┌─────┴────────────┐
                     │ Main Chat  │   │ Focus Chats (n)  │
                     └────────────┘   └──────────────────┘
```

## Memory model (three layers)

1. **Structured career profile** — the durable, queryable layer. Populated by LLM tool
   calls during any chat, using the schemas already drafted in
   `CareerCoach/llm-tools/schemas.ts`:
   - `capture_goal`, `capture_achievement` (STAR), `capture_influence`,
     `capture_stakeholder` — write to profile tables via API endpoints.
   - `coach_next_steps`, `summarize_progress` — read/derive.
   This layer is also what the career data screens (04-career-data.md) render, so
   "memory" is user-visible and editable — a key trust feature.
2. **Rolling conversation summary** — per chat. When a thread exceeds the context
   budget, older turns are compacted into a summary block stored on the chat record.
   Main Chat's rolling summary *is* the "general career journey and progress" narrative.
3. **Raw transcripts** — full message history per chat, persisted server-side
   (paginated fetch; local cache for offline reading).

### Prompt assembly per request (server-side)

```
system prompt (llm-setup.md: STAR/GROW coach persona)
+ career profile snapshot (structured layer, serialised)
+ this chat's rolling summary
+ focus-chat objective (focus chats only)
+ last N raw turns
+ tool definitions
```

### Focus chat → memory write-back

When a focus chat is archived/completed (or every M messages), a background job runs
`summarize_progress`-style distillation: outcomes, decisions and new facts are merged
into the career profile and the Main Chat rolling summary. The Main Chat can then say
"Last week in your interview-prep session you identified X…".

## Server-side vs client-side LLM

All model calls happen in the **API** (chikara-people-intelligence-api), not the app:

- Keys never ship in the mobile binary.
- Memory assembly, tool execution and persistence need server data anyway.
- **UK data residency**: model inference must stay in eu-west-2 — e.g. Claude via AWS
  Bedrock (eu-west-2 / EU cross-region inference profile). Do not route through US-hosted
  endpoints. Chat history and profile data stored in eu-west-2 as with all other data.
- Transport: SSE streaming endpoint (`POST /v1/coach/chats/{ref}/messages` →
  streamed response). The app consumes it with the AI SDK over `expo/fetch`
  (see 01-tech-stack.md). Fall back to non-streamed JSON if the spike fails.

## Screens

### Main Chat (home screen)
- Opens directly after login — the coach greets with a *contextual* prompt derived from
  memory ("You said your promo review is in March — want to check readiness?") rather
  than the current static welcome.
- Quick-action chips (the existing `quickPrompts`) above the composer.
- Tool-call results render as inline cards (e.g. "✅ Goal saved: *Lead the Q3 platform
  migration*") with a tap-through to the relevant career screen.
- Long-press a message: copy, "save as achievement", "turn into goal".

### Focus Chats
- **List screen**: active and archived focus chats with title, objective, last activity.
- **Create**: template picker — Promotion case, Interview prep, Salary negotiation,
  New-role 90-day plan, Difficult conversation, Custom — each template sets the
  focus-chat objective and a tuned opening question.
- **Thread screen**: same chat UI with a header banner naming the focus + objective and
  an "End & summarise" action that triggers write-back and archives the chat.

### Chat UI components (mobile specifics)
- Virtualised message list (FlashList), inverted scroll, day separators.
- Streaming token rendering with markdown support; typing indicator (port of the
  existing three-dot bounce).
- Composer: multiline grow, send button, keyboard-avoiding view; voice dictation via the
  OS keyboard for free (dedicated voice input is a later enhancement).
- Optimistic append of the user message; retry state on network failure; queued sends
  when offline.

## Data model (client-side types; API mirrors in 05)

```ts
interface Chat {
  reference: string;
  kind: 'main' | 'focus';
  title: string;              // main: "Career Coach"
  objective?: string;         // focus only
  template?: FocusTemplate;   // focus only
  status: 'active' | 'archived';
  lastMessageAt: string;
  rollingSummary?: string;    // server-maintained
}

interface ChatMessage {
  reference: string;
  chatRef: string;
  role: 'user' | 'assistant';
  content: string;            // markdown
  toolEvents?: ToolEvent[];   // rendered as inline cards
  createdAt: string;
  status: 'sending' | 'sent' | 'failed';
}
```


---

## Update (July 2026) — dashboard navigation + voice

- The Focus tab is a **Dashboard** (07-ui-design-system.md §5): stats row, a "Continue" row that opens Main Chat, live focus sessions (tap → thread), archived sessions (tap → read-only thread), FAB → template picker bottom sheet. The flat list screen described above is superseded.
- Focus thread header: back chevron + "End & summarise" pill; objective banner under the app bar.
- **Voice sessions** (09-voice-sessions.md): Main Chat escalates to an audio call from a phone icon in the header; spoken turns persist as `ChatMessage.spoken = true` in the same thread; in-call tool events render as the standard inline cards; "End & summarise" runs the same write-back path as focus-chat archiving.
- Tool cards deep-link: achievement → Career/Activity, plan → Career/Goals, memory → Career/Overview.