# Analytics through Zernio

Verified: 2026-12-14

## When to read

When the service needs the account's own best hours after four weeks
(the peak-time method), the monthly posted-against-planned check, or
the ads management service's before-and-after numbers.

## Map

For what it returns, read "What you can read". For the freshness, read
"How it syncs". For the best-time call, read "Best time". For gaps,
read "What it cannot give".

## What you can read

- `GET /v1/analytics`: posts with metrics over a date range, ranked
  with `sortBy`; `source` picks posts made through Zernio (`late`),
  elsewhere (`external`) or both (`all`, the default) [S34]. It
  includes posts the agency did not make, so a client's old posts
  give a baseline from day one [S34].
- `GET /v1/analytics/dashboard`: totals, a daily series and top posts
  for one profile [S34].
- `GET /v1/accounts/follower-stats`: followers per day, week or
  month [S34].
- `GET /v1/analytics/delta`: only what changed since a cursor, for a
  warehouse; the `analytics.synced` webhook fires after each sync
  [S34].
- Per-platform account reads (for example Instagram account
  insights, demographics, follower history, online followers) go to
  the platform live and count against a per-account hourly cap [S34]
  [S12].
- Filter by `profileId`, `accountId` or `platform` so one client sees
  only their own numbers [S34].

## How it syncs

Zernio syncs from each platform about every 90 minutes per account and
stores it; reads hit the store, not the platform [S34]. Post
analytics are cached 60 minutes; follower stats refresh once a day;
YouTube daily views arrive 2 to 3 days late [S12].

Rule: a number read within 90 minutes of posting is incomplete.
Take the monthly check's reach figures at least 48 hours after the
last post of the month [judgment].

## Best time

`GET /v1/analytics/best-time` returns the days and hours the posts do
best, to set queue slots [S34]. Treat it as an input to the peak-time
method, not as the method:

- It needs analytics rights; a posting-only account has none [S2].
- It is built on the account's own posts. Under 40 posts on a
  platform, use the UAE overlay hours and say "low confidence"
  (4wm) [judgment].
- It does not know the UAE calendar. Ramadan, Eid and National Day
  weeks shift audience hours; cross-check before moving a slot.
- Move a slot only when the new window beats the old by 20 per cent
  or more on at least five posts, per the scheduling playbook
  [judgment].

## Metrics by platform

| Platform | Post metrics | Source |
|-|-|-|
| Instagram | impressions, reach, likes, comments, shares, saves | [S34] |
| Facebook | impressions, likes, comments, shares, clicks | [S34] |
| LinkedIn | impressions, reach, likes, comments, shares | [S34] |
| TikTok | likes, comments, shares, views; more on Business app | [S34] |
| YouTube | likes, comments, views | [S34] |
| X | impressions, likes, comments, shares, saves, clicks | [S34] |
| Threads | likes, comments, shares, views | [S34] |
| Snapchat | views, reach, shares | [S34] |
| Google Business | none per post; location level only | [S34][S31] |

## Read caps that bite a batch job (read 2026-12-14) [S14603]

- Analytics reads by API key share a cap per workspace on a 30-second
  sliding window, in groups: post analytics (`GET /v1/analytics` and
  its stored routes), account insights (the live platform routes),
  ads listings and ad analytics. Each group allows half the plan's
  per-minute rate in 30 seconds, at least 300. Dashboard requests do
  not count.
- The live account-insights routes also count per account on each
  endpoint: 120 requests an hour; past a cap the answer is `429` with
  `Retry-After`, `details.scope` and `details.window`.
- A user can have at most 50 analytics queries running at once, across
  keys and dashboard sessions; past it a `429` with `Retry-After: 2`
  and `details.scope: concurrent_analytics_queries`. Send the monthly
  reads one client after another, not 30 at once.
- YouTube Analytics quota answers `503` with `Retry-After` (midnight
  Pacific for the daily quota), or the last saved report with
  `meta.cached`; it never answers `429`.

## Choosing

- Monthly report for one client: `GET /v1/analytics` with
  `profileId`, one read, 48 hours after the last post of the month.
- Best hours: `best-time` only from 40 posts on the platform; below
  that use the UAE overlay and say "low confidence". World tables of
  best times are not used.
- Many clients overnight: a loop with limited concurrency and a
  daily `delta` cursor, not one live account route per client.
- A number needed now: the app's live figure, labelled as such, not a
  Zernio read inside the 90-minute sync.
- Not suited: using analytics for a client who connected posting
  only; there is nothing to read until they add the scope.

## What it cannot give

- Metrics for an account connected posting-only [S2].
- Per-post insights for Google Business Profile; Google retired them
  [S31][S34].
- Reddit metrics are frozen at the last sync while Reddit blocks API
  access [S34].
- A like for like with the platform's own app: the app can show
  fields and breakdowns the API does not return. Say so when a
  client's screenshot differs from the report; read the platform
  page for the exact metric [judgment].

## Failure modes

- A reach number taken 10 minutes after posting [S34].
- Parallel loops across clients tripping the analytics caps [S12].
- A 503 on YouTube Analytics read as an outage; it is quota, with
  `Retry-After` [S12].
- Comparing Zernio-made posts only; use `source=all` for a baseline
  [S34].
