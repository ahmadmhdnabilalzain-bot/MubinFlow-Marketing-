# Playbook: Salla and Zid stores

Verified: 2026-12-10

**Trigger**: a client runs, or wants to open, a store on Salla or Zid
(usually to sell beyond the UAE), or an integration, tracking or
theme change is asked for on one.
**Inputs**: `access-checklist`; the store's partner or app access; the
measurement plan from the marketing-analyst; the build-choice
decision in [choosing the build](../frameworks/build-choice.md).
**Output**: a build or change note in the `landing-page-build` or
`qa-report` shape ([build](../templates/landing-page-build.md),
[QA](../templates/qa-report.md)), with the integration map below
filled in.

Scope: platform mechanics only. Rules of another country (tax,
e-invoicing, carriers, consent law) are not in this pack; until the
`gcc-markets` pack exists, hand them to the operations-manager.

## What each platform gives you

| Topic | Salla | Zid |
|-------|-------|-----|
| API auth | OAuth 2.0 [S159] | OAuth 2.0 [S166] |
| Token header | Bearer token | Bearer plus store token |
| Rate limit | by store plan [S158] | 60 a minute [S165] |
| Webhooks | signed [S160] | yes [S165] |
| Browser events | tracker script [S162] | injected script [S167] |

Read as "topic: Salla, Zid". Both rate-limit with a leaky bucket.

## Salla facts to build on

- Every call to the Merchant API carries
  `Authorization: Bearer <ACCESS_TOKEN>`. Apps install through
  OAuth 2.0 with Easy Mode (Salla delivers the token to your app in
  the `app.store.authorize` webhook) or Custom Mode (you run the code
  exchange and redirect yourself). [S159]
- An access token lives two weeks; on an app update Salla sends the
  new access and refresh tokens by webhook, and your database must
  store them. [S159]
- Limits per minute by store plan: Plus 120, Pro 360, Special 720;
  after that one request a second until the minute resets. The
  customers endpoint is capped at 500 requests per 10 minutes. Read
  `X-RateLimit-Remaining` and `Retry-After`. [S158]
- Webhooks default to the signature strategy: Salla sends
  `X-Salla-Security-Strategy` and `X-Salla-Signature`, a SHA-256 of
  the body keyed with your secret; compare with a timing-safe
  function. Salla waits about 30 seconds for an answer and, without
  a success reply, retries three times about five minutes apart.
  [S160] Answer fast, queue the work, make handlers idempotent.
- A webhook can carry a `rule` (for example `payment_method = mada`)
  so Salla filters before sending. [S160]
- The Merchant API is versioned in the path (`/admin/v2/...`); a new
  version appears only on a breaking change. [S161]
- Storefront events reach you two ways: device mode (a `tracker.js`
  in the storefront listens to events the Twilight SDK emits) and
  cloud mode (Salla sends them server to server through App
  Functions). [S162]
- The checkout APIs manage carts for headless storefronts, mobile
  apps and mini-apps; they do not submit payment. The
  `Store-Identifier` header is required. [S163]
- Twilight web components are the building blocks of Salla themes;
  the older Twilight Engine and the web-components bundle show as
  deprecated in the docs menu, so start new themes on the current
  Twilight (React) path. [S164]

## Zid facts to build on

- Base API `https://api.zid.sa/v1`; OAuth server
  `https://oauth.zid.sa`; authorization code grant for confidential
  clients; PKCE is not used. Your app must run server side to keep
  the client secret. [S166]
- Almost every request needs both the `Authorization` bearer token
  and the store token (`X-Manager-Token`). One without the other
  fails. [S166]
- Always send `Accept-Language: en` or `ar`. Missing or any other
  value returns Arabic, error messages included. [S166]
- `redirect_uri` must match an allowed URL exactly, trailing slash
  too; a mismatch fails at the token exchange, not at the redirect.
  [S166]
- Limit: 60 requests a minute per application per store; poll less,
  use webhooks for order and payment status. [S165]
