# Checkout

Verified: 2026-12-06. Read when designing, auditing or recovering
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
7. **Bilingual**: Arabic checkout in right-to-left, with numerals and
   the address fields tested.
8. **Speed**: LCP within 2.5 seconds on checkout pages. [S12]
9. Done when a test order in each language, each device and each
   payment method completes without a validation error.

## Instrument it

Track the funnel: cart view, checkout start, address done, payment
selected, payment success. A step losing more than the step before it by
a clear margin is the first fix. Compare by device, language and
payment method. Definitions: [measurement](../measurement/SKILL.md).

## Cart and checkout recovery

- Recovery is a CRM flow (see the CRM role pack); here, set the
  sources: abandoned checkout with phone or email captured.
- Send the first message within one hour, the second at 24 hours; do
  not discount in the first message. [judgment]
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
