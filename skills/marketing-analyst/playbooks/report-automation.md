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
5. **Schedule after the data settles:** Monday morning GST for weekly
   data; month day 3 to 5 for monthly (lagged outcomes).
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
