# 01 — Technology Stack (Research & Recommendation)

## Requirement

One codebase delivering: native Android app, native iPhone app, and ideally a web app —
built by a team whose existing stack is TypeScript / React 19 / Next.js 16 / Tailwind.

## Options considered

| Option | Language | iOS/Android | Web | Fit for us |
|--------|----------|-------------|-----|------------|
| **React Native + Expo** (recommended) | TypeScript | Real native views (New Architecture: Fabric + TurboModules, default since RN 0.76) | Yes — `react-native-web` via Expo, or shared code with Next.js | Direct reuse of team skills, React components, and API client patterns |
| Flutter | Dart | Compiled, own renderer (Impeller) | Functional but weaker (canvas-rendered, poor SEO/text selection) | Best raw animation performance, but new language, zero reuse from our React codebase, ~3:1 smaller hiring pool vs RN |
| Kotlin Multiplatform + Compose | Kotlin | Excellent native | Immature (Wasm) | Two UI stacks in practice today; wrong for a small TS team |
| Ionic / Capacitor (WebView) | TypeScript | WebView wrapper | Trivially | Fastest to ship but non-native feel; chat + streaming works, but keyboard/scroll polish on chat UIs is notoriously fiddly in WebViews |
| PWA only | TypeScript | No store presence, limited push on iOS | Yes | Doesn't meet "app for Android/iPhone" expectation |

## Recommendation: React Native via Expo

Expo is the officially recommended way to start React Native apps in 2026, and the New
Architecture has closed the historical performance gap with Flutter. For a
TypeScript/React team it is the lowest-risk, highest-reuse choice, and it covers web from
the same codebase.

### Core stack

| Concern | Choice | Notes |
|---------|--------|-------|
| Framework | **Expo SDK (latest, ≥54) / React Native 0.8x** | Managed workflow; New Architecture on |
| Routing | **expo-router** | File-based, mirrors Next.js `app/` conventions the team knows |
| Styling | **NativeWind v4** | Tailwind classes on native components — existing Tailwind idioms carry over |
| Chat/AI client | **Vercel AI SDK (`ai` + `@ai-sdk/react`)** | Official Expo support; `useChat` works on native. Streaming needs `expo/fetch` (SDK 52+) as the fetch implementation — RN's built-in fetch doesn't stream |
| Server state | **SWR or TanStack Query** | App already uses SWR; either is fine, pick one and stick to it |
| Local/client state | **zustand** | Already used in the main app |
| Secure token storage | **expo-secure-store** | Keychain (iOS) / Keystore (Android); never AsyncStorage for tokens |
| Offline cache | **expo-sqlite** (or MMKV for KV) | Cache chat history & career profile for offline read |
| Push | **expo-notifications** | Via APNs/FCM; check data-residency note below |
| Build & release | **EAS Build / Submit / Update** | Cloud builds, store submission, OTA updates for JS-only fixes |
| Testing | Jest + React Native Testing Library; Maestro for E2E flows | Maestro scripts the login + chat happy paths |

### Web strategy

Two viable levels — decide by Phase 4:

1. **Expo web build** (default): the same expo-router app compiled with
   `react-native-web`. Adequate for a logged-in tool; one codebase, zero extra work per
   feature. Recommended starting point.
2. **Solito monorepo** (only if a marketing-grade web app is later required): share
   screens/logic between Expo and a Next.js app for full SSR/SEO. Do not start here —
   it adds monorepo overhead we don't need for an authenticated coach app.

### Repo layout (proposed)

```
chikara-coach-app/
├── app/                    # expo-router routes
│   ├── (auth)/             # login (individual | tenant), tenant-slug step
│   ├── (main)/
│   │   ├── index.tsx       # Main Chat
│   │   ├── chats/          # Focus Chats list + [chatRef]
│   │   ├── career/         # overview | activity | goals | influence
│   │   └── account/
├── src/
│   ├── components/
│   ├── services/api/       # typed client for people-intelligence-api
│   ├── services/auth/
│   ├── stores/             # zustand
│   └── types/              # port of CareerCoach/types.ts
├── docs/features/          # this plan
└── eas.json
```

### Risks / notes

- **Streaming on native**: must route AI SDK transport through `expo/fetch`; verify early
  in Phase 1 with a spike (one screen, one streamed completion). Fallback: server-sent
  chunks polyfilled, or non-streamed responses on native (AI SDK degrades gracefully).
- **NextAuth does not run in RN**: the app talks to the API's auth endpoints directly and
  manages its own token lifecycle (see 02-authentication.md).
- **Store review lead time**: Apple review adds days; EAS Update mitigates for JS fixes
  but native module changes always need a store release.

Sources: [React Native vs Flutter vs Expo 2026 (PkgPulse)](https://www.pkgpulse.com/guides/react-native-vs-flutter-vs-expo-2026), [Flutter vs React Native 2026 (Cozcore)](https://www.cozcore.com/blog/flutter-vs-react-native-2026/), [AI SDK — Getting Started: Expo](https://ai-sdk.dev/docs/getting-started/expo), [React Native AI streaming with Expo + Vercel AI SDK (Galaxies.dev)](https://galaxies.dev/react-native-ai-streaming-vercel-ai-sdk)
