# The product's adapter

Verified: 2026-12-10

Where the code lives: `packages/public-provider`. It serves the port
`MarketingPublicFigures` for `tiktok`, `instagram` and `facebook`
through Apify, off unless a token is stored; the owner has dropped
Apify and the ScrapeCreators adapter through Firecrawl replaces it
(`LEDGER.md` 4bu).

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
  refuses. A run is refused before it starts if it would pass a
  bound. Token: from Secrets, sent as `Authorization: Bearer`, never
  in an address.
- Data: `actors.ts` holds the actors, their prices and the day
  read. Mapping: `map.ts` turns actor items into the two records.
  Nothing is downloaded; a `mediaAddress` is passed on where given.
- Live proof: `MARKETING_PROVIDER_LIVE=1` with the token and three
  handles.

## What a ScrapeCreators adapter must change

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
- Price table: replace the Apify table with the ScrapeCreators
  table: the credit cost per endpoint (credits-and-costs.md) times
  two for Firecrawl, and a read day. Keep the freshness guard.
- Spend: the vendor's `credits_charged` is omitted on this route;
  `spentMicros()` can only be an estimate from the table, and the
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
