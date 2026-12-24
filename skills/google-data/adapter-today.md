# The product's Google adapter today

Verified: 2026-12-10 (the code in `packages/connect-google` read on
this date; facts about the services are tagged to sources).

## Use this when

You need to know what the product can already do with Google data,
what it refuses, and what it cannot do yet, before promising a
client or a hand-off. No key, secret name or address of a relay is
written here or anywhere in the pack.

## What else the product has (re-read in code 2026-12-24)

This file covers the three public-data adapters. Also built:
`packages/connect-google` reads Search Console (`gsc-query.ts`,
`gsc-inspect.ts`), GA4 (`ga4-report.ts`), Tag Manager and Google Ads,
and has one create-only, paused, capped Ads writer;
`packages/connect-gbp` reads Business Profile, its daily performance
series included, and publishes to it; `packages/connect-youtube`
works on the client's own signed-in channel, comments included. Read
the package before saying the product cannot.

## The door

The Places, YouTube and PageSpeed adapters call Google through one
door.

- Read only: these three write nothing to Google.
- The key is opened from the Secrets port by a name the host
  chooses, used for one call, and sent only in the `X-Goog-Api-Key`
  header. An address that holds the key is refused before sending.
- No key: the call refuses `not-connected` and names the secret.
- One call per page, never repeated; at most 20 calls per operation
  unless raised; 30 seconds a call; answers over 5,000,000 bytes
  refused; a redirect is refused.
- A transport error's words are not passed on (they can hold a
  header value).
- Status mapping: 429, a reason or status naming quota or rate
  limit, or `RESOURCE_EXHAUSTED` becomes `rate-limited` with any
  `Retry-After`; 401 becomes `not-connected`, and so does a 403
  whose reason or words say the key was refused or that names no
  reason; 404 `not-found`; 400 `invalid-input`; else
  `provider-error`. A 403 with a named reason such as
  `commentsDisabled` or `forbidden` is the service's answer about
  the data and is passed on [S22]. The service's own words are
  passed on cut to 400 characters.
- Every text from Google is cleaned: control and direction
  characters removed, length bounded.
- Header gate: Places is read through the header because its page
  shows it [S1]. The YouTube and PageSpeed pages read show the key
  only as `key=` [S25][S17], so those two refuse `not-offered`
  until the host sets `headerRead` after a live proof. PageSpeed
  may run keyless, since its page says the API works without a key
  [S25].

## Places (maps source)

- Calls: `POST places:searchText` only, 1 to 3 pages of 20,
  default 1 page. Body: `textQuery` "<category> in <city>, United
  Arab Emirates", `includedType` from the category map,
  `regionCode` default `AE`, `pageSize` 20, `pageToken`.
- Mask: id, displayName, rating, userRatingCount, priceLevel,
  businessStatus, websiteUri, types, nextPageToken. That is the
  Enterprise SKU because of rating, count, price level and website
  [S4]; one page costs USD 0.035 at the first tier [S6].
- Output per place: id, name, rating, review count, price level
  (1 to 4), operating (status absent or `OPERATIONAL`), website,
  types, status, query, date read. A place with no id, no rating or
  a rating outside 0 to 5 is left out and counted in a note.
- Storage: only `{id, readOn}` may be kept; the note says the rest
  is for this run, with Google's attribution [S7].
- Cost: `estimatePlaces(pages, today)` uses USD 35 per 1,000, does
  not subtract the 1,000 free requests, and refuses when its table
  is older than 45 days [S6].
- The adapter's cap of 3 pages (60 results) matches what a live
  paging test returned: 20, 20, 20, then no token [measured].
  Its host for PageSpeed also answered live [measured].

Not supported yet: Nearby Search, Place Details (ID refresh, status
checks), Autocomplete, Photos; `locationRestriction` and
`locationBias` (the district is only words in the query);
`strictTypeFiltering` (so `includedType` only biases [S1]);
`languageCode` (no Arabic names); `minRating`, `openNow`,
`priceLevels`, `rankPreference`, `includePureServiceAreaBusinesses`,
`includeFutureOpeningBusinesses`; address, phone, hours, reviews,
photos (by design); grid sweeps and de-duplication across queries;
a second language pass; IDs-only discovery.

## YouTube (public figures port)

- Handle checked to 3 to 30 characters of letters, digits, `.`,
  `_`, `-`.
- Account: `channels.list` with `forHandle`, parts snippet,
  statistics, contentDetails. 1 unit [S17][S12]. Reads title,
  `subscriberCount`, `videoCount`; marks followers "not read" when
  hidden or absent, and notes the rounding to three significant
  figures [S29]; marks following and verified "not read".
- Posts: the uploads playlist from `contentDetails`, then
  `playlistItems.list` pages (up to 50), then `videos.list` in
  chunks of 50 with parts snippet, statistics, contentDetails
  [S20][S18]. Keeps films published on or after `since`. Each post:
  id, link, time, views, likes, comments, duration in seconds,
  title; kind always "video". Reports `complete` false when more
  pages exist; marks shares and saves "not read".
- Cost: 1 + pages + video chunks. For 50 films: 3 units [S12].
- Batch read: with the `batchStats` option the figures come from
  `videos:batchGetStats` (up to 50 ids a call, its own bucket); it
  gives no title, so titles are marked "not read" [S23].
- Planning: `estimateYoutube` counts the shared units, the
  `search.list` calls (100 a day) and the batch calls (10,000 a day)
  in separate buckets; over 1,000 units or 20 searches is held for
  the client's release (release level, LEDGER 4a) [S12][S23].
- Keep: a YouTube read may be kept 30 calendar days at most;
  `youtubeKeepUntil` gives the last day [S24].
- Gate: refuses until `headerRead.youtube` is set and a key opens.

Not in this public-figures adapter: `search.list` (the planner counts
its 100 a day bucket, but the adapter makes no search call) [S12];
comments (the client's own channel: `packages/connect-youtube`);
captions; reading many channels in one `id=` call [S17]; Shorts
classification; tags,
category, region restrictions, definition, language; `hl`;
thumbnails; channel country. Posts are read newest-first then cut
by `since`; a channel posting many films a day needs a larger
`max`.

## PageSpeed

- `GET runPagespeed` with `url`, `strategy` (mobile or desktop)
  and `category=PERFORMANCE`, one call [S26]. Refuses an address
  over 2,000 characters, a refused site address, or a non-default
  port.
- Reads: lab score, and numeric values for FCP, LCP, TBT, CLS and
  Speed Index; field data from the page else the origin, for FCP,
  LCP, INP, CLS, FID and time to first byte
  (`EXPERIMENTAL_TIME_TO_FIRST_BYTE`), with percentile and category;
  final address and analysis time. Anything absent is listed as "not
  read", including that the service may stop giving field data
  [S25 summary].
- Not supported yet: other categories (SEO, accessibility, best
  practices) [S26]; `locale`; repeated runs and a median;
  `lighthouseVersion`, `runWarnings`, `runtimeError`;
  audit details and opportunities; the field metric bands
  (`distributions`); a comparison across pages.

## What to do when the adapter is not enough

- First check the other packages named above.
- Say what is missing and which API parameter would supply it, using
  the other files of this pack.
- Do not call Google by another route to fill a gap. A new call
  shape goes to the lead as a request with its cost and terms.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
