# Questions L7 part 1: marketing-analyst unit L7

Answer from the pack alone. Sources are dated 2026-12-13 and 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q1
What cuts BigQuery cost on the GA4 export: LIMIT or filtering on the table date?

Expected: Filtering on the table date and naming columns; LIMIT does not cut
  cost on an unclustered table because bytes read decide the bill.

File: library/l7/bigquery-cost-and-schema.md Cost rules

### Q2
What is the minimum BigQuery bills per table per query?

Expected: 10 MiB, even for a tiny table.

File: library/l7/bigquery-cost-and-schema.md Cost rules

### Q3 (expert)
Two safeguards before any query on the export?

Expected: A dry run to see bytes, and maximum bytes billed so a mistake fails
  instead of billing.

File: library/l7/bigquery-cost-and-schema.md

### Q4
Why must a report not use tables from the last three days as final?

Expected: GA4 updates daily tables for up to three days after the date;
  intraday tables are not final.

File: library/l7/bigquery-cost-and-schema.md GA4 export schema

### Q5 (expert)
The export shows 1 million events a day for a busy shop. What is the risk and
  what do you tell the client?

Expected: Standard properties have a daily export limit of 1 million events;
  beyond it data is not exported, and it cannot be re-exported. Tell the
  client, check the volume, and flag any gap in the report.

File: library/l7/bigquery-cost-and-schema.md Limits

### Q6
What does events_intraday hold and what happens to it?

Expected: Streaming events for today, populated continuously and deleted when
  the daily table completes.

File: library/l7/bigquery-cost-and-schema.md

### Q7 (expert)
A query reads ga_session_id. Where is it and how do you read it without double
  counting?

Expected: In event_params, a repeated record; read it with a sub-select on key
  and the int_value type, and count a session as user_pseudo_id plus that id.

File: library/l7/bigquery-cost-and-schema.md

### Q8 (expert)
What is the rule for a safe scheduled load?

Expected: It must be safe to run twice: delete and insert the date or merge on
  a key, never append blindly.

File: library/l7/pipelines-and-scheduling.md Decision rule

### Q9 (expert)
The monthly pull doubled revenue after a rerun. Cause and fix?

Expected: An append-only load. Switch to delete-and-insert by date or a merge
  on a unique key, then rebuild the affected days.

File: library/l7/pipelines-and-scheduling.md Traps

### Q10
Why run a scheduled query as a service account?

Expected: It survives a person leaving; a personal login stops when the login
  ends.

File: library/l7/pipelines-and-scheduling.md

### Q11
How many days should each run reload for the GA4 export, and why?

Expected: The last three, because the daily table can change for three days.

File: library/l7/pipelines-and-scheduling.md Late data

### Q12 (expert)
How do you alert on a silent pipeline failure?

Expected: Write row count and max date to a log table; alert when max date is
  stale or the count falls about 30 percent against the same weekday
  (judgment).

File: library/l7/pipelines-and-scheduling.md Alert

### Q13
When is DuckDB the right tool?

Expected: One analyst, large CSV or Parquet files under about 10 GB, no server
  or cost; not for shared live dashboards.

File: library/l7/duckdb-local-analysis.md

### Q14 (expert)
A client file has phone numbers with leading zeros. What goes wrong and what
  do you do?

Expected: Reading them as numbers drops the zero; set types so ids stay text,
  and drop personal columns not needed.

File: library/l7/duckdb-local-analysis.md Method, Traps

### Q15
What history does an MMM need?

Expected: At least two years of weekly data; with monthly data 4 to 5 years.

File: library/l7/mmm-run-guide.md Data

### Q16
What ratio of variables to observations does Robyn advise?

Expected: One independent variable for every 10 observations.

File: library/l7/mmm-run-guide.md Data

### Q17 (expert)
Robyn returns its lowest-error model with a negative TV effect. What do you do?

Expected: Do not choose it on error alone; choose from the Pareto set by sign,
  decomposition and calibration with a test, or report the model as not
  usable.

File: library/l7/mmm-run-guide.md Traps

### Q18 (expert)
Robyn Hill bounds and Weibull scale bounds as advised?

Expected: Hill alpha 0.5 to 3, gamma 0.3 to 1; Weibull scale 0 to 0.1, shape
  0.0001 to 10.

File: library/l7/mmm-run-guide.md Robyn

### Q19
What does Meridian add that a plain regression does not?

Expected: Bayesian priors from tests (GeoX), reach and frequency inputs and
  query volume as an organic-demand control.

File: library/l7/mmm-run-guide.md Meridian

### Q20 (expert)
Was Robyn or Meridian run for this unit, and what does the pack say?

Expected: No; R was missing and Meridian was not installed, and the files say
  not run.

File: library/l7/mmm-run-guide.md Not run here

### Q21
How do you verify Clarity is installed?

Expected: The live users view shows data, or POST requests to
  www.clarity.ms/collect appear in the network tab.

File: library/l7/clarity-setup.md Setup