- App scripts inject JavaScript into the storefront. Events exposed:
  purchase, product view, add to cart, remove from cart, start
  checkout, view item list, select item. The purchase event carries
  `transaction_id`, `value`, `currency` and an `items` array.
  [S167]
- `window.customer` holds the logged-in customer's name, mobile and
  email. Treat those as personal data: do not push them into a data
  layer or a pixel before consent. [S167] Rule in
  [consent and data layer](../frameworks/consent-and-data-layer.md).

## Steps

1. **Map the integration.** List every system that must talk to the
   store: CRM, WhatsApp, courier, accounting, analytics. For each,
   write: which side starts, the event or call, the plan limit. Done
   when no line says "sync" without a trigger and a limit.
2. **Check the budget of calls.** Work out calls per minute at peak
   (an Eid sale, not an average day). Done when peak is under 60% of
   the plan limit [judgment] or a queue is designed.
3. **Build webhook receivers first.** Verify the signature, answer in
   a few seconds, store the raw event, process later, ignore repeats
   by event id or order id. Done when a replayed test event changes
   nothing the second time.
4. **Tracking.** Prefer the platform's event feed over scraping the
   page. Build the same event names as the measurement plan; keep
   consent first ([tracking](tracking-implementation.md)). Done when
   preview and the platform's debug view each show one purchase.
5. **Server-side purchase.** Send the order's webhook payload to the
   server container with the browser event's ID so platforms
   de-duplicate ([server-side](../frameworks/server-side-and-dedup.md)).
   Done when a test order adds one conversion, not two.
6. **Arabic and right-to-left.** Test the live product page and the
   checkout, not the demo ([bilingual RTL](bilingual-rtl-pages.md)).
   Done when numerals, price order and form fields read correctly.
7. **Stage and hand over.** Use a demo or test store, never the
   live one, to test installs. Done when a restore step and the
   token-refresh duty are in the hand-over notes.

## Decision points

- Client sells in the UAE only: use the store the pack already knows
  ([build choice](../frameworks/build-choice.md)); do not add
  Salla or Zid for a market the client does not sell in.
- Client sells into Saudi Arabia from a UAE business: a second store
  on Salla or Zid is one option beside a multi-market setup on the
  current platform. Ask the strategist for the market case first;
  this playbook only builds what is chosen. [judgment]
- An app you need does not exist on the store's app market: build a
  private app only if the call budget and token refresh are
  affordable; otherwise change the requirement.

## Worked mini-example

Rimal Roastery (fictional) tests a Salla store for gift boxes, kept
beside its Shopify store. Integration map: orders to the Klaviyo
list through the `order.created` webhook with the rule
`payment_method != cod` removed, because cash orders must also reach
Omar's fulfilment sheet; order status back to the customer by
WhatsApp, started on `order.status.updated`. Peak: 40 orders in a
pre-Eid hour is under one order a minute, so the call budget is
fine; the risk is the token, which lasts two weeks, so the refresh
runs weekly and alerts on failure. Tracking: the store's purchase
event is mapped to `purchase` with the order ID as the dedup key.
Proof to record: a test order shows one purchase in preview and in
the platform's debug view. Figures from a live store: to measure in
the first real job.

## Quality gate

Webhook signature verified; token refresh tested before expiry; call
budget written; each tracked event proven once; Arabic checkout passed
the automated Arabic checks (checked by automated readers); restore note
present.

## Failure modes

- Token expires at two weeks and every sync stops: store refresh
  tokens and alert 3 days before. [judgment]
- Handler does heavy work inside the webhook: timeout, retries,
  duplicate orders.
- Missing `Accept-Language` on Zid: error text appears in Arabic in
  an English admin tool; parse codes, not messages.
- Customer email pushed to the page's data layer before consent.
- Polling orders every few seconds: limit reached, sync stalls.

## Effort

Integration map and call budget: half a day. A webhook receiver with
tests: one day. Tracking and server purchase: one day. Arabic and
QA: half a day.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
