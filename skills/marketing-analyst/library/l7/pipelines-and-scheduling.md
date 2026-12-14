# Pipelines and scheduling

Use when a report table must refresh without a person, or when a monthly
pull keeps being rebuilt by hand. Automation of the report itself is in
[report automation](../../playbooks/report-automation.md).

Decision rule: every load must be safe to run twice. Delete-and-insert
one date, or merge on a key; never append blindly.

## Method
- Layers: raw (as received, never edited), clean (typed, deduplicated),
  report (one table per dashboard). Each layer reads only the one
  before.
- Scheduled query: BigQuery runs a query on a timetable, with
  `@run_date` and `@run_time` as parameters, and can run as a service
  account so it survives a person leaving [S9604].
- Incremental model (dbt style): on each run process only new days,
  keyed by `unique_key`, with the `merge` strategy so a late row
  replaces its old copy [S9605]. dbt is free open source; its hosted
  service is paid and needs the owner.
- Late data: reload the last three days each run (GA4 export changes
  for three days) [S9601].
- Backfill: run the same query for each past date, oldest first.
- Alert: write row count and max date to a log table; alert when the
  max date is older than expected or the count falls 30 percent
  against the same weekday `[judgment]`.

## Traps
- Append-only load: a rerun doubles revenue.
- Scheduling in local time: use UTC in the query and Gulf time in the
  report; Gulf has no daylight saving.
- A schedule owned by a personal login stops when the login ends.
- No log: a silent failure shows up as a flat dashboard.

## Choosing
- Spreadsheet refresh (Apps Script): fits under 50,000 rows and one
  owner; does not fit shared, audited data.
- BigQuery scheduled query: fits SQL-only steps on data already in
  BigQuery; does not fit steps that call an API.
- dbt-style models: fit many dependent tables and tests; need setup
  time that a three-table client does not repay.
- Python script on a scheduler: fits API pulls and modelling; needs a
  host and the owner's approval.

## Own run on 2026-12-14
DuckDB 2.0.1: loaded the same invented day twice with delete-then-insert;
the table held 2 rows and a total of 3 events, not 5. A scheduled query
and dbt: not run here (no project or account).

Sources: [S9604], [S9605], [S9601].
