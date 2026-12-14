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
  gave on that day; `notRead` is passed on; nothing is filled.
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

- Use: trending topics for a place named by a WOEID [S10].
- Limits: whether the UAE has an id and the price are [unverified].
- Recent-search operators, engagement thresholds and pricing are in
  the [platform-specs](../platform-specs/SKILL.md) pack (X API
  topic): read it before any X reading.

## TikTok Creative Center and platform lists

- Use: the Creative Center shows trending hashtags by industry and
  time, with trendline and regional popularity [S7]; the Commercial
  Music Library lists sounds [S8]. Neither has a read the product may
  use: say "not read" for the industry list and for sounds.
- Nearest read: TikTok `get-trending-feed` with `region`, hashtag and
  keyword search, and `song/videos` for a sound's use, through
  [ScrapeCreators](../scrapecreators/SKILL.md) (`tiktok.md`,
  `recipes-trends.md`). It is a feed, not the industry list: label it.
- Limits: whether the UAE is offered is [unverified].
- Pitfall: a popular sound may not be in the business library [S8].

## Ad libraries

- Use: for each rival, address, first seen, hook, offer, read through
  [ScrapeCreators](../scrapecreators/SKILL.md) (`ad-libraries.md`):
  the Meta Library by Page id, Google's Ads Transparency Center by
  domain. Steps in [read the Ad Library](playbooks/read-ad-library.md).
- Branded content with a paid-partnership label is in the Library for
  content from 17 August 2023, searched by Page or Instagram profile
  [S34605].
- Limits: Meta's own Ad Library API (`packages/connect-meta`) returns
  no ordinary UAE ad; an empty answer is "not given", never "no ads".
  Rival names stay in the agency's working paper.

## Social search bars and platform analytics

- Use: the client's terms go to TikTok `search/suggestions` and
  YouTube typeahead through ScrapeCreators; Instagram `search/popular`
  reads what ranks ([social search](frameworks/social-search.md)). The
  account's own retention and watch time come from its exports in the
  client's account, for the ride review.
- Limits: no read of the apps' own search bars; suggestions and ranks
  come from those routes, dated, with `notRead` kept.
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
- A feed through ScrapeCreators: label it a feed, never a measure.
- A page needing a log-in or a browser: record "not read" with the
  day.
