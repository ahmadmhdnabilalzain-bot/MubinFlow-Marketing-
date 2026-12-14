# Looker Studio blends

Use when a dashboard needs two sources side by side, such as ad spend
from Google Ads and sessions from GA4. Dashboard design is in
[dashboard tool](../../frameworks/dashboard-tool.md).

Decision rule: blend only on a key that is unique in the right-hand
table, use left outer join with the table you must keep on the left,
and compare the blend's total with the source's total before launch.

## Method
- A blend joins up to five sources, with join operators and a union
  [S9606]. Metrics from the sources become unaggregated numeric
  dimensions in the blend, so re-aggregate with a field formula [S9606].
- Blends live inside one report and are not shared between reports, but
  a copied report copies them [S9606].
- Freshness and credentials follow the sources [S9606].
- Join keys: date plus campaign or channel name from one UTM
  convention (the `measurement` pack UTM file).
- Prefer a joined table in BigQuery for anything used in more than one
  report.

## Check
Sum of spend in the blend equals sum in the source. If it is larger,
the right table has repeated keys and rows multiplied.

## Traps
- Fan-out: joining daily spend to several rows per day inflates spend.
- Inner join drops days that have spend but no sessions.
- Blend field names the same in two sources, then the wrong one used.
- Ratios (CPL) averaged across rows rather than recomputed.

## Choosing
- Blend: fits a quick two-source view and one report; does not fit a
  shared model or more than two joins.
- Joined BigQuery table: fits reuse and testing; needs SQL.
- Spreadsheet join: fits a one-off table; no refresh.

## Own run on 2026-12-14
DuckDB 2.0.1: spend of AED 150 across two keys became AED 250 after a
left join to a table with a repeated key; the check above catches it.
Looker Studio itself: not run here (no account).

Sources: [S9606].
