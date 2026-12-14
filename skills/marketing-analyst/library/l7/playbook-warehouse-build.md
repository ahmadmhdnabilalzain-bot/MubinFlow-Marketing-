# Playbook: GA4 export to a reporting table

Trigger: a client wants a dashboard or analysis on raw GA4 data, or the
interface cannot answer the question.

Inputs: GA4 property admin access, a BigQuery project the client owns,
the questions to answer, the owner's approval for any paid usage.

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
