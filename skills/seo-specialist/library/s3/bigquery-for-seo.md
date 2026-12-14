# BigQuery for SEO: Search Console bulk export and queries

Use when a client wants daily Search Console data kept beyond 16
months, query-level analysis over millions of rows, or joins with
sales and analytics tables. Setting it up spends the client's money and
needs the owner.

Verified: 2026-12-14.

Decision rule: switch the export on early (data starts the day it is
enabled and never backfills), set a partition expiry, and aggregate in
every query because rows repeat keys; use it only when the question
cannot be answered from the API pull.

Map: what it is from "What it gives"; set-up from "Set-up"; queries
from "Queries"; cost from "Cost control"; use from "Choosing".

## What it gives

- A daily export into the client's own Cloud project: a table by
  property (`searchdata_site_impression`) and a table by URL
  (`searchdata_url_impression`), plus `ExportLog`. [S10206]
- Fields include date (Pacific time), query, country (three-letter
  code), device, search type, impressions, clicks and a position
  sum. Rare queries are flagged `is_anonymized_query` with a null query.
  [S10206]
- Rows are not pre-aggregated and repeat keys, so almost every query
  sums them. [S10206]
- Failed exports retry for about a week and then stop; the log shows
  what was saved. [S10206]

## Set-up

1. A Cloud project with billing and the BigQuery APIs on; the free
   usage level exists, and use above it is charged. [S10205] Billing
   is the client's: it needs the owner.
2. A dataset whose ID starts with `searchconsole`; choose its location
   with care, since it cannot easily change once exports begin. [S10205]
3. Give the Search Console export service account the two roles the
   help page lists, then start the export in the property's settings.
   [S10205]
4. Set the partition expiry (for example 24 months) so storage does
   not grow forever; do not expire the whole table. [S10205]
5. Record the start date; earlier history lives only in the API pull.

## Queries

Starting points; names are as in the reference. [S10206]

- Daily clicks and impressions by property, non-brand:

```sql
SELECT data_date, SUM(clicks) AS clicks, SUM(impressions) AS imp
FROM `proj.searchconsole.searchdata_site_impression`
WHERE NOT is_anonymized_query AND NOT REGEXP_CONTAINS(query, r'brand')
GROUP BY data_date ORDER BY data_date;
```

- Average position, weighted: `SUM(sum_position)/SUM(impressions)+1`.
- Share hidden by anonymising: `SUM(IF(is_anonymized_query,
  impressions, 0)) / SUM(impressions)`; report it beside any query
  table.
- Pages that lost clicks: compare two date windows by URL with a
  `FULL OUTER JOIN`, then sort by the change.
- Add the partition filter `WHERE data_date BETWEEN ...` to every
  query; it limits the bytes read.

When to depart: for a one-off question over 3 months, the API pull in
[Python](python-for-seo.md) costs nothing in storage; use the export
when the history, the volume or the join justifies it.

### Own run on 2026-12-14

BigQuery was not run: it needs a billed Cloud project, so it needs the
owner. The query shape was run in SQLite 3.53 on an invented table with
the same column names (the URL table, 91 days): the "how" question
query returned 9,227 impressions, 378 clicks and a weighted average
position of 6.4, matching the pandas result. SQLite lacks
`REGEXP_CONTAINS`; BigQuery's syntax above was read from the schema
page only and is untested here, so run it on a small date range first.

## Cost control

- Tables are kept forever unless an expiry is set; storage and queries
  beyond the free level are charged. [S10205]
- Select the columns you need; filter on `data_date`; test on a week
  first; use the dry-run byte estimate the console shows before a large
  query. [judgment]
- Save monthly summaries into a small table, and point dashboards at
  it, not at the raw tables.

## Traps

- Trap: forgetting that history starts on the day of the switch; a
  client asks for last year's data and there is none.
- Trap: summing `sum_position` or averaging position. Use the formula.
- Trap: mixing the site table and the URL table: they differ in
  anonymising, and totals do not match. [S10206]
- Trap: Pacific time dates against Gulf-time analytics. [S10206]

## Choosing

- A small shop with a thin site: do not start it; export monthly by
  hand and keep the files.
- A marketplace or a large publisher: start now; history is the asset.
- A client who needs a join with orders: the export plus the sales
  table in one project.
- A one-off audit of a site you do not own: not available; use what the
  client exports.
