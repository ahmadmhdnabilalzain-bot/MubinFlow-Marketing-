# @payroll/marketing-pay-stripe

Stripe Checkout behind the payment port. Hosted page: no card number
reaches the product. Call-backs: `Stripe-Signature`, HMAC SHA-256 of
`t.body`, five minutes' tolerance. Pages read are listed at the top of
`src/index.ts`.

- Key: header `Authorization: Bearer <key>`; secret names
  `stripe-api-key`, `stripe-webhook-secret`, given by the host through
  the Secrets port as functions. With none: `not-connected`.
- Live proof: `MARKETING_STRIPE_LIVE=1 MARKETING_STRIPE_KEY=sk_test_..`
  makes one page in test mode; nothing is paid.
- A second provider needs only a `PayPort`: `create` and `verify`.

## Holds (LEDGER 4nq)

`pay.hold` places a hold with `payment_intent_data[capture_method]=
manual`: `capture` takes the PaymentIntent, `release` cancels it. A card
hold lasts 7 days (Visa merchant-initiated 4 days 18 hours), so a UGC
deadline is at most 6 days. Stripe's pages do not say what
`payment_status` a held session shows, so a held event is told by our
own `metadata[hold]=1`.
