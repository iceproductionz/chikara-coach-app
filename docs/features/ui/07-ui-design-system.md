# 07 — UI & Design System (from approved prototype)

**Fidelity: high.** The prototype `Chikara Coach App v2.dc.html` (design project) is the
approved reference: recreate it in React Native + NativeWind using the parent app's
tokens — the HTML is a design reference, not production code. An earlier Modernist
skin (`Chikara Coach App.dc.html`) and screen/logo explorations
(`Chikara Explorations.dc.html`) are kept for history.

## Branding

Lockup **"Career Coach***.***" / "by Chikara Intelligence"** (logo option 4a):
- Wordmark: Satoshi 800–900, tight letter-spacing (−0.03em), **red→primary full stop**
  in the accent colour (`#5750F1` in-app).
- Byline: 11px, weight 600, 55% ink.
- Used on: login header, paywall, dashboard app-bar kicker, Account tab brand block.
- App icon: "CC." monogram (see explorations turn 4, option 4a).

## Tokens (match parent app `tailwind.config.ts`)

| Token | Value | Usage |
|---|---|---|
| `primary` | `#5750F1` | CTAs, active tab, links, progress fills, user bubble, call banner |
| primary tint | `#EEEDFD` (`primary/10`) | hovers, focus-banner bg, `acc` pills |
| primary soft | `#AFABF7` | accents on dark |
| primary hover | `#4842E3` / pressed `#3F39C9` | button states |
| text | `#111928` (gray-900) | headings, body |
| body/secondary | `#374151` / `#6B7280` / `#9CA3AF` | descending emphasis |
| page bg | `#F3F4F6` (gray-2) | screen background |
| surface | `#FFFFFF` | cards, app bar, tab bar, sheets |
| border | `#E5E7EB` (gray-200) | card borders, dividers, rules |
| input border | `#D1D5DB` (gray-300) | inputs, chips, ghost pills |
| success | bg `#ECFDF3`, text `#027A48` | "Live" session badge |
| focus ring | `rgba(87,80,241,.15)` 3px + primary border | inputs |

Type: **Satoshi** (400/500/700/900). Radius: 8px inputs, 12px cards/buttons/tool cards,
16px top corners on bottom sheets, full pill for chips/badges/composer/FAB/avatars.
Shadows: `shadow-sm` on cards (`0 1px 2px rgba(0,0,0,.05)`), stronger on FAB/sheets.
User chat bubble radius: `16 16 4 16` (tail bottom-right). Dark mode: apply parent
`dark:` mappings (page `#020D1A`, card `#1F2A37`, stroke `#27303E`) — not in prototype,
follow DESIGN_SYSTEM_REFERENCE.md.

## Navigation

Bottom tabs (labels uppercase 9.5px/600): **Coach** (chat icon) · **Focus** (target) ·
**Career** (trending-up) · **Account** (user). Active = primary. Feather icons
throughout. iOS safe areas: 59px top, ~32px bottom padding under tab labels.

## Screens

1. **Login** — brand lockup; segmented Individual/Organisation (active segment =
   primary fill, white text); Organisation adds slug field first ("From your admin's
   invite link, e.g. chikara.app/nexholm"); username/password; full-width primary CTA
   "Sign in" (centred label + arrow); footer bar: individual = "£8.99/month · 3-day
   free trial · cancel anytime", org = "Covered by your organisation's plan".
2. **Paywall** (individual only, see 08) — lockup; "3 days free *then £8.99/month*"
   (34px/900 + 14px/600 grey); 4 check-marked feature rows (unlimited coaching,
   persistent memory, focus sessions, UK data residency); CTA "Start free trial";
   small print "£0.00 today…"; footer "Restore purchase".
3. **Stripe payment sheet** — bottom sheet: title + "£0.00 today · £8.99/mo from
   {date}" + stripe mark; Apple/Google Pay button; "or pay with card" separator; card
   number + expiry/CVC; CTA "Start trial — £0.00 today"; "Secured by Stripe" note.
4. **Main Chat (Coach tab)** — app bar: avatar "C", "Career Coach", kicker "memory
   synced", phone icon (voice, 09). Coach messages = plain left-aligned text (no
   bubble), max 84%; user = primary bubble, white text, right. Timestamps 9.5px
   uppercase. Typing = 3 bouncing dots. Inline **tool cards**: white, 1px border,
   12px radius — kicker (check icon + "ACHIEVEMENT SAVED" in primary), title, action
   link ("View in Career →") → deep-links to the relevant Career screen. Quick-action
   chips (pill, 1px gray-300) above composer. Composer: pill field + circular primary
   send button. Voice-session banner + spoken bubbles per 09.
