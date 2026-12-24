# Tools of the trend analyst

Verified: 2026-12-06

What the role uses, the settings that matter, limits and pitfalls.
Facts about outside services are tagged; the source note of the
product's research lists what could not be confirmed.

## `public_read` (the product's tool)

- Use: read the public account and posts of a named business account;
  ask the engine for measures over what is stored.
- Settings: platform, handle, "account", "posts" with `since` and `max`,
  or "measures" for a span.
- Limits: 40 accounts and 600 posts a task; every read stored,
  counted and written to the audit.
- Answers are data with the notice that they show what the source
  gave on that day; `notRead` is passed on as "not known"; nothing is
  filled. A handle that is not public, or a platform no source serves,
  is a refusal: say so.
- Pitfalls: a cut list (`complete` false); hidden counts; paid
  boosts. Never do the arithmetic yourself: ask for the measure.

## Google Trends

- Use: relative interest by region and time; related rising queries.
- Settings: region UAE; 7 and 90 days; up to 8 groups, 50 terms each
  [S2]; an everyday anchor term [S1].
- Limits: scaled 0 to 100; low volumes show 0; noise on small queries;
  repeated searches and special characters are filtered [S1]; data is
  a sample, not a poll [S1]. The official interface is an alpha [S3].
- Pitfalls: non-Latin terms return data from regions that use the
  characters, so set the place [S2]; no synonyms.
- Trending now, Explore and Top versus Rising differ in matching,
  time zone and baseline: see
  [Trends surfaces](frameworks/google-trends-surfaces.md).

## YouTube Data API

- Use: a chart of videos for a region; titles and counts only [S5].
- Limits: 10,000 units a day for the other endpoints [S6]; stored data
  deleted or refreshed after 30 days [S4].
- Pitfall: consent revoked means deletion within 7 days [S4].

## X trends by place

| Item | Exact value [S38500][S38501] |
| :- | :- |
| Place list | `GET /2/trends/locations`, no parameters, whole list |
| Trends for a place | `GET /2/trends/by/woeid/:woeid` |
| `max_trends` | 1 to 50, default 20 |
| `trend.fields` | `trend_name`, `tweet_count` |
| `tweet_count` | posts in the last 24 hours, reposts included |
| Count floor | field left out under 1,000 posts; up to 10 min old |
| `meta.location` | `woeid`, `name`, `country`, `country_code`, |
| | `place_type` (`town`, `country`, `supername`), `parent_id` |
| Worldwide | `woeid` 1; a country's `parent_id` is 1 |
| Cost | 0.010 US dollars a request [S38502] |

- A WOEID is a Yahoo! Where On Earth ID (first read S10, replaced by
  the pages above) [S10]. The docs list eight "common"
  ones and none is in the UAE. Never write a UAE id from memory: call
  `trends/locations` once, find `country_code` `AE`, store the
  `woeid` of the country and of each emirate listed, refresh daily
  at most. No `AE` row means the UAE is "not read" there [S38501].
- A trend with no `tweet_count` has under 1,000 posts: say "below
  1,000", never zero. Personalized trends (`/2/users/
  personalized_trends`) need a user token and follow that user's
  place and interests: not a UAE reading [S38503].
- Before quoting a draft query's volume, replay it:
  [replay a query](playbooks/replay-a-query.md).
- Operators, thresholds and the full price list are in the
  [platform-specs](../platform-specs/SKILL.md) pack (X API topic).

## TikTok Creative Center and platform lists

- Use: the Creative Center shows trending hashtags by industry and
  time, with trendline and regional popularity [S7]; the Commercial
  Music Library lists sounds [S8]. Neither has a read the product may
  use: say "not read" for the industry list and for sounds.
- Nearest read: public pages first, with `web_read`, dated.
  [ScrapeCreators](../scrapecreators/SKILL.md) is held (4ic): no call.
  Once the hold lifts, its TikTok `get-trending-feed`, keyword search
  and `song/videos` (`tiktok.md`, `recipes-trends.md`) give a feed, not
  the industry list: label it.
- Limits: whether the UAE is offered is [unverified].
- Pitfall: a popular sound may not be in the business library [S8].

## Ad libraries

- Use: for each rival, address, first seen, hook, offer, read on the
  public pages with `web_read`: the Meta Library by Page, Google's Ads
  Transparency Center by domain. ScrapeCreators (`ad-libraries.md`) is
  held (4ic) until the hold lifts. What a page does not show is "not
  read". Steps in [read the Ad Library](playbooks/read-ad-library.md).
- Branded content with a paid-partnership label is in the Library for
  content from 17 August 2023, searched by Page or Instagram profile
  [S34605].
- Limits: Meta's own Ad Library API (`packages/connect-meta`) returns
  no ordinary UAE ad; an empty answer is "not given", never "no ads".
  Rival names stay in the agency's working paper.

## Social search bars and platform analytics

- Use: try the client's terms on public pages with `web_read` first
  ([social search](frameworks/social-search.md)). ScrapeCreators is held
  (4ic): its TikTok `search/suggestions`, YouTube typeahead and
  Instagram `search/popular` wait for the hold to lift. The account's own
  retention and watch time come from its exports in the client's account,
  for the ride review.
- Limits: no read of the apps' own search bars; what a public page does
  not show is "not read", dated, with `notRead` kept.
- Pitfall: a suggestion is not a measured volume.

## Internal documents

- `research-dossier` (set of leaders and audience), `content-calendar`
  (slots, pillars), the market pack's calendars, last week's
  `trend-watch`.

## Pitfalls across tools

- Mixing sources into one rank: each source has its own scale.
- Treating a reseller's data as official: ask for its source and its
  right to the data in writing; until shown, do not rely on it.
- Keys: never in a file, a log or a note; they come through the
  host's secrets port.

## Shared packs

- Before quoting any listening volume or sentiment, test the query and the
  tool as in the [social-listening](../social-listening/SKILL.md) pack.
- Read [google-data](../google-data/SKILL.md) before quoting a Places,
  YouTube or PageSpeed figure.
- Read [scrapecreators](../scrapecreators/SKILL.md) before any pull of
  public posts, comments or ads, and before spending its credits.

## Not read, 2026-12-10

Pages opened that gave no usable text, so the facts that lean on them
are tagged `[unverified]` in the pack: the TikTok Creative Center
(rendered by script, no text), YouTube Help on audience retention
(text not returned), the Instagram and TikTok search-field rules (no
official page found). The fields in
[social search](frameworks/social-search.md) are a test to run, not a
promise.

## Choosing

- Official route available: use it; a licensed reseller second; "not
  read" third.
- A feed through ScrapeCreators, once its hold (4ic) lifts: label it a
  feed, never a measure.
- A page needing a log-in or a browser: record "not read" with the
  day.
