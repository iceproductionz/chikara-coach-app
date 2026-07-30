# 10 — Screen-by-screen specification

Page-by-page expectations, taken from the approved hi-fi prototype
(`Chikara Coach App v2.dc.html`). Each entry lists **purpose → elements →
interactions → states → data/API**. Build to this; where it disagrees with an
earlier doc, this file wins for UI, and 05 wins for endpoint shape.

Global chrome: iPhone-frame layout, single scroll column, bottom **tab bar**
(Coach · Dashboard · Career · Account) present on every signed-in screen except
full-screen chat threads. Branding lockup: "Career Coach**.** by Chikara
Intelligence" (red full-stop). Tokens per 07.

---

## 1. Login

- **Purpose** — one screen, two auth paths, chosen by a segmented control.
- **Elements** — wordmark; sub-line; segmented **Individual / Organisation**;
  fields (Org slug — org only; Username; Password); primary **Sign in**;
  price/eligibility bar under the button.
- **Interactions**
  - Toggle segment → shows/hides the org-slug field and swaps the price bar
    (individual: "£8.99/month · 3-day free trial · cancel anytime"; org:
    "Covered by your organisation's plan").
  - Sign in (individual) → **Paywall**. Sign in (org) → straight into the app
    (Coach tab); org accounts never see the paywall.
- **States** — individual (default) / organisation.
- **Data/API** — `POST /v1/auth/credentials`; org path first resolves the
  tenant slug (`Tenants::findBySlug`) and sends tenant-scoped credentials.
  Returns `{user, token}`; `user.tenant` presence drives the no-paywall path.

## 2. Paywall (individual only)

- **Purpose** — subscription gate before first app entry.
- **Elements** — wordmark; trial headline; plan card (£8.99/mo, 3-day free
  trial, cancel anytime); **Start free trial** CTA → opens payment sheet;
  "Restore purchase" link.
- **Payment sheet (bottom sheet + scrim)** — Apple Pay button; card fields
  (number / expiry / CVC); pay button; dismiss via scrim.
- **Interactions** — CTA opens sheet; completing "pay" enters the app with
  `trial=true`; scrim/close dismisses back to paywall.
- **States** — paywall / payment-sheet-open.
- **Data/API** — Stripe (see 08). Card data never touches Chikara servers.
  Trial + subscription state persisted server-side against the user.

## 3. Coach — Main Chat

- **Purpose** — the long-running coaching relationship with persistent memory.
- **Elements** — app bar (avatar "C", title "Career Coach", "memory synced",
  phone/call icon); message list (coach + user bubbles, timestamps); **tool
  cards** inline (e.g. "Achievement saved", "Plan saved", "Memory updated" with
  a "View in Career →" action); typing indicator; suggestion **chips**;
  composer (text input + send).
- **Interactions**
  - Send → user bubble, then a streamed coach reply (typed char-by-char).
  - Intent routing in the reply: readiness/promo → status summary; win/log/
    achievement → prompts for a STAR story, then next message is captured as an
    achievement (readiness bumps, journey entry added); next/step/gap → 3-step
    plan tool card.
  - Tapping a tool card navigates to the relevant Career screen.
  - Call icon → starts a **voice session** (see 09): scripted spoken turns
    appear as transcript bubbles tagged "🎙 spoken"; in-call tool captures fire;
    ending folds the transcript into memory as a summary card.
- **States** — idle / typing / call-active (call banner shown in app bar).
- **Data/API** — streamed LLM completion; tool-calls `capture_achievement`,
  `coach_next_steps`, `summarize_progress`; persistent thread + memory storage
  (05). Voice: STT/TTS in eu-west-2 (09).

## 4. Coach — Focus thread

- **Purpose** — a scoped session with its own objective, opened from the
  Dashboard or freshly created from a template.
- **Elements** — app bar with **back** (to Dashboard) + **End session**;
  objective banner ("**Objective** — …"); same message list / chips / composer
  as Main Chat.