5. **Dashboard (Focus tab)** — stats card row (Active sessions / Wins this qtr / Weeks
   to review — 24px/800 numbers, 9px uppercase labels); "Continue" section with Main
   Chat row (avatar, last-message preview, chevron); "Focus sessions" rows (title,
   objective, last activity, green "Live" pill) — tap opens thread; "Archived" rows
   (muted, check icon) — tap opens read-only thread; primary circular FAB "+" →
   template sheet.
6. **Template sheet** — grab handle; "Start a focus chat"; explainer line; 6 rows
   (Promotion case / Interview prep / Salary negotiation / New-role 90-day plan /
   Difficult conversation / Custom) with name + one-line description, selected row in
   primary + check; CTA "Start session".
7. **Focus thread** — app bar: back chevron, kicker "Focus session", title, primary
   pill "End & summarise"; objective banner (primary-tint bg): "**Objective** — …";
   same chat UI. End → closing tool card "Memory updated · Focus summary — {title}",
   archives, returns to dashboard.
8. **Career › Overview** — header card: name (19px/900), "Senior Engineer → Staff
   Engineer" with primary arrow, one-line AI summary, READINESS label + % + pill
   progress bar, "ASK COACH ABOUT THIS →" (primary, uppercase 10.5px) → opens chat
   with a prefilled question. Stats row (Goals/Wins/Network). Sections with 1px-rule
   headers + "All →" links: Goals in flight (title + progress bar), Journey (primary
   dot + title + meta rows), Network (highlight row).
9. **Career › Goals** — sections In progress / Draft / Completed; rows: title, status
   pill (On track = primary tint, others ghost), meta "Due 28 Feb · 1 evidence".
10. **Career › Activity** — month-grouped rows: dot, title, meta ("Saved via chat ·
    this week"), trait tag pills; footer chip "+ Tell the coach about a win" → opens
    chat with capture prompt.
11. **Career › Influence** — grouped by relationship (Manager/Executive/Peer/
    Cross-functional): name, role, badge pill (Supporter = primary tint; Gatekeeper/
    Neutral = ghost), 64px confidence bar.
12. **Account** — brand block; rows (14px/600 + right-aligned muted value): Plan
    ("Free trial · N days left, then £8.99/mo" / "Organisation plan"), Billing
    ("Manage in Stripe →" in primary), Organisation, Notifications, Data residency
    ("UK (eu-west-2)"), Export my data, Sign out (primary).

## Interactions & states

- Streamed assistant replies (SSE): ~800ms typing indicator → token streaming into the
  bubble; timestamp + tool card attach on completion.
- Capture flow: "Log a win" chip → coach asks for details → next user message is
  captured (`capture_achievement`) → tool card + journey entry + readiness bump.
- All list rows/chips/cards: pressed state = primary-tint background; 44pt min targets.
- Auto-scroll message list to bottom on append; keyboard-avoiding composer.
- Deep links from tool cards: achievement→Activity, plan→Goals, memory→Overview.

## Assets

No raster assets. Icons: Feather (`react-icons/fi` on web, `@expo/vector-icons`
Feather on native). Font: Satoshi (licensed via Fontshare in prototype — confirm app
licence). Logo is pure type — no SVG asset needed beyond the app icon.
