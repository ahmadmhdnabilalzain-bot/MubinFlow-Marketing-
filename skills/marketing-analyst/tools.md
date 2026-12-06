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
  demographics [S2][S4][S12][S1].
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
  schedules once a day [S101][unverified][S104].
- **API.** Community connectors let a program add sources; checks on
  current terms before building [unverified].
- **Pitfalls.** Credentials tied to a leaver; blends on mixed grain.

## Spreadsheets
- **Use.** Prepared tables, reconciliation, pacing. See
  [spreadsheet methods](frameworks/spreadsheet-methods.md).
- **Limits.** 20 million cells per Sheets file [S105]; IMPORTRANGE
  10 MB [unverified]; Apps Script fetch quotas [unverified].
- **API.** Sheets API and Apps Script write tables on a schedule.

## Ad platform reporting
- **Google Ads.** UI reports, scripts, and the API with GAQL; conversion
  lag and by-conversion-time fields matter [unverified][S116][unverified].
- **Meta Ads Manager and Insights API.** Attribution setting per
  column; async jobs; 37-month history [S110][S111].
- **LinkedIn Campaign Manager and adAnalytics.** Demographic reports
  approximate; 2-year retention for demographics [unverified].
- **TikTok Ads Manager.** Check its own API documentation before
  automating [unverified].
- **Pitfalls.** Reading platform ROAS as profit; comparing mixed
  attribution columns; forgetting account time zone.

## Search Console
- **Use.** Query, page, country, device performance; feeds
  `ranking-report` consumers.
- **Limits.** 50,000 rows a day per site per type through the API,
  25,000 rows per request, data 2 to 3 days late [S123][unverified].
- **Pitfall.** Anonymised queries missing from tables [unverified].

## Commerce and CRM
- **Shopify.** Orders, customers, discount codes; reports and ShopifyQL
  [unverified]; API leaky-bucket limits [unverified].
- **Klaviyo.** Email and SMS revenue; rate tiers [unverified]; open rates
  inflated by Apple Mail Privacy Protection [unverified].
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
