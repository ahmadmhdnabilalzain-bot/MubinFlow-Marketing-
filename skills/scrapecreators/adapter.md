# The product's adapter

Verified: 2026-12-10

Where the code lives: `packages/public-provider`. It serves the port
`MarketingPublicFigures` for `tiktok`, `instagram` and `facebook`
through the vendor's own API (route D), off unless a key is stored.
The owner dropped Apify (`LEDGER.md` 4bu); the Apify build is
removed. The direct key is not yet released, so no live call has
been made.

## What the port returns

- `account(client, {platform, handle})`: a `MarketingPublicAccount`:
  platform, handle, address, `nameData`, `followers`, `following`,
  `postCount`, `verified`, `readAt`, `source`, and `notRead`. A figure
  the source did not give is absent and named in `notRead` with a
  reason; the record is refused if a figure is both given and named
  or both absent and unnamed. A missing figure is never 0.
- `posts(client, {platform, handle, since, max})`: a list of
  `MarketingPublicPost`: id, address, `postedAt`, `kind` (reel,
  video, short, image, carousel, story, other), `likes`, `comments`,
  `views`, `shares`, `saves`, `seconds`, `captionData`,
  `mediaAddress`, `readAt`, `source`; plus `complete` and `notRead`.
- Codes: `not-connected`, `invalid-input`, `rate-limited`,
  `not-found`, `not-offered`, `provider-error`. The port has none
  for a bound or a stale price table, so the adapter answers
  `provider-error` with a message starting `over-bound:` or
  `price-stale:`.

## How it works today

- Bounds: 30 posts a run, USD 0.10 a run, 120 seconds, USD 2 total
  per process, 5 MB per answer. A price table older than 45 days
  refuses. A run is refused before it starts if its worst-case pages
  would pass a bound. Key: from Secrets, sent in the `x-api-key`
  header, never in an address.
- Data: `endpoints.ts` holds the endpoints, their credit costs and
  the day read; a credit is priced at USD 0.00188. Mapping: `map.ts`
  turns answers into the two records, `page.ts` follows the cursor.
  Nothing is downloaded; a `mediaAddress` is passed on where given.
  Spend settles to the vendor's `credits_charged`.
- Live proof: `MARKETING_PROVIDER_LIVE=1` with
  `SCRAPECREATORS_API_KEY` and three handles; every call is live.

## Mapping and gaps (built; field names await a live check)

Map each record field to an endpoint (these are the vendor's own
field names where cited):

- `followers`, `following`, `verified`, `nameData` (Instagram):
  `/v1/instagram/profile` or `/v1/instagram/basic-profile`. [S3]
  Not in the Firecrawl catalogue (firecrawl-route.md).
- `postCount` (Instagram): `/v1/instagram/profile/post-count`, exact
  unless Instagram abbreviates over 10,000 posts; an estimate needs
  `allow_estimated=true` and is flagged `is_estimated`. [S3]
- TikTok account: `/v1/tiktok/profile` returns a `stats` object with
  `followerCount`, `followingCount`, `heartCount` and `videoCount`.
  [S3] Facebook page: `/v1/facebook/profile` returns `followerCount`
  and `likeCount`. [S3]
- Posts: Instagram `/v2/instagram/user/posts` (items have `code`,
  `taken_at`, `created_at` ISO, `like_count`, `comment_count`,
  `play_count`); TikTok `/v3/tiktok/profile/videos` (`aweme_list`
  with `statistics`); Facebook `/v1/facebook/profile/posts`
  (`reactionCount`, `commentCount`, `publishTime`, three per page).
  [S3]
- Kind mapping: Instagram `product_type` and `media_type` decide
  reel, image or carousel; TikTok photo posts map to `carousel`;
  Facebook has no type on the post list: use `other` [judgment].
- Views: Instagram `play_count` is Instagram-only; never add the
  Facebook count. [S9] Facebook list views are rounded (27K becomes
  27000). [S3]

## Gaps and decisions

- No profile on the Firecrawl route: either the adapter reads
  posts only and names every account figure in `notRead`, or a
  person approves a second route for profiles (an index provider or
  a direct vendor key). Do not invent a follower count from a post
  `user` object without measuring it.
- Platforms: the port serves three. X, YouTube and LinkedIn are
  not in `SERVED` and the contract's platform list must grow before
  they are returned.
- Price table: done for the direct route (credits per endpoint at
  USD 0.00188, read day, freshness guard). A Firecrawl route would
  double the credits and is not built.
- Spend: on the direct route `credits_charged` is read per call and
  settles `spentMicros()`; on a Firecrawl route it is omitted and the
  product's meter must read Firecrawl's usage.
- Pagination: posts come in pages of different sizes (Instagram 12 or
  more, Facebook 3, TikTok about 30); `complete` is true only when
  the cursor says no more and the since-date was reached
  (bulk-and-pagination.md).
- Cache: pass the cache window the task allows; the live proof must
  not be served from cache.
- Tests: every cost and every refusal needs a scripted test; the
  live proof stays opt-in.
- Records: no key, relay address or client fact in any file (this
  repository is public).
