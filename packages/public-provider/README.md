# @payroll/marketing-public-provider

The public figures port (`MarketingPublicFigures`) for `tiktok`,
`facebook` and `instagram` through Apify's "run an actor and get its
items" call. Off unless a token is stored: with none, every call is
refused `not-connected` and names the secret.

- `createPublicProvider({ clock, keys, http?, bounds?,
  maxPriceAgeDays? })`. The token is opened through the Secrets port
  (purpose `public-provider`, to be covered by the host's adapter
  capability) and sent as `Authorization: Bearer <token>`, never in
  an address.
- The actors, their inputs, returned fields and prices are data in
  `src/actors.ts`, with the pages and the day they were read.
- A run is bounded (`maxPosts` 30, `maxRunMicros` 100000,
  `timeoutMs` 120000, `maxTotalMicros` 2000000) and refused before
  it starts when it would pass one; the same cost cap is sent to the
  provider as `maxTotalChargeUsd`. The product's port has no codes
  for these, so a refused bound or a stale price table answers
  `provider-error` and the message begins `over-bound:` or
  `price-stale:`. `spentMicros()` says what the runs could have cost.
- A figure the actor does not give is absent and named in `notRead`.
  `mediaAddress` is passed on where given; nothing is downloaded.
- Live proof: `MARKETING_PROVIDER_LIVE=1` with `APIFY_TOKEN` and
  `MARKETING_PROVIDER_TIKTOK`, `_INSTAGRAM`, `_FACEBOOK` (handles).

The total bound (`maxTotalMicros`) lives in one process and is a
guard, not the product's account of money: the product's meter is.
Bounds the host gives must be whole numbers above zero; anything
else takes the default. An answer over `maxBytes` (5 MB) is
refused, a redirect is refused, and items beyond those asked for are
dropped and counted in `sentMore`.
