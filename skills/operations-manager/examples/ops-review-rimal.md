# Operations review (`ops-review`)

- Client: Rimal Roastery (fixture client 3, fictional), content line
- Version: v1, 2026-11-30
- Author: `operations-manager`
- Status: signed off
- Built from: `task-log` v1, `status-report` v1, and time entries for
  2 to 27 November 2026
- Sign-off: `managing-director`, 2026-12-01

## Summary

- Flow: lead time median 8.5 days; 43 per cent of it is waiting to
  start. Flow efficiency 30 per cent.
- Load: the designer is planned at 90 per cent for December.
- Quality: first-pass yield 60 per cent; three of the four rework
  items failed on brand voice.
- Cost: AED 214 model spend over 38 agent runs; margin not computed.
- Risk: the founder is the only brand voice releaser; one Meta asset
  has a single admin.
- Decision needed: a work-in-progress cap and a second brand voice
  reviewer.

## Log and method

Period 2026-11-02 to 2026-11-27, 20 working days numbered 1 to 20;
n = 10 items, all finished in the period; no log days missing. Days
are working days. `c` created, `s` started, `r` entered review, `d`
done, `rw` returned for rework (1 yes), `t` hands-on days from time
entries. This table is the derived view: the `task-log` holds one row
per task state change, and each column is the date of one change.

```
id   type        c   s   r   d  rw  t
T1   caption     1   2   4   5   0  2
T2   email       1   3   6  10   1  3
T3   caption     2   5   7   8   0  2
T4   product pg  3   6   9  12   1  3
T5   caption     4   8  10  11   0  2
T6   email       5   9  12  15   1  3
T7   caption     6  10  13  14   0  2
T8   caption     8  12  14  17   0  2
T9   product pg  9  13  16  19   1  3
T10  caption    10  15  17  18   0  2
```

Formulas as in the flow-metrics framework; no definition changed since
the last review (this is the first for this line). Small sample
(n = 10): percentages are indicative; treat a change of less than 10
points as noise until 20 items exist [judgment].

## Metrics

```
metric            value   n  median  p85  previous  change  target
lead time (d)       8.0  10     8.5   10  Not known  -      7
cycle time (d)      4.6  10     4.5    6  Not known  -      4
throughput /wk      2.5   4       -    -  Not known  -      3
WIP (avg items)     2.3  20       -    -  Not known  -      3 max
flow efficiency    30%   10       -    -  Not known  -      40%
first-pass yield   60%   10       -    -  Not known  -      80%
rework rate        40%   10       -    -  Not known  -      20%
release queue (d)   2.1  10       2    -  Not known  -      1
agent run success  Not known: run log has no pass flag; add one
```

"Not known" for the previous period: this is the first review of the
line, so the baseline is set now. Targets are the agency's working
numbers [judgment].

Lead time `d - c`: 4, 9, 6, 9, 7, 10, 8, 9, 10, 8. Cycle time
`d - s`: 3, 7, 3, 6, 3, 6, 4, 5, 6, 3; ranked 3, 3, 3, 3, 4, 5, 6, 6,
6, 7, so the ninth value, 6, is the 85th percentile. Throughput by
week of finishing: 1, 2, 4, 3 items (10 in 4 weeks). Touch days 24
over lead days 80 = 30 per cent; the 5 to 15 per cent range of
unmanaged teams is a reference point [S4]. First-pass yield 6 of 10
= 60 per cent; reworked items T2, T4, T6, T9 [S41].

Little's Law check [S38]: items in the system on average = 80 lead
days over 20 days = 4.0; throughput 0.5 a day times mean lead time 8
days = 4.0. Started-but-unfinished items averaged 46 / 20 = 2.3, equal
to 0.5 x 4.6 [S1].

## Where work waits

```
stage            queue   median wait   cycle    output
                 items   or age (d)    (d)      per wk
waiting to start Not known    4.0      -         -
production       Not known    2.5      4.6       2.5
review + rework  Not known    2.0      2.1       2.5
```

Queue sizes: Not known; the log has no daily counts, so the project
manager adds a daily queue count to the `task-log`.

Where the 80 lead days went: waiting to start 34 days (43 per cent),
production 25 (31 per cent), review and rework 21 (26 per cent). The
four reworked items averaged 3.25 days in review; the six clean items
1.3 (one clean item, T8, waited 3 days because the founder was out).

The constraint is the producer-plus-review loop, not design: items are
pulled only when the producer finishes the previous one, and rework
returns to the same person, so starts wait on review.

## Workload and capacity

Next four weeks, December gifting peak. Available hours after leave
and meetings; demand at the 1.25 overrun ratio measured from November
time entries (actual 4.6 days against estimates of 3.7).

```
person       avail  demand  load   decision
producer       80      68    85%   move 6 h to agent drafts (rung 3)
designer       60      54    90%   freelancer 8 h, rung 3
reviewer (L)   16       9    56%   fix batching, not load
```

Above 80 per cent a queue grows faster than load [S2]; the designer
queue will lengthen in weeks 2 and 3. Decisions go to the Managing
Director's person for release.

## Quality and cost

Errors: 4 returned items, severity 2 (caught before the client): 3 on
the brand voice rule for Arabic phrasing, 1 on an old product weight.
Escape rate 0 of 4 = 0 per cent. Spend: AED 214 over 38 agent runs,
AED 21.4 per accepted item; price lists: Not applicable, spend was
read from run logs. Freelancer invoices for November: Not known, they
were not in the pack; margin per client: Not known until they arrive.

## Changes reviewed

Not applicable: no change-log line was due this period. Baselines for
the three actions are the values above.

## Actions

1. Cap production WIP at 3 and pull new items only when a slot is
   free. Owner `project-manager`. Metric: median wait to start from
   3.4 to under 2 days. Date 2026-12-14. Rung 3: setting a WIP cap is
   prepared for a person's release at level 1.
2. Written Arabic phrasing rules plus a pre-review check by an agent;
   the founder reviews twice a day in two windows. Owner
   `creative-director`. Metric: first-pass yield from 60 to 80 per cent
   over the next 10 items. Date 2026-12-11. Rung 2.
3. Train a second brand voice reviewer and add a second admin to the
   Meta asset. Owner `account-manager`. Rung 3.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Second brand voice reviewer trained | `account-manager` | 2026-12-14 |
| Second admin on the Meta asset | `account-manager` | 2026-12-07 |
| November freelancer invoices, for margin | `operations-manager` | 2026-12-04 |
| Decide the WIP cap of 3 | person at the agency | 2026-12-07 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `project-manager` | Apply the WIP cap; use the load table | 2026-12-07 |
| `managing-director` | Sign off; prepare open items for a person | 2026-12-07 |
