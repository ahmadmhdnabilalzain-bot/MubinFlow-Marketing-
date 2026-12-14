# BigQuery cost and the GA4 export schema

Use before querying the GA4 export, and before any scheduled query.
Query writing is in [SQL and BigQuery](../../frameworks/sql-and-bigquery.md).

Decision rule: never run a query on the export without a dry run and a
maximum bytes billed; select named columns and filter on the table
date, because cost follows bytes read, not rows returned.

## Cost rules
- On-demand billing is per TiB of bytes read; a query reads at least
  10 MiB per table, even for a tiny table [S9600].
- Dry run shows the bytes before you pay; set "maximum bytes billed" so
  a mistake fails and does not bill [S9600].
- `LIMIT` does not cut cost on a table that is not clustered [S9600];
  preview a table with the Preview tab, not `SELECT *` [S9600].
- Custom daily quotas on project or user are the only hard cap under
  on-demand billing [S9600].
- Partition by date and cluster by the columns you filter; partitioned
  tables read only the days named [S9603].
- Price per TiB changes: read the pricing page on the day and quote
  AED only after converting at the day's rate. Paid usage needs the
  owner.

## GA4 export schema
- Tables: `events_YYYYMMDD` daily; `events_intraday_YYYYMMDD` streaming,
  deleted when the day completes [S9601].
- Late events: a daily table can change for up to three days after its
  date; build reports on tables at least three days old [S9601].
- Nested: `event_params` and `items` repeat; read a value with a
  sub-select on `key` and the right type (`string_value`,
  `int_value`, `double_value`) [S9601].
- `user_pseudo_id` is a pseudonymous id, still personal data in
  practice ([report data protection](report-data-protection.md)).
- Limits: standard properties export at most 1 million events a day;
  the sandbox has no intraday and no re-export [S9602].
- Session id: the `ga_session_id` event parameter; a session is
  `user_pseudo_id` plus that id.

## Traps
- `SELECT *` on `events_*` across a year.
- `_TABLE_SUFFIX` filter missing: every day is scanned.
- Counting events in an intraday table as final.
- Comparing the export to the GA4 interface without the known gaps
  ([platform vs analytics](../../frameworks/platform-vs-analytics.md)).

## Choosing
- Export plus SQL: fits custom paths, joins to CRM, long history; does
  not fit a quick check (use the interface).
- Daily-only export: fits monthly reports; streaming fits same-day
  alerts and costs more in storage and care.
- Partitioned copy table: fits repeated reporting; reading the raw
  export each time does not.

## Own run on 2026-12-14
DuckDB 2.0.1 on invented nested rows: a sub-select on `key =
'ga_session_id'` returned the session id for each event, the same
pattern as the GA4 schema. BigQuery itself: not run here (no project).

Sources: [S9600], [S9601], [S9602], [S9603].
