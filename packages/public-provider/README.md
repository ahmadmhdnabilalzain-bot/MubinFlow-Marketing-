# @payroll/marketing-public-provider

The public figures port (`MarketingPublicFigures`) for `tiktok`,
`facebook` and `instagram` through ScrapeCreators' own API (the
direct route in `skills/scrapecreators`). Off unless a key is
stored: with none, every call is refused `not-connected` and names
the secret.

- `createPublicProvider({ clock, keys, http?, bounds?,
  maxPriceAgeDays?, cacheMaxAge? })`. The key is opened through the
  Secrets port (purpose `public-provider`, to be covered by the
  host's adapter capability) and sent as the `x-api-key` header,
  never in an address. Every call is a `GET`.
- The endpoints, their credit costs and the day they were read are
  data in `src/endpoints.ts`. One credit is priced at USD 0.00188
  (the dearest pack), so a bound is never under the bill.
- Accounts: TikTok `/v1/tiktok/profile`; Instagram
  `/v1/instagram/profile` plus `/profile/post-count` (an estimate
  is never read as exact); Facebook `/v1/facebook/profile`.
  Posts: `/v3/tiktok/profile/videos`, `/v2/instagram/user/posts`,
  `/v1/facebook/profile/posts`, read page by page by the vendor's
  cursor. `complete` is true only when the cursor ended or the
  `since` date was reached.
- A run is bounded (`maxPosts` 30, `maxRunMicros` 100000,
  `timeoutMs` 120000, `maxTotalMicros` 2000000) and refused before
  it starts when its worst-case pages would pass one. The product's
  port has no codes for these, so a refused bound or a stale price
  table answers `provider-error` and the message begins
  `over-bound:` or `price-stale:`; out of credits begins
  `out-of-credits:`. `spentMicros()` is the sum of the vendor's
  `credits_charged` (the table's figure where it is absent).
- Calls are live unless `cacheMaxAge` (`1d` to `30d`) is set, which
  the vendor answers free from a copy that young.
- A figure the answer does not give is absent and named in
  `notRead`. `mediaAddress` is passed on where given; nothing is
  downloaded.
- Live proof: `MARKETING_PROVIDER_LIVE=1` with
  `SCRAPECREATORS_API_KEY` and `MARKETING_PROVIDER_TIKTOK`,
  `_INSTAGRAM`, `_FACEBOOK` (handles). Opt-in; never cached.

The total bound (`maxTotalMicros`) lives in one process and is a
guard, not the product's account of money: the product's meter is.
Bounds the host gives must be whole numbers above zero; anything
else takes the default. An answer over `maxBytes` (5 MB) is
refused and a redirect is refused. Posts beyond those asked for are
dropped and counted in `notRead`.

## Deprecated: Apify

The Apify actor calls (`actors.ts`, the bearer token and the actor
inputs) are removed; the owner cancelled Apify. Nothing here calls
`api.apify.com`.
