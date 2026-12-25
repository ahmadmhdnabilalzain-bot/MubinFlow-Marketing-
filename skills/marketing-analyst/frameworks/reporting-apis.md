# Framework: platform reporting APIs

Verified: 2026-12-06. Limits change; each tool pull should log the
response headers or errors that show a limit was reached.

## When to use
Designing automated pulls, choosing export or API, or explaining why a
number is late or truncated. Operating detail per tool is in
[tools](../tools.md).

## Freshness and limits by source
- **Google Analytics 4 Data API.** Standard property quota: 200,000
  tokens a day, 40,000 an hour, 14,000 an hour per Cloud project per
  property, 10 concurrent requests, 10 server errors an hour per
  project [S31416]; a core request returns up to 250,000 rows
  [S17][S18]. Full table in measurement's GA4 BigQuery and API file.
  Request `returnPropertyQuota` to see the cost of a query [S17].
  Realtime covers the last 30 minutes only [S19].
- **Google Ads API.** Reports use GAQL [S113]. Clicks, impressions and
  cost target a one-hour delay; other attribution models take longer;
  impression share arrives daily [S115]. Conversions sit on the click
  date unless you use the `by_conversion_date` metrics [S116][S117].
  Daily quotas depend on the access level (Explorer 2,880 production
  operations a day, Basic 15,000, Standard unlimited) [S114]; the
  page states that developer tokens were sunset on 9 September 2026
  and that access is now managed per Cloud project [S114]. Check the
  page again before building.
- **Meta Insights API.** Data refreshes about every 15 minutes and may
  keep changing for a couple of days, with no change after 28 days
   [S111]. Totals are kept for 37 months; unique-count fields and hourly
  breakdowns for 13 months; frequency for 6 [S110]. Heavy queries run as
  asynchronous jobs that can take up to an hour [S111]. Watch the
  `x-fb-ads-insights-throttle` header: 100 means the limit is hit
   [S111]. Attribution windows available: 1-day click, 7-day click,
  28-day click, 1-day view and 1-day engaged view [S110].
- **LinkedIn adAnalytics.** Performance data 10 years, demographics 2
  years; daily granularity for 6 months; responses up to 15,000
  elements with no pagination; demographic metrics lag 24 to 48 hours
  and are approximate; 45 million metric values per five minutes
  [S122].
- **Search Console API.** Up to 50,000 rows a day per site per search
  type, 25,000 rows per request at most, data 2 to 3 days late
  [S123]. Anonymised queries are left out of query rows, and the
  console export stops at 1,000 rows [S124]. Keep your own
  daily copy; a 16-month window is widely reported but not confirmed
  on an opened page [unverified].
- **Google Business Profile Performance API.** Full metric table,
  deprecation dates and the v4 to v1 mapping:
  [google-data](../../google-data/business-profile-performance-api.md).
  Daily series by
  `fetchMultiDailyMetricsTimeSeries` over a start and end date;
  impressions (desktop and mobile, Search and Maps) count once per
  user per day; call, website, messaging and direction clicks and
  bookings are separate metrics; `BUSINESS_CONVERSATIONS` and
  `BUSINESS_FOOD_ORDERS` are deprecated [S31424][S31425]. Monthly
  search keyword impressions come from a separate monthly method
  [S31424]. The pages read give no limit on how far back a range may
  go [unverified]; keep your own daily copy.
- **Google Data Manager API.** Per project: 100,000 ingestion
  requests a day and 300 a minute; 50,000 a day for the other
  services; up to 2,000 events per request. Daily quota resets at
  midnight Pacific [S31409].
- **Instagram insights.** Some metrics need over 100 followers, and
  unavailable data returns an empty set, not zero [S128]. Treat empty
  as missing.
- **TikTok.** Reporting delay about 11 hours and a three-day window for
  incremental syncs are reported by an integration vendor only
  [unverified]. Re-read TikTok's own documentation before automating.
- **Shopify.** Admin GraphQL has cost-based leaky-bucket limits; back
  off about a second when throttled [S129]. ShopifyQL queries run via
  the Admin API [S130].
- **the client's mail tool.** Rate tiers from 1 per second and 15 per minute
  (XS) to
  350 per second and 3,500 per minute (XL) [S131].
- **Google Sheets.** 20 million cells per spreadsheet since September
  2026 [S105]. IMPORTRANGE allows 10 MB per request [S108]. Apps Script
  allows 20,000 URL fetches a day for consumer and 100,000 for
  Workspace accounts [S109].

## Local and messaging sources

- **Google Business Profile.** The Business Profile Performance API
  returns daily metrics for a location over a date range through
  `fetchMultiDailyMetricsTimeSeries`, with several metrics per request
  and the `business.manage` scope [S210]. Useful daily metrics are call
  clicks, website clicks and direction requests; several clicks by one
  unique user in a day count once [S210]. They are intent signals, not
  bookings: join them to the call log or dispatcher log. The older v4
  insights method is on a deprecation path [S210]; check the live
  reference for dates before building. Essential for Sahaab and Daleel,
  whose Maps profiles carry much of their volume.
