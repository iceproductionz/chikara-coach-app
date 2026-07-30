# 02 — Authentication: Two-Part Login

## Requirement

One login experience with two paths:

1. **Individual users** — username + password, identical semantics to the main Chikara app.
2. **Tenant users** — tenant slug + username + password. The slug scopes authentication
   and every subsequent request to that tenant.

## What exists today (people-intelligence-api / app)

- `POST /v1/auth/credentials` (`src/Http/V1/Auth/Credentials/CreateAll.php`) →
  `Services/Auth/Credentials::login()` returns `{ user, token }`; `user.tenant` may be set.
- The web app wraps this in NextAuth (JWT strategy) with additional Google / Microsoft /
  LinkedIn / magic-link providers (`chikara-people-intelligence-app/src/services/auth/auth.ts`).
- Tenant slug resolution already exists: `Tenants::findBySlug()` (used by
  `POST /v1/portal/auth`, which authenticates portal *clients* by slug + access code —
  a related but different flow; do not reuse it for coach users).

NextAuth cannot run inside React Native, so the coach app calls the API auth endpoints
directly and owns its token lifecycle.

## Login flow (client)

```
┌─ Login screen ─────────────────────────┐
│ [ Individual ]  [ Organisation ]  ← segmented toggle
│                                        │
│ Organisation tab only:                 │
│   Tenant slug   [ acme-corp        ]   │  ← remembered after first success
│ Username        [                  ]   │
│ Password        [                  ]   │
│              [ Sign in ]               │
└────────────────────────────────────────┘
```

- **Individual** → `POST /v1/auth/credentials` `{ username, password }` (existing endpoint).
- **Organisation** → `POST /v1/auth/tenant/credentials` `{ slug, username, password }`
  (new endpoint, see 05-api-requirements.md). The API resolves the tenant via
  `Tenants::findBySlug`, verifies the user belongs to it (`TenantUsers`), then issues a
  token whose claims carry the tenant reference.
- Optional nicety: deep link / QR (`chikaracoach://login?tenant=acme-corp`) that an org
  admin can share, pre-filling the slug.
- Store the last-used mode and slug (plain preference storage) so returning tenant users
  skip straight to username/password.

### Failure behaviour

- Unknown slug and bad credentials must be indistinguishable in the response
  ("Invalid credentials") to avoid tenant-slug enumeration; rate-limit by IP + slug.
- Expired/revoked tenant membership → explicit 403 message after valid credentials.

## Session & token handling

| Concern | Approach |
|---------|----------|
| Token storage | `expo-secure-store` (Keychain/Keystore). Never AsyncStorage. |
| Session shape | `{ accessToken, refreshToken?, user: { reference, name }, tenant: { reference, slug, name } \| null }` in a zustand store, hydrated from secure storage at launch |
| Refresh | Prefer short-lived access token + refresh token endpoint (new, see 05). If the API keeps single long-lived tokens initially, handle 401 → force re-login as Phase 1 fallback |
| Scoping | API client attaches `Authorization: Bearer <token>`; tenant scoping lives in the token claims, not in client-sent headers, so a client can never spoof another tenant |
| Logout | Wipe secure store + in-memory store; optional server-side token revocation |
| Biometrics (Phase 4) | `expo-local-authentication` gate on app resume, unlocking the stored token |

## Later (not Phase 1)

- Social sign-in (Google/Microsoft/LinkedIn) via `expo-auth-session` against the same
  API callback endpoints the web app's NextAuth callbacks use.
- Magic-link login (endpoint already exists: `apiEndpoints.auth.magic`) — pairs well with
  mobile deep links.
- SSO per tenant (OIDC) if enterprise tenants require it; slug entry becomes the SSO
  discovery step, which is another reason to keep the slug-first flow.


---

## Update (July 2026) — subscription gate

After successful **individual** sign-in, route to the paywall unless `GET /v1/billing/status` returns `trialing|active` (see 08-payments-subscription.md). Tenant users (`user.tenant != null`) skip the gate entirely. Session shape gains `subscription: { status, trialEndsAt } | null`, refreshed on app foreground. "Restore purchase" on the paywall re-runs the status check against the signed-in user's Stripe customer.

Approved login UI (07-ui-design-system.md): brand lockup "Career Coach. by Chikara Intelligence", segmented Individual/Organisation toggle, slug field first on the Organisation tab with invite-link hint, footer price bar per mode.