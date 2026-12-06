# Template: ops-review

Artifact id `ops-review`. Producer: Operations Manager. Signed off by
the Managing Director. Each line says what a senior fills in.

## 1. Header
- Period, date issued, author, version: dates are inclusive; say
  which logs were used and any missing days.
- Scope: clients, teams and agents covered.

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
- Approval queue age and turnaround (humans) and agent run success.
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

## 8. Risk and hygiene
- Single-admin assets, access review result, renewals due in 90
  days, open incidents, automations with failures.

## 9. Changes reviewed
- For each change-log line due: change, metric before and after,
  verdict (kept, adapted, undone).

## 10. Actions (three at most)
- Action, owner, metric and baseline, date, rung on the
  auto-adjust ladder, approver if rung 3.

## 11. Decisions needed from the Managing Director
- Each with your recommendation and the cost of waiting.

## 12. Appendix
- Change log excerpt; raw log extract or its location; method notes.
