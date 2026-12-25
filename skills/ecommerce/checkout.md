# Checkout

Verified: 2026-12-14. Read when designing, auditing or recovering
checkout. Payment options are in [payments](payments.md).

## What the evidence says

- Documented cart abandonment averages 70.22 per cent across 50
  studies, ranging 55 to 84 per cent; use your own rate as the
  benchmark. [S5]
- Among reasons excluding "just browsing" (42 per cent), 40 per cent
  cite extra costs, 20 per cent slow delivery, 18 per cent a forced
  account and 17 per cent a long or complicated checkout (US shoppers).
  [S5] Treat them as a checklist to test in the UAE, not as UAE data.
- An ideal checkout runs 12 to 14 form elements; the average tested US
  checkout shows 23.48. [S5]

## Build standard

1. **Guest checkout** with an optional account after purchase.
2. **Show total cost early**: delivery, the final payable total, any COD
   fee, before the last step.
3. **Address entry without postcodes**: the UAE does not use postcodes;
   forms should make postcode optional and ask for emirate and area,
   building or villa name, a map pin or landmark and, above all, a
   phone number the courier can call. [S22]
4. **Phone-first fields**: validate UAE mobile format (+971 5x), offer
   WhatsApp as the contact channel and ask consent separately.
5. **Payment order**: wallets first on mobile, card, pay later, then COD
   if offered; show pay-later instalment amounts. [judgment]
6. **Trust**: visible payment logos, return policy link, support
   contact, and the delivery date promised.
7. **Languages**: every language the client chose; Arabic checkout in
   right-to-left, with numerals and the address fields tested.
8. **Speed**: LCP within 2.5 seconds on checkout pages. [S12]
9. Done when a test order in each language, each device and each
   payment method completes without a validation error.

## Re-read 2026-12-14 [S14452]

Baymard's cart abandonment list still gives 70.22 per cent as the
average across the studies it collects. Core Web Vitals targets were
re-read on web.dev: LCP 2.5 seconds, INP 200 milliseconds, CLS 0.1, at
the 75th percentile, all three needed to pass.

## Payment and order states

- Never show "paid" or "order confirmed" until the provider's server
  event says so: the browser return is a hint, the webhook is the
  record. [S45451] Until then show "payment pending" with what happens
  next and a way to check.
- Show "payment failed" with the reason in plain words (card declined,
  3-D Secure not completed), the retry button and a second method.
  Keep the basket.
- Block double submit: disable the pay button while the call runs, and
  send one idempotency key per attempt so a retry cannot charge twice.
  [S45450]
- Offer a cancel or return route: a link to the return and refund
  terms, the contact channel and the time it takes, on the confirmation
  and in the email. Refunds are the client's and provider's process;
  the page states it, never promises it.
- Order status: a view by order number and phone for guests, listing
  placed, paid, packed, out for delivery, delivered, cancelled,
  refunded. Each state is true or absent. [judgment]
- Web build: the web-developer's API and webhooks note covers the
  webhook and key handling.

## Instrument it

Track the funnel: cart view, checkout start, address done, payment
selected, payment success. A step losing more than the step before it by
a clear margin is the first fix. Compare by device, language and
payment method. Definitions: [measurement](../measurement/SKILL.md).

## Cart and checkout recovery

Advice only: not a service we sell. A client's own recovery
messages are the client's task; nothing sends an agent to build them.

- Recovery is the client's own CRM flow (see the CRM role pack); its
  source is an abandoned checkout with phone or email captured.
- Advice for that flow: first message within one hour, second at 24
  hours, no discount in the first. [judgment]
- WhatsApp and SMS messages need prior consent and compliance with the
  rules in [compliance](../compliance/SKILL.md).

## Failure modes

- Payment errors on certain banks: check 3-D Secure failures.
- Address typed but unservable (city not served): block early with a
  coverage check, not at the last step.
- COD confirmation skipped, causing refusals ([payments](payments.md)).
- Coupon field leading shoppers to leave for a code hunt: hide it
  behind a link. [judgment]

## When the standard move is wrong

One-page checkout is not always better: for large baskets with address
books a two-step flow can convert equally. Test; do not assume.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Step-loss ranking.** From the funnel, compute loss per step per
   device; fix the step with the largest loss x traffic first.
2. **Error log review.** List validation errors by field weekly; a
   field with more than about 2 per cent errors needs a better
   format hint or an input mask [judgment].
3. **Address pattern.** Collect emirate, area, building and phone;
   accept a map pin; skip postcode; check courier coverage live
   [S22].
4. **Session replay on the failure steps only**, with form fields
   masked, to see hesitation before the payment step [judgment].

## Choosing
- Mobile-heavy store with repeat customers: wallet buttons above the
  form; accounts after purchase. Not forced registration.
- High-value baskets with COD: two-step checkout with an order
  summary and WhatsApp confirmation. Not a one-page form that hides
  the COD fee.
- Subscription: show the renewal date and amount at checkout; not
  only after.

## Traps
- A promo code box that sends shoppers to hunt codes [judgment].
- English-only error messages in an Arabic checkout.
- Testing only on a fast office connection; test a mid-range phone.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S5] [S22]
[S12] [S14452].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