- **TikTok Ads.** Reporting is an integrated report endpoint with data
  levels (advertiser, campaign, ad group, ad) and report types; which
  dimensions work depends on the level, and video metrics are lifetime
  only [unverified]. Third-party connector notes put the synchronous
  window at 365 days [unverified]. TikTok's own page did not open, so
  confirm limits there before automating.
- **Snapchat Ads.** The stats endpoint accepts `granularity`,
  `breakdown` and an attribution window for swipe-ups (1, 7 or 28
  days) and for views [S211]. Ad-squad and campaign breakdowns work only
  on specific endpoints [S211]. Match the window to the one shown in Ads
  Manager, or the figures will not reconcile [S211].
- **Click-to-WhatsApp promotions.** Meta's Ads Manager reports conversations
  started and cost per conversation; a conversation is not an outcome
  [unverified]. The conversation opens in WhatsApp, so analytics sees
  nothing. Carry a source code in the prefilled message, log the
  outcome in the CRM, and send it back as a conversion event only with
  the client's consent basis. Report cost per conversation, conversation
  to booking rate from the log, and cost per booking.

## Design rules
1. **Pull late, settle later.** Schedule the main pull after the
   platform's delay and re-pull a trailing window (14 days for Google
   Ads and Meta, 3 days for Search Console) every run, overwriting by
   key. Done when yesterday's number can change without breaking the
   history `[judgment]`.
2. **Store raw and clean separately** with pull time per row.
3. **Page and back off.** Handle truncation, 429 responses and empty
   sets; log them. A silent partial pull is worse than a failed one.
4. **One owner per credential,** named in the plan; rotate on staff
   change. Never put tokens in sheets or reports.
5. **Quota budget.** Count requests per client per day before adding
   clients; GA4 tokens are per property, Meta limits per app and
   account.
6. **Do not rely on the UI export** for recurring work; it truncates.

## Worked mini-example
Daleel weekly pull: GA4 core report with 4 dimensions, 30 days, about
1,800 rows: one request. Google Ads GAQL by campaign by day, 14-day
trailing window, run Monday 08:00 GST. Meta async job for the last 28
days at the same hour. Search Console runs Tuesday so the 3-day delay
is covered. All four write to one sheet keyed on date plus campaign.

## Failure modes
- Pulling "yesterday" only and never refreshing it: conversion lag
  makes history permanently low.
- Mixing conversion-date and click-date metrics in one table.
- A job that succeeds with zero rows after a permission change.

## GA4 Data API quota, re-read 2026-12-14 [S14105]
The quota page, read today, adds what the first reading left out:
- Four quota categories, each charged on its own: Core (`runReport`,
  `batchRunReports`, `runPivotReport`, `getMetadata` and others),
  Realtime, Funnel and Chat. A request charges only one [S14105].
- Standard property: 200,000 tokens a day and 40,000 an hour per
  property, and **14,000 tokens per project per property per hour**;
  10 concurrent requests; 10 server errors (500, 503, 504) per project
  per property per hour [S14105]. The per-project hourly cap is the
  one a shared agency project hits first when it serves many clients.
- Daily quotas refresh at midnight Pacific time, hourly quotas within
  an hour. A 504 can hold a concurrency slot for a short time after
  the timeout [S14105]. Add `returnPropertyQuota: true` to see the
  balance.
- Token cost grows with rows, columns, filter complexity and date
  range [S14105]. So a 30-day, 4-dimension pull is cheap; a 16-month
  pull with a long regex filter is not.

## Decision rules
1. **Split by project.** One agency Cloud project per client group
   keeps the 14,000 hourly project cap from being shared across all
   clients; record the project in the plan.
2. **Chunk by date, not by dimension count.** If a pull nears the cap,
   cut the date range first; extra dimensions raise rows more.
3. **Back off on 429 and on 5xx.** Wait for running requests, then
   retry with growing delay; repeated 5xx errors burn the 10 an hour
   error quota, so stop after three.
4. **Log the quota balance** at the end of each run, so a trend of
   rising cost shows before a failure.
5. **Prefer the BigQuery export** for a long history pull or
   a join to the CRM; the API is for the summary tables.

## Traps
- A scheduled job at the top of the hour for every client: the hourly
  cap resets within the hour, not at a fixed minute; stagger runs.
- Treating "no rows" after a property permission change as a quiet
  day; check the response metadata.
- Using Realtime for yesterday's numbers; it covers the last 30
  minutes [S19].
- Copying quota numbers from a third-party blog; the page changes
  (it now lists a Chat category).

## Choosing
- Data API: fits summary tables for dashboards and weekly reports;
  does not fit row-level history, where the export is the choice.
- BigQuery export: fits joins, long history and audits; needs a billing
  project and someone to read SQL ([SQL and BigQuery](
  sql-and-bigquery.md)).
- Sheets connector: fits a client who lives in a sheet and has under a
  few thousand rows a day; does not fit many clients or a long date
  range, where it hits the cell and fetch limits above.
- Looker Studio native connector: fits a client dashboard with a small
  number of charts; heavy blends are slow `[judgment]` ([Looker blends](
  ../library/l7/looker-blends.md)).
Choose by row volume, number of clients and who maintains it.

Sources: [S17], [S18], [S19], [S113] to [S117], [S14105].
