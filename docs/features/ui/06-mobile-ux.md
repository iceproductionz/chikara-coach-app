# 06 — Mobile UX, Offline & Notifications

## Navigation

Bottom tab bar (expo-router tabs):

```
┌──────────────────────────────────────────────┐
│                 (screen)                     │
│                                              │
├──────────────────────────────────────────────┤
│  💬 Coach   🎯 Focus   📈 Career   👤 Account │
└──────────────────────────────────────────────┘
```

- **Coach** — Main Chat, the default screen after login.
- **Focus** — focus-chat list; "+" to create from template.
- **Career** — stack: Overview → Activity / Goals / Influence (04-career-data.md).
- **Account** — profile, tenant info (slug/org name when tenant user), notification
  preferences, sign out, legal.

Deep links (`chikaracoach://`): `login?tenant=<slug>`, `chat/<ref>`, `career/goals` —
needed for push notifications and org onboarding links.

## Mobile-first principles for this app

- **Chat is the interface**: capture-by-conversation beats forms. Every form in the app
  (add goal, add achievement) also offers "Tell the coach instead".
- Thumb-reachable composer and actions; bottom sheets instead of modals/dialogs.
- Keyboard handling is the make-or-break of chat UX: keyboard-avoiding composer,
  scroll-to-bottom on send, no jumping when the keyboard animates (test on both OSes
  early — this is where WebView solutions fail and native shines).
- Respect OS settings: dark mode from day one (NativeWind `dark:` variants), dynamic
  type / font scaling, reduced motion.
- Accessibility: labels on all touchables, chat messages readable by screen readers in
  order, 44pt minimum touch targets.
- Session-length awareness: coaching happens in 2-minute bursts on mobile. The coach
  should open with one short contextual question, not paragraphs; long outputs (e.g.
  accomplishment summaries) collapse behind "view full".

## Offline behaviour

| Capability | Offline behaviour |
|-----------|-------------------|
| Read chats & career data | Served from expo-sqlite cache |
| Send message | Queued with visible "will send when online" state; sent on reconnect |
| Streaming reply | Requires connectivity (obviously); graceful error + retry |
| Login | Requires connectivity; cached session keeps the app usable |

## Push notifications (Phase 4)

- expo-notifications via APNs/FCM. **Residency check required**: Expo's push service is
  US-hosted — if notification *content* is deemed personal data under the eu-west-2
  constraint, either send content-free pushes ("You have a new coach message") with
  fetch-on-open, or run direct APNs/FCM delivery from the API. Decide before build.
- Use cases: coach nudges ("Weekly check-in?"), goal due-date reminders, focus-chat
  summary ready. All opt-in per category, quiet hours respected.

## Quality gates before store submission

- Maestro E2E: individual login, tenant login, send message + streamed reply, capture
  goal via chat, view it in Career tab, offline queue/replay.
- Device matrix: small Android (Go-class), large iPhone, tablet layout sanity.
- Cold-start < 2s to interactive Main Chat on mid-range Android.
- App store assets: privacy manifests (Apple), data-safety form (Google) — chat content
  is user data; declare accordingly.


---

## Update (July 2026)

- **Focus tab = Dashboard** (stats, continue-into-Main-Chat, sessions, FAB) — see 03 update + 07 §5.
- New screens in the flow: **Paywall** and **Stripe payment sheet** after individual login (08); voice-session banner state in Main Chat (09).
- Visual system now matches the parent app: Satoshi, primary #5750F1, white cards on gray-2, rounded-xl, Feather icons — full spec in 07-ui-design-system.md. Dark mode maps per DESIGN_SYSTEM_REFERENCE.md.
- Deep links add: `chikaracoach://subscribe` (paywall), `chikaracoach://chat/main?call=1` (join voice session).