# DuckDB for local analysis

Use when a client sends large CSV or Parquet exports and BigQuery would
cost money or move data you should keep local.

Decision rule: query files in place with DuckDB when the data is under
about 10 GB and one person needs it; load to BigQuery when several
people or a schedule need it.

## Method
- Rule: DuckDB is an in-process SQL engine; it reads CSV, Parquet and
  JSON files directly and needs no server [S9615].
- Starting point: `duckdb.sql("select ... from 'orders.csv'")` or the
  Python `connect()`; write the result with `copy ... to 'x.parquet'`.
- Types: set `dtype` or `types` for ids and phone numbers so a leading
  zero is kept.
- SQLite: fits a small file a tool must read; DuckDB fits analysis over
  many rows.
- Keep personal columns out: select only what the report needs
  ([report data protection](report-data-protection.md)).
- Delete extracts after use.

## Traps
- Opening a client file on a personal laptop without the client's rule
  for where data may sit.
- Reading ids as numbers.
- Treating a local result as the dashboard's source of truth.

## Choosing
- DuckDB: fits one analyst, files, no cost; does not fit shared live
  dashboards.
- BigQuery: fits shared and scheduled data; costs per bytes read.
- Pandas: fits row-wise cleaning in code; slower than DuckDB for large
  group-bys.
- Spreadsheet: fits small and editable data only.

## Own run on 2026-12-14
DuckDB 2.0.1 ran SQL over invented in-memory tables, including a nested
list unnest and a join; results matched hand counts. Reading a CSV file
from disk: not run here. DuckDB's import page says CSV, Parquet and
JSON files load by file name (read 2026-12-24) [S9615].

Sources: [S9615].
