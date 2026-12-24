# Operations review (`ops-review`)

> Study only: the agency has no staff (4qp). Read the people and hours below
> as a human team's example, never as ours: our capacity is agent runs, model
> limits and spend.

- Client: Rimal Roastery (fixture client 3, fictional), content line
- Version: v1, 2026-11-30
- Author: `operations-manager`
- Status: signed off
- Built from: `task-log` v1, `status-report` v1
- Sign-off: `managing-director`, 2026-12-01

## Summary

- Flow: lead time median 8.5 days; 43 per cent of it is waiting to
  start; flow efficiency 30 per cent.
- Load: the designer is planned at 90 per cent for December.
- Quality: first-pass yield 60 per cent; three of the four rework
  items failed on brand voice.
- Cost: AED 214 model spend over 38 agent runs, 71 per cent of budget.
- Risk: the founder is the only brand voice approver; one Meta asset
  has a single admin.
- Decision needed: a work-in-progress cap of 3 and a second brand voice
  reviewer, both for Samira Haddad, agency director.

## Log and method

Period 2026-11-02 to 2026-11-27; 20 working days numbered 1 to 20;
n = 10 items, all finished in the period; missing log days: none.
Other material used: time entries for the period (touch days).
`c` created, `s` started, `r` entered review, `d` done (working-day
numbers), `rw` returned for rework (1 yes), `t` hands-on days from time
entries. This table is the derived view: the `task-log` holds one row
per state change, and each column is the day of one change.

| id | type | c | s | r | d | rw | t |
|---|---|---|---|---|---|---|---|
| T1 | caption | 1 | 2 | 4 | 5 | 0 | 2 |
| T2 | article | 1 | 3 | 6 | 10 | 1 | 3 |
| T3 | caption | 2 | 5 | 7 | 8 | 0 | 2 |
| T4 | product page | 3 | 6 | 9 | 12 | 1 | 3 |
| T5 | caption | 4 | 8 | 10 | 11 | 0 | 2 |
| T6 | article | 5 | 9 | 12 | 15 | 1 | 3 |
| T7 | caption | 6 | 10 | 13 | 14 | 0 | 2 |
| T8 | caption | 8 | 12 | 14 | 17 | 0 | 2 |
| T9 | product page | 9 | 13 | 16 | 19 | 1 | 3 |
| T10 | caption | 10 | 15 | 17 | 18 | 0 | 2 |

Formulas as in the flow-metrics framework; no definition changed since
the last review (this is the first for this line). Small sample
(n = 10): percentages are indicative; a change under 10 points is noise
until 20 items exist [judgment].

Workings, one line per metric:
- Lead time `d - c`: 4, 9, 6, 9, 7, 10, 8, 9, 10, 8; mean 8.0, median
  8.5, 85th percentile 10 (the ninth ranked value).
- Cycle time `d - s`: 3, 7, 3, 6, 3, 6, 4, 5, 6, 3; mean 4.6, median
  4.5; ranked 3, 3, 3, 3, 4, 5, 6, 6, 6, 7, so the ninth value, 6, is
  the 85th percentile.
- Throughput by week of finishing: 1, 2, 4, 3; 10 items in 4 weeks.
- WIP: started-but-unfinished item-days 46 over 20 days = 2.3.
- Flow efficiency: touch days 24 over lead days 80 = 30 per cent [S4].
- First-pass yield: 6 of 10 passed review without rework = 60 per cent
  [S41]; reworked items T2, T4, T6, T9.
- Rework rate: 4 of 10 = 40 per cent (1 less the first-pass yield).
- Release queue age `d - r`: 1, 4, 1, 3, 1, 3, 1, 3, 3, 1; mean 2.1,
  median 2.0, 85th percentile 3 (the ninth ranked value).
- Agent run success: Not known; the run log has no pass flag.
- Little's Law check [S38]: items in the system = 80 lead days over 20
  days = 4.0; throughput 0.5 a day x mean lead time 8 days = 4.0. The
  two sides agree; WIP 2.3 equals 0.5 x cycle time 4.6 [S1].

## Metrics

