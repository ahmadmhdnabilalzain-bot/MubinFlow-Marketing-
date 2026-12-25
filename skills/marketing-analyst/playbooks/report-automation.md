# Playbook: automate reports

## Trigger
A report is built weekly or monthly by hand; or the owner asks to
auto-send reports.

## Inputs
[reporting APIs](../frameworks/reporting-apis.md), [dashboard
tool](../frameworks/dashboard-tool.md), credentials list,
`measurement-plan`.

## Steps
1. **Select the report** worth automating: stable layout, stable
   definitions, three or more repeats. Done when the manual run was
   accurate twice.
2. **Map each number to its pull** with grain, delay and quota. Done
   when each tile has a source route.
3. **Build the pipeline:** pull, validate, store raw, clean, write
   table, refresh dashboard. Re-pull a trailing window every run.
4. **Add gates.** Run the quick quality tests
   ([data quality](../frameworks/data-quality-checks.md)); on a fail,
   stop and message the Analyst, not the client.
5. **Schedule after the data settles:** Monday morning GST for the
   internal weekly read; 48 hours after a content period ends; monthly
   for the ads report.
6. **Deliver to the Account Manager only.** The scheduled email or file
   goes to the agency's Account Manager address; nothing goes to a
   client address. Done when recipients are checked.
7. **Check the narrative by automated readers.** The Analyst
   recomputes every figure in the narrative from the data, and a
   blind model reader (`packages/reader-panel`) must find each claim
   in the data before the Account Manager forwards it. The client
   releases (release level, LEDGER 4a).
8. **Monitor the pipeline:** heartbeat, row counts, quota use, token
   expiry. Done when a failure alert reaches the Analyst.
9. **Document.** Owner, credentials holder, schedule, rollback.

## Decision points
- **Scheduler.** Looker Studio schedules suit simple PDF digests
  (one schedule per report on the free tier; Pro allows more and
  hourly) [S104]. Use a script or warehouse job for pulls with logic.
- **Narrative.** Auto-generate drafts of explanations from templates
  only when they cite the number and its basis; the Account Manager
  edits.
- **Credential owner.** Use service accounts with minimum scope; log
  who rotates them.

## Quality gate
A dry run produces the previous month's report matching the manual
one within tolerance; the email goes only to the internal address.

## Output
A running schedule and a run log; the reports themselves are the
`performance-report` and `client-report` artifacts.

## Failure modes
- Silent break after a token expires: report shows old data. Show
  "data as of" on the first line.
- An automated email lands with a client because a distribution list
  was reused. Check recipients on every change.
- Sending numbers before conversions settle.

## Effort
One to two days per client for the first pipeline.

## Script limits, read 2026-12-14 [S14122]
The Apps Script quota page gives: a script runs at most 6 minutes per
execution; a custom function 30 seconds; triggers may run in total 90
minutes a day on a consumer account and 6 hours on Workspace; URL fetch
calls 20,000 a day (consumer) and 100,000 (Workspace) [S14122]. The
page says limits can change without notice. Budget: a nightly pull of
four sources for twelve clients at 90 seconds each is 72 minutes of
trigger time, which leaves a consumer account 18 minutes. So an
agency pipeline runs on a Workspace account or a warehouse scheduler,
not a personal account.

## Methods
1. **Dry run against last month** (quality gate), then a month in
   shadow: both manual and automatic runs, differences logged.
2. **Heartbeat row.** Each run writes a row with start, end, rows
   written and quota used; a missing row for a day alerts the analyst.
3. **Token expiry calendar.** Every credential with an expiry gets an
   alert two weeks ahead.
4. **Idempotent writes.** Re-running a day overwrites by key, never
   appends, so a retry cannot double a day.
5. **"Data as of"** stamp on the first line of every output.

## Decision rules
1. Automate only after two accurate manual runs and three repeats.
2. Recipients are the internal address only; checked on every change.
3. A failed gate stops the send; the message goes to the analyst.
4. Service accounts with minimum scope; the rotating owner is named.
5. Schedule after the data settles (step 5); the weekly read is not
   sent to a client.

## Traps
- A script near the 6-minute limit that fails only on busy days:
  split by client.
- Appending on retry and doubling a day.
- A shared distribution list reused for a client.
- Automating a report whose definitions still change monthly.
- Narrative drafts that state a figure with no basis.

## Choosing
- Looker Studio schedule: fits a simple PDF digest; not logic or
  many clients.
- Apps Script on Workspace: fits Sheets-based pulls for a handful of
  clients; does not fit long jobs over the 6-minute limit.
- Warehouse scheduled queries and a runner: fit many clients and joins
  ([pipelines](../library/l7/pipelines-and-scheduling.md)).
- Stay manual: fits a report with unstable layout or under three
  repeats.
Choose by the number of clients, run time and who maintains it.

Sources: [S104], [S14122].
