# 04 — Career Data on Mobile

## Source

The existing prototype renders four desktop tabs beside the chat
(`CareerCoach/View.tsx`): Career Overview (`SummaryTab`), Activities & Evidence
(`ActivityTab`), Strategic Goals (`GoalsTab`), Network & Influence (`InfluenceTab`) —
currently fed by `sample.json` / `sampleActivities.json`. On mobile there is no room for
a side-by-side layout; the data becomes its own tab of screens fed by the live career
profile (the same structured memory the chats write to — see 03-chat-system.md).

Domain types port directly from `CareerCoach/types.ts`
(`Candidate`, `CandidateAchievement`, `PersonalGoal`, `Influence`, `StakeHolder`,
`LeadershipTrait`, plus helpers `pct`, `normalizeSupport`).

## Screens

### Career Overview (landing screen of the Career tab)
- Header card: name, current role → target role, one-line AI summary.
- Progress snapshot: readiness indicator, goals in flight, recent wins count.
- "Journey" timeline: compact vertical feed of recent captured items (achievement saved,
  goal completed, endorsement added) — this is the visible face of coach memory.
- Each section links into the three detail screens below.
- Pull-to-refresh; every card has an "Ask coach about this" action that deep-links into
  Main Chat with a prefilled prompt.

### Activities & Evidence
- Chronological list (FlashList) of achievements/evidence, grouped by month.
- Item card: goal/title, STAR fields collapsed behind "expand", date, trait tags.
- Add manually via a bottom-sheet form *or* — preferred path — "Tell the coach", which
  opens chat with a capture prompt so the LLM extracts STAR via `capture_achievement`.
- Filter chips: by trait tag, by date range, by linked goal.

### Strategic Goals
- Sections by status: In progress / Draft / Completed / Missed / Archived
  (`GoalStatus` enum).
- Goal card: title, status pill, start/due dates, linked evidence count.
- Swipe actions: complete, archive. Edit via bottom sheet.
- "Suggest next steps" button → runs `coach_next_steps` for that goal, result appears in
  Main Chat.

### Network & Influence
- The desktop influence map becomes a **grouped list** first (Phase 2): sections by
  relationship (Manager / Executive / Peer / Cross-functional / Mentee), rows showing
  name, role, influence-type badge (Supporter / Gatekeeper / Mentor / Neutral) and a
  confidence bar (`confidenceScore` 0..1).
- Stakeholder endorsements listed per person with support level
  (`normalizeSupport` applied to imported data).
- Optional Phase 4: radial "influence map" visual (SVG via react-native-svg) — nice to
  have, not required for launch.

## Navigation placement

Bottom tab bar (see 06-mobile-ux.md): **Coach** (Main Chat) · **Focus** (focus chats) ·
**Career** (these screens) · **Account**. Career uses a native stack:
Overview → Activity / Goals / Influence.

## Data flow

- All reads via SWR/TanStack Query against the profile endpoints (05-api-requirements.md),
  cached to expo-sqlite for offline viewing.
- Writes go through the same API endpoints the LLM tools use, so a manual edit and a
  chat-captured item are identical records.
- Real-time-ish: after any chat response containing tool events, invalidate the affected
  profile queries so the Career tab reflects new captures immediately.
