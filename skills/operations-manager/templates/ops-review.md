# Operations review (`ops-review`)

- Client: <agency-wide, or the client the review covers>
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off
- Built from: `task-log` v<n>, `status-report` v<n>, `change-order`,
  `agency-scorecard`
- Sign-off: `managing-director`, <date>

Producer: Operations Manager. Each line below says what a senior
fills in.

## 1. Period and scope
- Period: dates are inclusive; say which logs were used and any
  missing days. Scope: clients, teams and agents covered.

## 2. Summary (five lines at most)
- One line each: flow, load, quality, cost, risk. Each with its
  number and direction. End with the one decision needed.

## 3. Metrics table
For each metric: value, n, median, 85th percentile, previous period,
change, target if any.
- Lead time, cycle time (by work type).
- Throughput per week.
- WIP and oldest item age.
- Flow efficiency (touch time over lead time).
- First-pass yield and rework rate, by cause.
- Release queue age and turnaround (humans) and agent run success.
- Definitions block: formulas and any change since last period.

## 4. Where work waits
- Stage table: queue size, median queue age, cycle time, weekly
  output. Name the constraint and the evidence.

## 5. Workload and capacity
- Load per person and agent, this period and the next four weeks,
  against the 80 per cent line. Red cells with the decision made.

## 6. Quality
- Error log counts by severity and cause; escape rate; top two
  causes and their actions.

## 7. Cost
- Spend by category and by client against budget; margin line per
  client; drivers; levers chosen; date of the price lists used.

## 8. Changes reviewed
- For each change-log line due: change, metric before and after,
  verdict (kept, adapted, undone).

## 9. Actions (three at most)
- Action, owner, metric and baseline, date, rung on the
  auto-adjust ladder, approver if rung 3.

## Open items
| Item | Owner | Due |
- Risks (single-admin assets, renewals due in 90 days, open incidents,
  failing automations), decisions needed from the Managing Director with
  your recommendation and the cost of waiting, and the appendix: change
  log excerpt, raw log extract or its location, method notes.

## Hand-off
| To | What they do next | By |
- `managing-director`: signs off, decides the items above.
- `project-manager`: acts on the load and queue findings.
