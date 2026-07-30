# Chikara Coach App

Mobile-first AI career coach client (Android, iOS, Web) built with Expo + expo-router +
NativeWind. Consumes `chikara-people-intelligence-api`. See [docs/features/ui](docs/features/ui)
for the full product/feature plan.

## Requirements

- Node 24 (see `.nvmrc` — run `nvm use` before installing)
- Expo Go app on your device/simulator (SDK 57)

## Get started

```bash
nvm use
npm install
npm run ios      # or: npm run android / npm run web
```

### Known issue: stale Expo CLI login

If `npx expo start` (without `npm run`) fails immediately with
`UnexpectedServerData: Unexpected server error: No returned query result`, it's an
upstream `@expo/cli` bug: it crashes instead of treating an invalid/expired local Expo
account session as "not logged in". The `npm run ios/android/web/start` scripts already
set `EXPO_OFFLINE=1` to route around it. To fix it permanently instead, run
`npx expo logout` to clear the stale session in `~/.expo/state.json`.

## Structure

```text
src/
├── app/
│   ├── _layout.tsx           # root layout: (auth) + (app) groups
│   ├── (auth)/               # login (Individual/Organisation) + paywall (mock Stripe)
│   └── (app)/                # auth-guarded (Redirect to /login without a session)
│       ├── (main)/           # tabs: Coach · Dashboard · Career · Account
│       │   ├── index.tsx     # Main Chat
│       │   ├── focus.tsx     # Dashboard: stats, sessions, FAB → template sheet
│       │   ├── career/       # Overview → Goals / Activity / Influence stack
│       │   └── account.tsx
│       └── focus-thread/[id] # full-screen focus session (objective banner, End & summarise)
├── components/               # ChatThread, ToolCardView, TypingDots, BottomSheet, Brand
├── services/coach-engine.ts  # simulated coach (intent routing per docs/features/ui/10 §3)
├── stores/                   # zustand: auth (mock two-part login), coach (chats/profile)
├── types/domain.ts           # Chat, ChatMessage, Goal, Achievement, Contact, …
├── global.css                # Tailwind directives + font vars
tailwind.config.js            # design tokens from docs/features/ui/07-ui-design-system.md
```

Current state: full UI per `docs/features/ui/10-screen-specs.md` with a **simulated
coach and mock auth/payments** (voice sessions deliberately excluded for now). Swap
points for the real backend are marked with comments in `src/stores/auth.ts`,
`src/services/coach-engine.ts` and `src/app/(auth)/paywall.tsx`.
