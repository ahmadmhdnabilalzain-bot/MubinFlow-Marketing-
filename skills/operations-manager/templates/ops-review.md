# Template: ops-review

Producer: `operations-manager`. Sign-off: `managing-director`. Readers:
`managing-director`, `project-manager`. Built monthly from the
`task-log` and `status-report`; the `agency-scorecard` is also useful
but not required, because the scorecard is built from this review.
Risks, open decisions and dependencies are rows of Open items. A table
is written as a table in the artifact.

```
# Operations review (`ops-review`)

- Client: <client the review covers, or "agency-wide">
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off
- Built from: `task-log` v<n>, `status-report` v<n>, ...
- Sign-off: `managing-director`, <YYYY-MM-DD>

## Summary
Five lines at most, one each: flow, load, quality, cost, risk. Each has
its number and direction. End with the one decision needed.

## Log and method
Period (start and end dates, YYYY-MM-DD) and working days counted;
item count (n); missing log days. A log extract as a table: id, type,
created, started, review in, done, rework (0 or 1), touch days.
Formulas used and any change since last period.

## Metrics
Table: metric, value, n, median, 85th percentile, previous period,
change, target. Rows: lead time, cycle time (days), throughput per
week, WIP and oldest age, flow efficiency (%), first-pass yield (%),
rework rate (%), release queue age, agent run success (%).

## Where work waits
Table by stage: queue size, median queue age (days), cycle time (days),
output per week. Name the constraint and the evidence in one line.

## Workload and capacity
Table: person or agent, available hours, planned hours, load (%), this
period and the next four weeks. Each cell above 80 per cent has the
decision made and who decides it.

## Quality and cost
Error counts by severity (1 to 4) and cause; escape rate (%). Spend by
category and client in AED against budget; margin line per client; the
date of the price lists used; drivers and levers chosen.

## Changes reviewed
One row per change-log line due: change, metric before and after,
verdict (kept | adapted | undone).

## Actions
Three at most. Each: action, owner (agent id), metric and baseline,
date (YYYY-MM-DD), rung on the auto-adjust ladder (1 to 4).

## Open items
| Item | Owner | Due |
Risks (single-admin assets, renewals due in 90 days, open incidents),
decisions needed with your recommendation and the cost of waiting, and
dependencies.

## Hand-off
| To | What they do next | By |
One row each for `managing-director` and `project-manager`.
```
