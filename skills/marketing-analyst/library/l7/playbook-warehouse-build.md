# Playbook: GA4 export to a reporting table

Trigger: a client wants a dashboard or analysis on raw GA4 data, or the
interface cannot answer the question.

Inputs: the GA4 property from the Connect button, a BigQuery project the
client owns and their own engineer links, the questions to answer, the owner's
approval for any paid usage.

## Steps
1. Write the questions and the columns they need; no more.
2. Link the export (daily; streaming only if same-day is needed)
   ([BigQuery cost](bigquery-cost-and-schema.md)). Note the start date:
   history is not back-filled.
3. Set a daily quota and maximum bytes billed; dry-run every query.
4. Raw layer: leave the export alone. Clean layer: unnest only the
   parameters needed, typed, deduplicated.
5. Report layer: one partitioned table per dashboard, rebuilt for the
   last three days each run ([pipelines](pipelines-and-scheduling.md)).
6. Check: table dates with `export-checks.mjs gaps`; totals against the
   interface within the known gap.
7. Remove direct identifiers ([data protection](report-data-protection.md)).
8. Write the hand-off: tables, schedule, owner, cost to date, how to
   rerun, what is not covered.

## Quality gate
- No query ran without a dry run and a cap.
- No gap in dates; last three days reloaded.
- Totals reconcile with a stated gap and cause.
- Schedule runs under a service account, not a person.
- Hand-off lists data location and deletion date.

## Failure modes
`SELECT *` over the year; append-only load; counting intraday as final;
personal columns in the report table.

## Choosing
- Fits: custom funnels, CRM joins, long history. Does not fit: a
  question the GA4 interface already answers; use it.
- Near alternative: a connector into a spreadsheet; it lacks raw
  events, so path analysis is not possible.

## Export settings, read 2026-12-14 [S14139]
The Analytics Help page says: a standard property has a daily export
limit of 1 million events; the daily export typically lands mid-afternoon
in the property's time zone but can be delayed to later or the next day;
streaming is best effort and may miss late or failed events, and writes
to an intraday staging table (`events_intraday_YYYYMMDD`) while the full
day lands in `events_YYYYMMDD`; some data such as user attribution can
lag by up to 24 hours, so use the daily export for it [S14139].

## Methods
1. **Volume check before linking.** Estimate daily events from the
   interface; a client near 1 million a day will lose the excess, so the
   plan names which events to cut or whether to upgrade.
2. **Two-table rule.** Reports read `events_*` for days older than
   yesterday and the intraday table only for a labelled "today so far".
3. **Time zone of the property** is written in the hand-off; the
   warehouse is UTC, so Gulf dates are derived with an explicit zone
   ([collect and join](../../playbooks/data-collection.md)).
4. **Re-load window.** Re-run the last three days each run, since late
   events and attribution arrive after the first load.
5. **Cost guard.** Dry run, maximum bytes billed, partition filters
   required on the report tables.

## Decision rules
1. Daily export by default; streaming only when same-day numbers are
   needed and their gaps are accepted in writing.
2. The client's own project owns the data and the bill; the owner
   approves paid use.
3. No personal columns in report tables.
4. A date gap blocks the dashboard until filled or labelled.
5. History starts at the link date; say so on the first page.

## Traps
- Quoting streaming totals as final.
- A property above the export limit whose totals silently fall short.
- A "yesterday" filter built on the UTC date.
- `SELECT *` over a year of events.
- Joining user-level tables to personal CRM data without a basis.

## Choosing
- Daily export: fits reports, CRM joins and audits.
- Streaming: fits a same-day operational view with accepted gaps.
- Connector to a sheet: fits a client with summary needs and no
  analyst; path analysis needs raw events.
Choose by how fresh the answer must be and who will maintain it.

Sources: [S14139].
