# The Firecrawl route

Verified: 2026-12-10

The product calls ScrapeCreators through Firecrawl, not directly. The
route is narrower than the vendor's API: read this before promising a
client any field.

## How a call goes

1. Discovery is free: `alexandria_library_search` (shell over a
   read-only catalogue), `firecrawl_find_tools`, or
   `firecrawl_search` with `sources: ["alexandria"]`. [S14][S15]
2. A contract is a file per capability:
   `/library/social/scrapecreators/<platform>/<capability>.md`. It
   lists the options, the returned fields and the exact call. [S14]
3. Run it with `alexandria_library_read` (up to ten calls at once,
   each `{provider, capability, options}`) or `firecrawl_scrape` with
   an `alexandria` body in place of a `url`. Both bill the capability's
   listed price. [S14]
4. The result is one entry per call, in order, under
   `data.alexandria`, each with data or records, or an error with a
   code. One call can fail while the others succeed: read every
   entry. [S14]
5. `requestId` is an idempotency key bound to one payload. Reuse the
   same value to retry the same call without a second charge
   [judgment: confirm on a first live call]; a new value is a new
   call.
6. A result too large to return inline is kept and read in slices
   through the `nextTool` the answer names. [S14]
7. Some providers require accepted terms: the answer says so and names
   the Firecrawl dashboard page. A person accepts; the agent does not.
   [S14]

The provider is `scrapecreators`. Price: 2 Firecrawl credits when the
vendor charges 1; a cache hit or an uncharged empty page costs
nothing. [S14]

## What the catalogue holds

Forty-three capabilities (the catalogue version changes: list it
again before each build). [S14]

- Instagram: `instagram/user-posts`, `user-reels`, `post`,
  `post-comments`, `search-reels`, `hashtag-posts`.
- TikTok: `tiktok/user-videos`, `video`, `video-comments`,
  `comment-replies`, `search-videos`.
- Facebook: `facebook/profile-posts`, `profile-reels`, `post`,
  `post-comments`, `comment-replies`, `group-posts`.
- X: `x/user-posts`, `post`, `community-posts`.
- YouTube: `youtube/channel-videos`, `video`, `video-comments`,
  `comment-replies`, `search`, `community-posts`, `community-post`.
- LinkedIn: `linkedin/company-posts`, `post`, `search-posts`.
- Threads, Bluesky, Truth Social, Reddit and Pinterest posts,
  comments and search.

## What it does not hold

Absent from the catalogue on the day checked, though the vendor's API
has them (S3 against S14):

- Every profile endpoint: Instagram, TikTok, Facebook, X, YouTube
  channel, LinkedIn company and person. Follower counts come from a
  profile call; the route has none.
- Transcripts, TikTok hashtag search, TikTok sounds and trending,
  Instagram trending and audio reels, TikTok audience demographics.
- All four vendor ad-library families (Meta, Google, TikTok,
  LinkedIn) and the Reddit ad search.
- Creator emails, social-profile finder, age and gender detection.
- Account endpoints: credit balance and request history. The
  vendor's `credits_charged` and `credits_remaining` fields are
  omitted from results ("vendor account fields are omitted"). [S14]
  Measure spend from the Firecrawl credit meter instead.

Options are also fewer than the vendor's. Instagram posts takes
`handle`, `next_max_id`, `trim`; not `region` or `require_play_counts`.
[S14] TikTok and Facebook contracts must be read the same way before
use.

## Fill the gap: the sibling providers

The same catalogue holds other providers. Each has its own price and
its own failure modes; read the contract and a first live result
before trusting one.

- Ad libraries: Adyntel (Meta, Google, LinkedIn, TikTok ads: 9
  credits when a page returns ads; empty pages free); Upspring (Meta
  ads with hook, persona and offer labels); the Microsoft ad library
  (Bing ads in the EU and EEA only); SearchApi (Bing ads on a live
  page, 2 credits). [S16][S17][S18] See ad-libraries.md.
- Profiles and follower counts: Oriane searches an index of
  Instagram and TikTok profiles and posts (35 to 65 credits a call,
  empty results free, "not a complete live feed"); Influencers.club
  enriches creators at much higher prices (264 credits for analytics
  by handle). [S19][S20] Neither is a live profile read.
- LinkedIn company profile: HarvestAPI, 5 credits a call, a miss
  included. [S21]
- Free viral datasets: Virlo lists top and trending short videos and
  hashtags without a key. [S22]
- Untested: a posts response may carry a `user` object. Whether it
  holds a follower count must be measured on one call before the
  adapter relies on it (adapter.md).

## Terms and limits of Firecrawl itself

- Credits: 1 per scraped page, 2 per ten search results; failed
  scrapes are not charged but a 403 or 404 page returned is. [S15]
- Concurrency by plan: Free 2, Hobby 5, Standard 25, Growth 50. [S15]
  Alexandria calls were not stated to share it; measure before a
  burst [judgment].
- Plans are fixed monthly credits; credits do not roll over except on
  Scale and Enterprise; extra credits are bought in USD 5 steps up
  to a limit the owner sets. [S15]
- Some sites are refused: Firecrawl answers that a site is
  unsupported and points to the catalogue. A direct page scrape of a
  social profile is not a fallback [judgment].

## Check before a first live use

1. List the catalogue; compare with this file; note the new version
   string.
2. Read the contract of each capability the task needs.
3. Make one call with a small bound and `trim: true` where the
   contract has it; compare the fields with the contract.
4. Record the Firecrawl credits used by that call.
