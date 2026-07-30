# 08 — Payments & Subscription (Stripe)

## Pricing

- **Individual plan**: **£8.99/month (GBP)**, **3-day free trial**, £0.00 charged today,
  cancel anytime. One plan at launch; annual tier later.
- **Tenant users**: covered by the organisation's contract (invoiced outside the app).
  They never see the paywall; `user.tenant != null` bypasses the gate.

## Client flow (matches approved prototype)

```
Login (Individual) ──▶ Paywall screen ──▶ Stripe payment sheet ──▶ App (trial active)
                        · "3 days free, then £8.99/month"          · £0.00 today
                        · 4 feature bullets                        · Apple Pay / Google Pay first
                        · "Start free trial" CTA                   · card fields fallback
                        · "Restore purchase" in footer             · "Secured by Stripe" note
Login (Organisation) ─────────────────────────────────────────▶ App (no paywall)
```

- Paywall shows after **first** individual sign-in and whenever `subscription.status`
  is not `trialing|active` (e.g. trial expired, payment failed past grace).
- Account tab shows plan state ("Free trial · N days left, then £8.99/mo") and a
  **Manage billing** row → Stripe customer-portal session (opens in in-app browser).

## Stripe integration

| Piece | Choice |
|-------|--------|
| Client SDK | `@stripe/stripe-react-native` **PaymentSheet** (supports Apple Pay / Google Pay) |
| Trial mechanics | Subscription with `trial_period_days: 3`; card saved via **SetupIntent** at signup; first charge at trial end |
| Products | One Stripe Product ("Career Coach Individual") + one recurring Price (£8.99/mo GBP) per environment |
| Customer mapping | `stripe_customer_id` stored against the Chikara user record (API side) |
| Billing management | Stripe **Customer Portal** (cancel, update card, invoices) — no custom billing UI in-app |
| Failed payments | Stripe Smart Retries + `past_due` grace period (7 days) → paywall re-gate |

### New API endpoints (chikara-people-intelligence-api)

```
POST /v1/billing/subscription        → creates customer (if new) + subscription
                                       (trial_period_days=3), returns PaymentSheet
                                       params {setupIntentClientSecret, ephemeralKey,
                                       customerId, publishableKey}
GET  /v1/billing/status              → {status: trialing|active|past_due|canceled|none,
                                       trialEndsAt, currentPeriodEnd, priceLabel}
POST /v1/billing/portal-session      → {url} Stripe customer-portal session
POST /v1/billing/webhooks/stripe     → webhook receiver (signature-verified):
                                       customer.subscription.created/updated/deleted,
                                       invoice.payment_failed, invoice.paid
```

- Entitlement is **server-decided**: coach endpoints check subscription status from the
  DB (updated by webhooks), never trust the client.
- Client caches `GET /v1/billing/status` and re-checks on app foreground + 401/402.

## App-store policy — decide before build

Subscriptions to a digital service consumed in-app fall under **Apple IAP / Google Play
Billing rules**. Options, in order of preference:

1. **UK/EU external-purchase paths**: Apple's external purchase link entitlement and
   Play's alternative-billing programmes (region-dependent, commission still applies in
   some cases). Verify current terms for the UK before committing to Stripe-only.
2. **Dual rail**: StoreKit/Play Billing in the mobile apps, Stripe on web — one
   entitlement service in the API normalising both (Stripe + store webhooks).
3. **Stripe-only web checkout** (account created on web, app is "reader"-style login).

The prototype and this doc assume Stripe rails; the entitlement API above is
deliberately provider-agnostic so a store-billing rail can be added without client
rework beyond the payment sheet.

## Data residency & compliance

- Card data: PCI scope stays with Stripe (PaymentSheet tokenises on-device); card
  details never touch Chikara servers — say so in the UI (prototype copy: "Secured by
  Stripe · card details never touch Chikara servers").
- Stripe processes data outside eu-west-2; cover via Stripe's DPA/SCCs and list Stripe
  as a sub-processor. Store only `stripe_customer_id` + subscription status in
  eu-west-2.
- Trial reminder: send a "trial ends tomorrow" notification/email (also an Apple
  requirement for auto-renewing trials via IAP).

## Client state

```ts
interface Subscription {
  status: 'none' | 'trialing' | 'active' | 'past_due' | 'canceled';
  trialEndsAt?: string;      // ISO
  currentPeriodEnd?: string;
  manageUrl?: string;        // fetched on demand
}
```

Zustand store alongside the session; gate component wraps the tab navigator:
`session && (tenant || subscription.status in ['trialing','active'])`.
