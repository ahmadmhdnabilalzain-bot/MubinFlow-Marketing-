# @payroll/marketing-pay-telr

Telr's hosted payment page behind the payment port (`PayPort`), the
second real adapter beside `pay-stripe`. The card is entered on Telr's
page: no card number reaches the product. Pages read (2026-12-11) are
listed at the top of `src/create.ts`, `src/verify.ts` and `src/check.ts`.

## What the client gives, and when

The client opens the Telr account and finishes Telr's own review; we
cannot do those steps for them. Then they give three values through the
secure form (purpose `payment-provider`, for an adapter that holds it):

| Secret name | What it is |
| --- | --- |
| `telr-store-id` | the store ID (digits) |
| `telr-auth-key` | the authentication key for the remote API |
| `telr-webhook-secret` | the secret key that signs transaction advice |

Any one missing: `not-connected`, naming it. `chooseTelr` picks Telr
only when all three are stored, else the scripted provider.

## Test and live

`mode` is `test` unless the host says `live`. The create call sends
`test` as `1` or `0` to match. A call-back whose `tran_test` disagrees
with the mode is `not-for-us`, so a test payment can never settle a live
order and the reverse. Nothing goes live until the client has seen a
test order with their own eyes (round 30, IG1 rule 2). Telr's test cards
are on its "Test cards" page; no live call is made by the tests.

## The calls

- `create`: one JSON `POST` to `/gateway/order.json`. Free checks first
  (a refusal sends nothing): three secrets, a numeric store ID, client
  and period of 1 to 24 letters, digits, `-` or `_`, a key, a whole sum
  above nothing, lines that add up to it, https return addresses. The
  cart ID is `client.period.<12 hex of the key>`, unique per key and at
  most 63 characters (Telr's limit). One key makes one page; a repeat
  returns the first. The session the port returns is that cart ID.
  Declined and cancelled both go back to the cancel address.
- `verify`: the call-back is a form `POST` ("transaction advice") signed
  by `tran_check`, a SHA-1 over the secret and fifteen named fields,
  joined by colons. The signature is in the body, so the port's
  `signature` argument is not used. Only a `sale` or `capture` with
  status `A` is paid; `H` (on hold) and `auth` wait for the capture; a
  decline is `failed`; refunds and voids are not for us. The event id is
  `ref:type:status`, so Telr's three attempts are one event.
- `check(url)`: the second route when a call-back is late: asks Telr
  for the order behind a hosted address and answers `paid`, `pending`,
  `failed` or `unknown` (ask again soon).

## Not found on the pages read (so guarded)

- Any time stamp in the advice to bound a replay: the event id is the
  guard, and the amount and cart ID must match the order.
- `tran_order` is off by default, so our reference travels in the cart
  ID instead. The order reference is read from the hosted address.
- The full list of order status codes: a state is read from the
  transaction's own status, then the text, else `unknown`.
- A minimum payment: the product's own floor is "above nothing".
- A customer e-mail field on create: none is sent.
- Telr's own fees are the client's, never added to a charge.
- Live proof: `MARKETING_TELR_LIVE=1 MARKETING_TELR_STORE=..
  MARKETING_TELR_KEY=..` makes one page in test mode; nothing is paid.

## Holds (LEDGER 4nq)

`pay.hold` can authorise a UGC request's payment without taking it:
`createHold` asks for `trantype: "auth"`; `capture` and `release` are
follow-up calls to `remote.xml` (Telr's Remote API, which Telr turns on
for a store on request). A hold is let go with `release`: Telr's `void`
cancels a sale or a refund, so it is never used. The pages read give no
hold window; 7 days is assumed and the acquirer must confirm it.