- **Interactions** — chat scoped to the objective; **End session** archives the
  thread, appends a closing summary tool card, adds a "Focus summary —" journey
  entry, and returns to Dashboard.
- **States** — active / (post-end) archived.
- **Data/API** — focus-chat create/append/archive; on end, `summarize_progress`
  writes outcomes back to main memory (05).

## 5. Dashboard (Focus tab)

- **Purpose** — home for sessions and momentum.
- **Elements** — app bar (branding + "Dashboard"); **stats row** (active
  sessions count, wins this quarter); **Continue** row → last Main Chat message
  preview, taps into Coach; **Active focus sessions** list (title / objective /
  meta, tap → thread); **Archived** list ("Summarised into memory · …");
  **FAB (+)** → template picker sheet.
- **Interactions** — tap a session → its thread; FAB → sheet; stats reflect
  live state (active count = open focus chats, wins = captured achievements).
- **States** — with/without active sessions.
- **Data/API** — list focus chats (active + archived); achievement + session
  counts (05).

## 6. Focus template picker (bottom sheet)

- **Purpose** — start a scoped session from a template.
- **Elements** — sheet title/subtitle; selectable template rows (Promotion
  case, Interview prep, Salary negotiation, New-role 90-day plan, Difficult
  conversation, Custom) with tick on selection; **Start session** CTA.
- **Interactions** — select a row, Start → creates the focus chat, jumps into
  its thread, and posts the template's opening coach question.
- **Data/API** — create focus chat with template seed; opener from prompt lib.

## 7. Career — Overview

- **Purpose** — snapshot of promotion readiness and journey.
- **Elements** — app bar ("Career" / "Overview"); **readiness** headline (%);
  **goal progress bars**; recent **journey** timeline (goal completed,
  endorsement, focus summary); links into Goals / Activities / Influence.
- **Interactions** — cards route to the three sub-screens; updates live when
  chat captures fire (readiness %, new journey entries).
- **Data/API** — `summarize_progress` output; career profile read (04, 05).

## 8. Career — Strategic Goals

- **Purpose** — the goals driving readiness.
- **Elements** — back to Overview; goal list with progress (e.g. secure two
  exec sponsors, publish strategy doc, capture 6 STAR achievements — the last
  tracks live win count).
- **Data/API** — `capture_goal`; goal list read (04, 05).

## 9. Career — Activities & Evidence

- **Purpose** — the STAR achievement bank.
- **Elements** — back to Overview; list of captured achievements/evidence;
  newly-captured wins from chat appear here.
- **Data/API** — `capture_achievement`; activity list read (04, 05).

## 10. Career — Network & Influence

- **Purpose** — sponsors and stakeholders by group.
- **Elements** — back to Overview; grouped rows (e.g. Exec sponsors,
  Cross-functional) with name / role / relationship badge / confidence %.
- **Data/API** — `capture_stakeholder`, `capture_influence`; influence read.

## 11. Account

- **Purpose** — identity, plan and sign-out.
- **Elements** — app bar ("Account" / user name); **plan** line (individual:
  "Free trial · N days left, then £8.99/mo" or "Individual · £8.99/mo"; org:
  "Organisation plan"); **organisation** line (tenant name or "None —
  individual account"); settings rows; **Sign out**.
- **Interactions** — Sign out returns to Login and resets navigation/call state.
- **Data/API** — subscription status (08); tenant info from auth; sign-out
  clears session token.

---

## Navigation map

```
Login ─(individual)→ Paywall ─(pay)→ App
      └(organisation)──────────────→ App

App tabs: Coach · Dashboard · Career · Account
  Coach     → Main Chat  ⇄  Voice session
  Dashboard → sessions list + FAB → Template sheet → Focus thread → (End) → Dashboard
  Career    → Overview → {Goals | Activities | Influence}
  Account   → plan / org / Sign out → Login

Tool cards in chat deep-link into Career sub-screens.
```
