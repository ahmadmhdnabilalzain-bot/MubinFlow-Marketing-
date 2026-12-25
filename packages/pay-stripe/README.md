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
