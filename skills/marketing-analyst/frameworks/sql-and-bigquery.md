# Framework: SQL and BigQuery methods

## When to use
Spreadsheets break: more than a few hundred thousand rows, GA4 raw
events, a join of three or more sources, or a question the interface
reports cannot answer (path, first touch, cohort at user level).

## Who runs it (read this first)
The agent writes the query, the checks and the reading plan. It cannot
run SQL. The holder of the client's BigQuery access (the client's), or a
connector the Account Manager has set up, runs it and pastes back the result
(CSV or table) with the row count and the bytes billed. The agent then checks
the result against the source of truth before any claim. A BigQuery or GA4
reader in the app is a code gap, listed in the coverage file; until it exists,
never imply a query was run.

## What a senior does, in order
1. **State the grain** of the output in one line ("one row per day per
   campaign, Gulf date"). Done when the line is above the query.
2. **Write for the smallest scan**: filter dates first, name columns,
   no `SELECT *`. Ask the runner for a dry run, which shows bytes
   before cost; partitioned tables skip data outside the filter
   [S219].
3. **Convert time once**, in one place: the export holds microseconds in
   UTC and `event_date` in the property's time zone [S217]; timestamp
   functions default to UTC unless a zone is given [S218]. Use
   `Asia/Dubai` so late evening orders land on the right day.
4. **Join at one grain.** Aggregate each side to the join key first,
   then join. Count rows before and after; a rise means a fan-out.
5. **Deduplicate on a key** (transaction id, lead id) with a window
   function, never `DISTINCT` over all columns.
6. **Reconcile**: totals back to the platform UI and the order system
   within the tolerance in
   [platform vs analytics](platform-vs-analytics.md).
7. **Hand back** the query text, the grain line and the checks, so a
   person can re-run it next month.

## GA4 export facts
- Daily tables `events_YYYYMMDD`; streaming tables
  `events_intraday_YYYYMMDD`, deleted when the daily table completes
  [S217]. Read daily tables for reports and mark the latest day
  provisional.
- Parameters sit in a repeated `event_params` field: unnest it to read
  `ga_session_id`, `page_location` and similar. A session is the pair
  `user_pseudo_id` plus `ga_session_id` `[judgment]`.
- Export totals differ a little from the interface (thresholding,
  modelling, late events). Say so; do not chase an exact match
  [unverified].

## Patterns (write these, adapt names)
The wildcard table filter on `_TABLE_SUFFIX` is [unverified] against the
docs; ask for a dry run first.

Orders per Gulf day, deduplicated on the transaction id:

```sql
WITH p AS (
  SELECT
    DATE(TIMESTAMP_MICROS(event_timestamp), 'Asia/Dubai') AS gst_date,
    ecommerce.transaction_id AS txn,
    ecommerce.purchase_revenue AS aed,
    ROW_NUMBER() OVER (
      PARTITION BY ecommerce.transaction_id
      ORDER BY event_timestamp) AS rn
  FROM `proj.analytics_123.events_*`
  WHERE _TABLE_SUFFIX BETWEEN '20261101' AND '20261130'
    AND event_name = 'purchase'
)
SELECT gst_date, COUNT(*) AS orders, SUM(aed) AS revenue_aed
FROM p WHERE rn = 1
GROUP BY gst_date ORDER BY gst_date
```

Join ad cost to outcomes at day and campaign grain:

```sql
SELECT c.gst_date, c.campaign, c.cost_aed, o.orders,
  SAFE_DIVIDE(c.cost_aed, o.orders) AS cost_per_order
FROM costs c
LEFT JOIN orders_by_campaign o
  ON c.gst_date = o.gst_date AND c.campaign = o.campaign
```

Both sides are pre-aggregated to the same grain, so no fan-out.

## Checks to ask the runner for
- `COUNT(*)` before and after each join.
- Distinct keys against rows on each side.
- Share of rows with `campaign` null or `(not set)`; above 5 per cent
  tagging breaks ([data quality](data-quality-checks.md)).
- Dry-run bytes under the cap the client agreed.

## UAE and Gulf specifics
- Dataset location and personal data: the personal data law and the
  client's consent shape what may be stored; see the compliance pack
  (data-protection.md, cookies-and-tracking.md). Query aggregates, not
  names or phone numbers; hash any key the client must see
  ([personal data](personal-data-reports.md)).
- Currency: convert USD-billed cost at 3.6725 in one lookup table
  ([UAE](../uae.md)); state VAT treatment per column.
- Arabic text: keep UTF-8, compare after trimming and normalising
  letter forms; never join on a free-text name.

## Tools
- **BigQuery console and scheduled queries:** run, save, schedule; the
  senior gets cost control and repeatability. The agent gets it as a
  written query plus the client's access holder or a connector to run it.
- **Looker Studio on a BigQuery view:** the dashboard reads a saved
  view so logic lives in one place
  ([dashboard tool](dashboard-tool.md)).
- **Sheets with a connected extract:** for small joins
  ([spreadsheets](spreadsheet-methods.md)).
- **Not available:** running SQL, live GA4 or Search Console reads.

## Common failures and how to catch them
- Fan-out join doubles revenue. Catch: row count after join exceeds the
  larger side; total no longer matches.
- UTC dates shift evening orders. Catch: Friday revenue looks high on
  Saturday mornings in the interface.
- Intraday table in a monthly total. Catch: the last day is low.
- `DISTINCT` hides a real duplicate. Catch: compare to a keyed
  deduplicate.
- Query scans the whole history. Catch: dry-run bytes.

## Worked example: Rimal Roastery, November
The agent writes the two queries above for November. Checks asked for:
orders per day sum to 1,722 against Shopify's 1,722 (the runner pastes
both). First run returns 1,744: 22 duplicates, one transaction id
fired twice after a refresh; the window function removes them and the
total matches. Cost per order then joins at the day and campaign grain
and reconciles to the platform spend within tolerance.
