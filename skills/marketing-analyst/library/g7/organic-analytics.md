# Organic search and content analytics

Use to read organic performance from first-party data when the SEO pack
sets strategy. Strategy is in the SEO pack; this file is the reading
method. Keyword and page KPIs are in
[traffic KPIs](../../../measurement/kpi-traffic-conversion.md).

Decision rule: read organic by query group and landing page from Search
Console, join to GA4 conversions on landing page, and judge a change by
a matched pre and post window with the same weekdays.

## Method
- Search Console performance report: clicks, impressions, click-through
  rate (CTR) and average position by query, page, country and device
  [S6218]. Averages hide spread; read position as a distribution per
  page.
- Query groups: brand, product, informational, competitor; split in
  Arabic and English. Brand queries rise with advertising; judge
  non-brand growth for SEO.
- Join: Search Console clicks to GA4 sessions on landing page (not
  one-to-one; consent and filters differ), conversions per landing page.
- Content decay: pages whose clicks fall 20 percent or more year on
  year with stable impressions lost position or snippet; list for
  refresh.
- Change read: matched windows (28 days, same weekdays), seasonal
  baseline, and a control page group when possible
  ([causal methods](causal-methods.md)); do not credit one update when
  three shipped.
- Anomalies: use the [seasonal residual method](anomaly-detection.md).

## Traps
- CTR by position without separating brand queries.
- Anonymised queries and row limits in the interface mean totals differ
  from the table sum; use the API or bulk export for full rows [S6218].
- Search Console data is dated by a Pacific day; align days before
  joining to Gulf-time analytics.
- Reading a position of 1.0 average as "first": it mixes many queries.

## Choosing
- Search Console plus GA4: free; fits every site.
- BigQuery export of Search Console: fits large sites; storage cost
  needs the owner.
- Rank-tracking tools: paid, need the owner; fit position by keyword
  and competitors.
- Log files: fit crawl questions on large sites.

Not run here: no client Search Console access; method from the help
page read 2026-12-13.

Sources: [S6218].
