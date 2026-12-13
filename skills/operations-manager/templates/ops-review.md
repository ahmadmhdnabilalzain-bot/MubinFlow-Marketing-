# Template: ops-review

Producer: `operations-manager`. Sign-off: `managing-director`. Readers:
`managing-director`, `project-manager`. Built monthly from the
`task-log` and `status-report`; the `agency-scorecard` is also useful
but not required, because the scorecard is built from this review.
Risks, open decisions and dependencies are rows of Open items. In every
table each column has a value in each row; a cell is a dash only where
the template says so. People named in a table are an agent id,
`client` or a named person with their role.

```
# Operations review (`ops-review`)

- Client: <client the review covers, or "agency-wide">
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off
- Built from: `task-log` v<n>, `status-report` v<n> (ids and versions
  only)
- Sign-off: `managing-director`, <YYYY-MM-DD>

## Summary
Five lines, one each: flow, load, quality, cost, risk, each with its
number and direction. Then a sixth line: the one decision needed.

## Log and method
Period start and end (YYYY-MM-DD); working days counted; n (items);
missing log days (a list, or "none"); other material used (time
entries, exports). Log extract as a table: id, type,
created, started, review in, done (each a working-day number or a
date), rework (0 or 1), touch days. Formulas used, and any definition
changed since last period. Workings: one line for each of the nine metrics
under Metrics (lead time, cycle time, throughput, WIP, flow efficiency,
first-pass yield, rework rate, release queue age, agent run success),
each giving the arithmetic from the log, or "Not known:" and how it will
be found; then the Little's Law check (items in the system = throughput
x lead time) with the two sides compared.

## Metrics
Table: metric, value, n, median, 85th percentile, previous period,
change, target, guard (the paired metric that shows gaming, with its
value; see the dashboard section of flow metrics). Rows: lead time
(days), cycle time (days), throughput per week, WIP (average items),
flow efficiency (%), first-pass yield (%), rework rate (%), release
queue age (days), agent run success (%). Each row names its guard.
Median and 85th percentile may be a dash for counts and percentages.
Previous period and change may be a dash only for the first review of
a line; then a line under the table says "First review: baseline set
now".

## Where work waits
Table by span of lead time: span (waiting to start, production, review
and rework), total days, share of lead time (%), median days, mean
days, items in the span at period end. One line naming the constraint
with its evidence.

## Workload and capacity
Table: person or agent, available hours per week, planned hours per
week, load (%), decision, who decides (agent id or named person with
role). Each row above 80 per cent has a decision other than "hold".
Next four weeks, with the overrun ratio used and where it came from.

## Quality and cost
Error table: severity (1 to 4), cause, count. Escape rate (%).
Spend table: category, spend (AED), budget (AED), share of budget (%).
Margin per client (%), or "Not known:" and how it will be found. Date
of the price lists used (YYYY-MM-DD) or "Not applicable:" and why.
Drivers of cost (numbers), levers chosen.

## Promise review
Three lines, none empty. Sold: what the signed `proposal` and `scope`
promised. Measured: what the client now measures and reads. Changed
without a signed order: one row per change made with no `change-order`
(change, owner, then the `change-order` id or the reason there is none),
or "None:" and why.

## Changes reviewed
Table: change, metric before, metric after, verdict (kept | adapted |
undone). Or "Not applicable:" and why.

## Actions
Table, three rows at most: action, owner (agent id), metric, baseline,
target, date (YYYY-MM-DD), rung (1 to 4) on the auto-adjust ladder.
Where an action answers a margin loss, add a memo block: finding with
n; cause; effect in hours and AED; the one change (owner, date); check
row (metric, baseline, read date); what we are not doing. Shape in
[scope and change orders](../playbooks/scope-and-change-orders.md),
"The memo to the Managing Director".

## Open items
| Item | Owner | Due |
Risks (single-admin assets, renewals due in 90 days, open incidents),
decisions needed with your recommendation and the cost of waiting, and
dependencies. Due is a date or a dash.

## Hand-off
| To | What they do next | By |
One row each for `managing-director` and `project-manager`. By is a
date or a dash.
```
