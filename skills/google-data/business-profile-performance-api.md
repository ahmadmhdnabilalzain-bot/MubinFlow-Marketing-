# Business Profile Performance API

Verified: 2026-12-14 on the reference pages [S37021][S37022]
[S37023][S37024][S37025][S37026]. Mapping advice is the agency's
[judgment]. The product calls its daily series with the owner's
consent and the `business.manage` scope (`packages/connect-gbp`,
`read.ts`); the monthly keyword call was not found there.

Read when a client wants calls, direction requests, website clicks or
search impressions for a listing, or an old report built on the
"insights" fields must be rebuilt.

## What it returns

Base: `https://businessprofileperformance.googleapis.com/v1`.

| Call | Gives |
|---|---|
| `locations/{id}:getDailyMetricsTimeSeries` | one daily metric |
| `locations/{id}:fetchMultiDailyMetricsTimeSeries` | several |
| `locations/{id}/searchkeywords/impressions/monthly` | monthly keywords |

- Only daily data exists; hourly metrics are not supported. The date
  range is `dailyRange` with start and end dates, both inclusive
  [S37022]. The monthly call takes `monthlyRange` months [S37025].
- `{id}` is an unobfuscated listing id. A quota of 0 after enabling
  the API means the project must request Business Profile API access
  [S37021].
- The pages read give no earliest date, no maximum range and no
  reporting delay. Do not quote any; keep your own daily copy and
  mark the last two days provisional [unverified].

## Daily metrics [S37023][S37024]

| Metric | Counts |
|---|---|
| `BUSINESS_IMPRESSIONS_DESKTOP_MAPS` | unique users a day, desktop Maps |
| `BUSINESS_IMPRESSIONS_DESKTOP_SEARCH` | same, desktop Search |
| `BUSINESS_IMPRESSIONS_MOBILE_MAPS` | same, mobile Maps |
| `BUSINESS_IMPRESSIONS_MOBILE_SEARCH` | same, mobile Search |
| `BUSINESS_DIRECTION_REQUESTS` | direction requests |
| `CALL_CLICKS` | call button clicks |
| `WEBSITE_CLICKS` | website clicks |
| `MESSAGING_CLICKS` | message or chat button, from 2026-10-14 |
| `BUSINESS_BOOKINGS` | bookings by Reserve with Google |
| `BUSINESS_FOOD_MENU_CLICKS` | menu clicks, once per user a day |
| `BUSINESS_CONVERSATIONS` | deprecated 2024-07-31, removed 2026-01-31 |
| `BUSINESS_FOOD_ORDERS` | deprecated 2025-10-22, removal 2027-04-22 |

- Impressions count a unique user once a day however often shown, so
  they are not page views and cannot be added to a count of shows.
- Monthly keywords: each keyword has a monthly unique-user count, or
  a threshold meaning the real value is below it [S37025]. A row
  with a threshold is not zero.

## Old insights fields

The v4 `reportInsights` metrics were removed with `Metric`,
`MetricOption` and the aggregated and breakdown options; batch calls
by `locationNames` and `localPosts.reportInsights` went too [S37024].
Nearest replacements [S37026][judgment]:

| Old (v4) | New (v1) |
|---|---|
| `VIEWS_MAPS`, `VIEWS_SEARCH` | the four `BUSINESS_IMPRESSIONS_*` |
| `ACTIONS_WEBSITE` | `WEBSITE_CLICKS` |
| `ACTIONS_PHONE` | `CALL_CLICKS` |
| `ACTIONS_DRIVING_DIRECTIONS` | `BUSINESS_DIRECTION_REQUESTS` |
| `QUERIES_DIRECT`, `_INDIRECT`, `_CHAIN` | none; use monthly keywords |
| `PHOTOS_*`, `LOCAL_POST_*` | none in v1 |

Views were counts of shows; the new impressions are unique users a
day. A year-on-year chart across the change needs a break marker.

## Worked case

A Dubai clinic's old report shows 1,200 `ACTIONS_PHONE` in March. Ask
for `CALL_CLICKS` for 1 to 31 March of this year and last: the two
series are comparable, because both count button presses. Do not
compare `VIEWS_SEARCH` with the new impressions. Done when the report
names the metric, the date range in the listing's days and the
date read.
