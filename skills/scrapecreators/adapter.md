# The product's adapter

Verified: 2026-12-25 (against packages/public-provider)

Where the code lives: `packages/public-provider`. It serves the port
`MarketingPublicFigures` for `tiktok`, `instagram`,
`facebook`, `linkedin` (company pages), `youtube`, `x` and `snapchat`
through the vendor's own API, off unless a key is stored.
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

- Bounds: 30 posts a run, USD 0.10 a run, 120 seconds, 5 MB per
  answer. A price table older than 45 days refuses. A run is refused
  before it starts if its worst-case pages would pass a bound. Spend
  past USD 2 in a process stops nothing: the operator is told once.
  Key: from Secrets, sent in the `x-api-key`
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

## The trend reader (code read 2026-12-14)

`trend-endpoints.ts`, `trend-map.ts` and `trend-read.ts` add a second
read beside the figures port, by the same key path and bounds:

- Four kinds, each 1 credit a page: `tag` (TikTok hashtag search, term
  without `#`), `sound` (`song/videos` by `clipId`), `feed` (the
  trending feed, `region` required) and `news` (Google search results,
  pages 1 to 11; not a rank tracker and not a volume).
- At most 3 pages a read whatever is asked; a term is 1 to 80 letters,
  digits, spaces and a few marks; refused before it starts if the
  worst case passes a bound; off unless a key is stored.
- No person is kept: a creator becomes a one-way key, enough to count
  distinct creators and nothing more. A trend record holds the post id,
  its instant, that key and plays where given.
- `complete` is true only when the vendor said there was no more; what
  was not read is named with a reason.
- Posts are sorted locally by time. The code's note says the vendor
  does not enforce `sort_by`; the vendor's page lists `sort_by` and
  warns only of duplicates and that `region` sets the proxy, so treat
  the local sort as a choice, not a workaround
  ([recipes trends](recipes-trends.md)).

## Choosing

- A rising-hashtag claim: two `tag` reads a week apart, distinct
  creators counted from the one-way keys, not names.
- A sound check: `sound` read, then the film editor for rights.
- A market question about a topic in the news: `news`, with the
  caution that it shows what ranks, not what people search for.
- Not suited: a person-level question ("who posted this"); the reader
  keeps no names by design.

## Gaps and decisions

- Profiles: read them through the profile endpoints above. A
  figure that was not read goes in `notRead`; do not invent a
  follower count from a post `user` object without measuring it.
- LinkedIn gives no follower count; its posts come by page, seven at
  most. X gives the account's most popular posts, not its latest, so
  how often it posts cannot be read. Snapchat gives no posts. YouTube
  is asked of Google first, and here only where Google is not
  connected. A call records what it could cost; none of these four has
  been called live.
- Price table: done (credits per endpoint at USD 0.00188, read day,
  freshness guard).
- Spend: `credits_charged` is read per call and settles
  `spentMicros()`.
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

## Traps

- A loop over a handle list multiplies the credit cost, so budget
  before looping [S17451][judgment].
- A cache hit costs 0 credits and a miss is charged at the endpoint's
  rate; `credits_charged` in every response shows which happened
  [S17451].
- Storing full responses is a team setting; the adapter cannot assume
  it is on or off [S17450].
