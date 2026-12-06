# Operations review (`ops-review`)

- Client: Rimal Roastery (fixture client 3, fictional), content line
- Version: v1, 2026-11-30
- Author: `operations-manager`
- Status: in review
- Built from: `task-log` v1 (2 to 27 November 2026, 20 working days
  numbered 1 to 20), `status-report` v1, time entries
- Sign-off: pending, `managing-director`

## 1. Summary

- Flow: lead time median 8.5 days; 43 per cent of it is waiting to
  start. Flow efficiency 30 per cent.
- Quality: first-pass yield 60 per cent; three of the four rework
  items failed on brand voice.
- Load: the designer is planned at 90 per cent for December.
- Decision needed: a work-in-progress cap and a second brand voice
  reviewer (see actions and open items).

## 2. The log

Days are working days. `c` created, `s` started, `r` entered review,
`d` approved and done, `rw` returned for rework (1 yes), `t` hands-on
days from time entries. n = 10 items, all finished in the period.
This table is the derived view: the `task-log` holds one row per task
state change, and each column here is the date of one such change.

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

## 3. Metrics, computed

Lead time is `d - c`: 4, 9, 6, 9, 7, 10, 8, 9, 10, 8. Mean 8.0,
median 8.5, longest 10.

Cycle time is `d - s`: 3, 7, 3, 6, 3, 6, 4, 5, 6, 3. Mean 4.6,
median 4.5. The 85th percentile is 6 days (the ninth of ten ranked
values: 3, 3, 3, 3, 4, 5, 6, 6, 6, 7 gives 6).

Throughput by week of finishing: week 1 one item (T1), week 2 two
(T3, T2), week 3 four (T5, T4, T7, T6), week 4 three (T8, T10, T9).
Total 10 in 4 weeks, 2.5 a week.

Flow efficiency: touch days 24 divided by lead days 80 = 30 per
cent. The 5 to 15 per cent range seen in unmanaged teams is a
reference point [S4]; this line is above it and well below the
roughly 40 per cent that strong teams rarely pass [S4].

First-pass yield: 6 of 10 items passed review without rework = 60
per cent [S41]. Rework rate 40 per cent: T2, T4, T6, T9.

Where the 80 lead days went (sums over 10 items):
- Waiting to start, `s - c`: 1, 2, 3, 3, 4, 4, 4, 4, 4, 5 = 34
  days, mean 3.4 (43 per cent).
- In production, `r - s`: 25 days, mean 2.5 (31 per cent).
- In review and rework, `d - r`: 21 days, mean 2.1 (26 per cent).
  The four reworked items averaged 3.25 days here; the six clean
  items 1.3 (one clean item, T8, waited 3 days in the review
  queue).

Little's Law check [S38]: items in the system on average = total lead
days divided by days in the period = 80 / 20 = 4.0. Throughput 0.5 a
day times mean lead time 8 days = 4.0. They agree, as they must
when every item opens and closes inside the window. Started-but-
unfinished items averaged 46 / 20 = 2.3, equal to 0.5 x 4.6 [S1].

## 4. Where work waits

Waiting to start is the largest block. Queue before production grew
from 1 item in week 1 to 4 in week 3 while throughput rose, so
starts are limited by a policy and not by idle people: items are
pulled only when the content producer finishes the previous one,
and the producer is waiting on review for returned items (rework
returns to the same person). The constraint is the producer-plus-
review loop, not design.

Cause of rework, from the error log: three of the four returned
items missed the brand voice rule on Arabic phrasing; one used the
old product weight. Review is done by the founder, who is out 2
days a week; that explains T8's wait.

## 5. Workload

Next four weeks, December gifting peak. Available hours after
leave and meetings; demand at the 1.25 overrun ratio measured from
November time entries (actual 4.6 days against estimates of 3.7).

```
person       avail  demand  load   decision
producer       80      68    85%   move 6 h to agent drafts
designer       60      54    90%   freelancer 8 h, approved rate
reviewer (L)   16       9    56%   fix batching, not load
```

Read: above 80 per cent a queue grows faster than load (see
[S2]); the designer queue will lengthen in weeks 2 and 3.

## 6. Quality, cost and risk

- Errors: 4 returned items; none reached the client (escape rate
  0 of 4).
- Model spend for the line: AED 214 over 38 agent runs, AED 21.4 per
  accepted item. Freelancer invoices for November were not in
  the pack at review time; margin is not computed.
- Risk: the founder is the only approver for brand voice; a second
  approver is not yet trained. One Meta asset has a single admin.

## 7. Actions

1. Cap production WIP at 3 and pull new items only when a slot is
   free. Owner: project manager. Metric: median wait to start from
   3.4 days to under 2. Date: review 14 December. Rung 1.
2. Written Arabic phrasing rules plus a pre-review check by an agent;
   founder reviews twice daily in two windows. Owner: creative
   director. Metric: first-pass yield from 60 to 80 per cent over the
   next 10 items. Rung 2.
3. Train a second brand voice reviewer and add a second admin to the
   Meta asset. Owner: account manager. Rung 3: prepared for
   the Managing Director's decision.

## 8. Changes reviewed

None due this period. Baselines for the three actions are the values
above.

## Method notes

Definitions as in the flow-metrics framework. Small sample (n = 10):
the percentages are indicative; treat a change of less than 10 points
as noise until 20 items exist [judgment].

## Open items
| Item | Owner | Due |
| Second brand voice reviewer trained | account manager | 14 Dec |
| Second admin on the Meta asset | account manager | 7 Dec |
| Freelancer invoices for November, to compute margin | ops | 4 Dec |
| Decide the WIP cap of 3 (rung 3 if it moves a client date) | MD | 7 Dec |

## Hand-off
| To | What they do next | By |
| `project-manager` | Apply the WIP cap; use the load table | 7 Dec |
| `creative-director` | Write Arabic phrasing rules; add the check | 11 Dec |
| `managing-director` | Sign off the review; decide the open items | 7 Dec |
