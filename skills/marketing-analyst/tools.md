# Tools the Marketing Analyst operates

Verified: 2026-12-06. Limits are the vendors' and change; re-check
before committing to a client.

## Google Analytics 4
- **Use.** Site and app behaviour, key events, acquisition, funnels,
  audiences. Detail in [data model](frameworks/analytics-data-model.md).
- **Reports that matter.** Traffic acquisition (session scope), user
  acquisition, events, key events, explorations (funnel, path, cohort),
  DebugView, data quality indicator.
- **Limits.** 40-character event names, 25 parameters, 30 key events;
  explorations sample above 10 million events; data thresholds on
  demographics [S1][S3][S12][S11].
- **API.** Data API reads reports (200,000 tokens a day standard),
  Measurement Protocol writes server-side events, the Admin API
  changes configuration, BigQuery export gives raw events [S17][S22][S16].
- **Pitfalls.** Reading explorations as totals; forgetting 14-month
  retention; changing attribution settings without annotation.

## Tag manager and debug tools
- **Use.** Deploy events and parameters without code changes; preview
  mode and DebugView to test [S23].
- **Pitfalls.** Tags firing twice; consent state not set before tags
  fire; container changes with no version note.

## Looker Studio
- **Use.** Dashboards and scheduled PDF digests. Detail in
  [dashboard tool](frameworks/dashboard-tool.md).
- **Limits.** Five sources per blend; extracts of 100 MB; free
  schedules once a day [S101][S103][S104].
- **API.** Community connectors let a program add sources; checks on
  current terms before building [unverified].
- **Pitfalls.** Credentials tied to a leaver; blends on mixed grain.

## Spreadsheets
- **Use.** Prepared tables, reconciliation, pacing. See
  [spreadsheet methods](frameworks/spreadsheet-methods.md).
- **Limits.** 20 million cells per Sheets file [S105]; IMPORTRANGE
  10 MB [S108]; Apps Script fetch quotas [S109].
- **API.** Sheets API and Apps Script write tables on a schedule.

## Ad platform reporting
- **Google Ads.** UI reports, scripts, and the API with GAQL; conversion
  lag and by-conversion-time fields matter [S113][S116][unverified].
- **Meta Ads Manager and Insights API.** Attribution setting per
  column; async jobs; 37-month history [S110][S111].
- **LinkedIn Campaign Manager and adAnalytics.** Demographic reports
  approximate; 2-year retention for demographics [S122].
- **TikTok Ads Manager.** Check its own API documentation before
  automating [unverified].
- **Pitfalls.** Reading platform ROAS as profit; comparing mixed
  attribution columns; forgetting account time zone.

## Search Console
- **Use.** Query, page, country, device performance; feeds
  `ranking-report` consumers.
- **Limits.** 50,000 rows a day per site per type through the API,
  25,000 rows per request, data 2 to 3 days late [S123][S125].
- **Pitfall.** Anonymised queries missing from tables [S124].

## Commerce and CRM
- **Shopify.** Orders, customers, discount codes; reports and ShopifyQL
  [S130]; API leaky-bucket limits [S129].
- **Klaviyo.** Email and SMS revenue; rate tiers [S131]; open rates
  inflated by Apple Mail Privacy Protection [S132].
- **CRM or lead sheet.** Source, stage, value and turnover band fields;
  the anchor for lead clients.
- **Call tracking.** Number per source; log duration and outcome.

## Warehouse (where one exists)
- BigQuery with GA4 export suits clients with over 100,000 events a
  day or the need for user-level joins `[judgment]`. Standard property
  daily export is capped at 1 million events [S16]. Keep a view per
  dashboard so logic lives in one place. Costs: storage, queries and
  streaming per GB [S16].

## Chart and design
- Use the [chart choice](frameworks/chart-choice.md) rules in every
  tool; keep palette and number formats in one style note per client.

## social_report (the agency's own tool)

- Use: the week's social figures for named platforms, worked out by
  code from the daily readings and set against the client's own
  earlier weeks. Call it before writing any weekly or monthly social
  number into a report, and again to check the finished draft.
- Inputs: `client` (the task's client only), `week` (ISO, such as
  `2026-W49`), `platforms` (one or more), and optionally `claims`: each
  figure your report states, as platform, figure, measure (`total`,
  `perDay`, `daysRead`, `base`, `changePct`) and value.
- Reading the answer: each figure is `given` with its total, days read,
  rate, base weeks and change, or `not-given` with the platform's
  reason. `enough: false` or listed missing days means too few days
  were read: say so and do not state a change. With claims, a refusal
  names each figure that differs: correct the report to the computed
  figure; never nudge a claim until it passes.
- Tell the client: the figure, the days it rests on, and that the
  comparison is with their own earlier weeks, not an industry average.
  A figure marked not given is written as "not given by the platform".
- Does not: judge why a figure moved, fill a gap, estimate a missing
  day, or cover paid spend. A passed check means the figures match the
  readings, not that the report's reasoning is sound.
- Pitfall: reading a week of four or five days as a full week, or a
  base of two weeks as a trend.


## Rivals' public figures: official routes before any scraper

- Read a rival's figures with `public_read`; the route is the
  platform's own where the client has linked it (Instagram business
  discovery [S224], YouTube Data API [S226]) and the data provider only
  where no official route gives the figure (for example TikTok). A
  figure in a table names its source: `instagram-business-discovery`,
  `youtube-data` or `provider`. Never mix sources in one measure.
- Rivals' running ads: `platform_read` question `rival-ads`. Meta's API
  returns ads that did not reach the EU only when political or about
  social issues, so a UAE rival's ordinary ads are "not given" and
  absent from any share or count. [S223] Say that in the finding.
- Limits: calls count over a rolling hour [S225]; YouTube spends units
  against a daily allowance [S226]. A refusal for a limit is a gap in
  the table, not a zero.
