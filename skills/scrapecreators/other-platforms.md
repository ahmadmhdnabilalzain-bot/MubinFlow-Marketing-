# Other platforms and tools

Verified: 2026-12-10

The vendor lists more than 38 platforms. [S1] This file covers the
ones a UAE agency can use; the rest are named at the end.

## Reddit

- Search `GET /v1/reddit/search`: `query`, `sort` (relevance, new,
  top, comment_count), `filter` posts or comments, `timeframe`
  (all, day, week, month, year), `after`, `trim`. The vendor warns
  that `sort=new` "often returns weakly related or unrelated
  sitewide posts", and that comment search supports relevance, new
  and top only. Use relevance plus `timeframe`. [S3]
- Subreddit posts (`sort` best, hot, new, top, rising), subreddit
  details, subreddit search, post comments (GET or POST, `cursor`
  one opaque value, do not combine cursors), user profile (1
  credit). [S2][S3]
- Reddit ad search and ad by id exist (ad-libraries.md). [S2]
- Use: unfiltered consumer language about a category. UAE use is
  thin outside expat and finance topics [judgment]; check volume with
  one page before planning a study.

## Pinterest

- Search, pin (images at several sizes, link, dominant colour), user
  pins, boards, profile counts, topic (search-interest count,
  refinement chips), board pins (`trim=true` keeps native save
  counts when available). Each successful page 1 credit, an empty
  user-pins page included. [S2][S3]
- Use: gifting and home categories where Pinterest saves matter;
  saves are a public proxy for intent, not sales.

## Google search

- `GET /v1/google/search`: `query`, `region` (two letters),
  `date_posted`, `page` 1 to 11 (12 is a 400); organic results with
  url, title, description. [S3]
- Use for: who ranks for a brand term in a country, and for finding
  profile URLs. It is not rank tracking: no position stability, no
  volume (the seo-specialist's tools do that).

## Link-in-bio and creator tools

- Linktree, Komi, Pillar, Linkbio and Linkme pages by URL: the links
  a creator or brand shows. [S2]
- Find social profiles: from one handle, the same creator's other
  verified profiles. [S2]
- Find creator emails: platform plus handle; scans public bios,
  link-in-bio pages and creator-declared sites; returns emails with
  the page each came from; "does not guess addresses or verify
  mailbox deliverability"; may be the creator's, a manager's or a
  booking address; an empty result "is not proof that no address
  exists". 1 credit empty, 10 credits with any email, 0 for a cache
  hit or a failed lookup. [S13]
- Age and gender detection from a profile image: exists; never use
  it (terms-and-privacy.md). [S2]
- Amazon Shop page: products on a creator's Amazon storefront. [S2]

## Platforms beyond the core

TikTok Shop, Facebook Marketplace and Events, GitHub, Rumble, Twitch,
Kick, Snapchat (profile, Spotlight), Telegram channels, Spotify,
SoundCloud, Apple Music, Kwai, Cosmos and Pinterest-like boards are
in the catalogue. [S2][S3] For the UAE the practical ones are TikTok
Shop (sellers and product prices), Snapchat (a large Gulf audience
[judgment; reach not read here]), Facebook Marketplace (second-hand and property
signals) and Telegram channels (deal groups). Read the endpoint page
before use; none is covered further here.

## Choosing across platforms

1. Where does the client's customer talk? Start there.
2. What does the platform let a stranger see? If the answer is
   "ten items", do not promise a benchmark.
3. Use two platforms per rival at most for a weekly watch; more
   dilutes the signal and multiplies the cost.

## Traps

- Coverage differs by platform; read the endpoint's own page for its
  fields before promising a metric [judgment].
- Cache and credit rules are the same across platforms only where the
  endpoint says it supports caching [S17451].
- Platform terms bind the user of the data, not only the vendor
  [S17455].