| Metric | Value | n | Median | p85 | Previous | Change | Target |
|---|---|---|---|---|---|---|---|
| lead time (d) | 8.0 | 10 | 8.5 | 10 | - | - | 7 |
| cycle time (d) | 4.6 | 10 | 4.5 | 6 | - | - | 4 |
| throughput per week | 2.5 | 4 | - | - | - | - | 3 |
| WIP (average items) | 2.3 | 20 | - | - | - | - | 3 |
| flow efficiency (%) | 30 | 10 | - | - | - | - | 40 |
| first-pass yield (%) | 60 | 10 | - | - | - | - | 80 |
| rework rate (%) | 40 | 10 | - | - | - | - | 20 |
| release queue age (d) | 2.1 | 10 | 2.0 | 3 | - | - | 1 |
| agent run success (%) | Not known | 38 | - | - | - | - | 95 |

First review: baseline set now. Agent run success: Not known; the run
log has no pass flag, so `operations-manager` adds one by 2026-12-11.

## Where work waits

| Span | Total d | Share % | Median d | Mean d | Items at end |
|---|---|---|---|---|---|
| waiting to start | 34 | 43 | 4.0 | 3.4 | 0 |
| production | 25 | 31 | 2.5 | 2.5 | 0 |
| review and rework | 21 | 26 | 2.0 | 2.1 | 0 |

The four reworked items averaged 3.25 days in review; the six clean
items 1.3 (one clean item, T8, waited 3 days because the founder was
out). The constraint is the production-plus-review loop, not design:
items are pulled only when the producer finishes the previous one, and
rework returns to the same person, so starts wait on review.

## Workload and capacity

Next four weeks, December gifting peak. Overrun ratio 1.25, measured
from November time entries (actual 4.6 days against estimates of 3.7).

| Person or agent | Avail | Plan | Load | Decision | Decides |
|---|---|---|---|---|---|
| copywriter | 80 | 68 | 85% | agent drafts | Samira Haddad, agency director |
| designer | 60 | 54 | 90% | agent drafts | Samira Haddad, agency director |
| Layla, founder of Rimal | 16 | 9 | 56% | hold | account-manager |

## Quality and cost

| Severity | Cause | Count |
|---|---|---|
| 2 | brand voice rule, Arabic phrasing | 3 |
| 2 | old product weight | 1 |

Escape rate 0 of 4 = 0 per cent: none reached the client.

| Category | Spend AED | Budget AED | Share % |
|---|---|---|---|
| model spend | 214 | 300 | 71 |
| tool seats | 120 | 150 | 80 |

Margin per client: Not known: supplier invoices for November are due
2026-12-04; margin = package less cost to serve. Price lists:
Not applicable: spend was read from the run log, not recalculated.
Drivers: the four reworked items used 18 of the 38 runs (47 per cent).
Levers chosen: cache the brand voice prefix; batch the weekly articles at
the batch discount.

## Promise review

Scope: four posts a week, 1 round of changes on each piece and a
monthly report. Measured: the client now reads enquiries from the
Business Profile and follows reach each month. Changed without a signed
order: one change.

| Change | Owner | Order or reason |
|---|---|---|
| Two extra story sets | `account-manager` | Reason: new order, paid first |

## Changes reviewed

Not applicable: no change-log line was due this period; this is the
first review of the line.

## Actions

| Action | Owner | Metric | Base | Target | Date | Rung |
|---|---|---|---|---|---|---|
| cap WIP at 3 | project-manager | start wait (d) | 3.4 | 2 | 2026-12-14 | 3 |
| Arabic rules | creative-director | first-pass (%) | 60 | 80 | 2026-12-11 | 2 |
| 2nd reviewer | account-manager | Meta admins | 1 | 2 | 2026-12-14 | 3 |

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Second brand voice reviewer trained | `account-manager` | 2026-12-14 |
| Second admin on the Meta asset | `account-manager` | 2026-12-07 |
| November supplier invoices, for margin | `operations-manager` | 2026-12-04 |
| Decide the WIP cap of 3 | Samira Haddad, agency director | 2026-12-07 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `project-manager` | Apply the WIP cap; use the load table | 2026-12-07 |
| `managing-director` | Sign off; open items for the managing director |
2026-12-07 |
