# Flow metrics

Verified: 2026-12-06

Use when you have a task log with timestamps and need numbers for a monthly
operations figures. Do not use on fewer than 10 finished items: report the
raw items instead and say the sample is too small.

## The log you need

One row per work item: id, type, client, `created`, `started`,
`review_in` (entered review), `done`, `rework` (count of returns to an
earlier stage), `touch` (hands-on time from time tracking). If a field
is missing, state which metric it blocks. Count in working days
(Monday to Friday) or hours, never mixed.

## Definitions and formulas

- **Work in progress (WIP):** items started but not finished [S1].
  Count at a stated moment, or average daily counts over the period.
- **Cycle time:** elapsed time from start to finish [S1]. Per item:
  `done - started`. Report median and 85th percentile, not only the
  mean, because a few late items skew the mean [judgment].
- **Lead time:** elapsed time from the request being created to done:
  `done - created`. This is what the client feels. Lead time minus
  cycle time is the wait before anyone starts.
- **Throughput:** items finished per unit of time [S1]. Count by the
  date finished, per week.
- **Work item age:** time since start for items still open [S1]. The
  early-warning metric: compare each open item's age with the 85th
  percentile of past cycle times.
- **Flow efficiency:** touch time divided by lead time, as a
  percentage [S4]. Teams that do not manage flow often sit at 5 to 15
  per cent; even strong teams rarely pass about 40 per cent [S4].
- **First-pass yield (FPY):** items that pass review with no rework,
  divided by items entering review [S41]. Rework counts against it
  [S41].
- **Rework rate:** `1 - FPY`. Split by cause (brief, copy, design,
  data, build) so the fix has a target.

## Little's Law as a cross-check

`WIP = throughput x lead time` for a stable system [S38]. It holds over
long periods, not short windows with items open at both ends [S38]. Use
it two ways: check your numbers agree within about 15 per cent
[judgment]; and plan, since cutting WIP at constant throughput cuts
lead time in proportion.

## Method

1. Pull the log for the period. Done when every row has the dates the
   formulas need or the gap is listed.
2. Compute each metric above. Done when each carries n (item count).
3. Split lead time into stages: wait to start, time to review, in
   review, rework. Done when the largest wait is named.
4. Compare with the previous period and any stated target. Done when
   each metric has a direction and a size of change.
5. Check Little's Law. Done when the mismatch, if over 15 per cent, is
   explained (open items, a holiday week, bulk closes).

## Design a dashboard from a log

A dashboard is a short list of metrics, each with a formula, a guard and
a reader. Build it from the log fields above, not from the task list:
a task list shows what is open, not how work moves. One line per metric:

- **Flow efficiency:** touch time over lead time, per type, per period.
  It is the line that shows waiting. A flow problem with no efficiency
  line has no dashboard. Guard: lead time (touch can be inflated by
  logging more hands-on time without finishing sooner).
- **Throughput:** items done per week, by finish date. Guard:
  first-pass yield (finishing fast by skipping review).
- **Work item age:** open items older than the 85th percentile of past
  cycle times, listed by id. Guard: throughput (closing old items to
  clear the list, or splitting an item to restart its age).
- **First-pass yield:** items through review with no return, over items
  entering review. Guard: rework rate by cause, and review time (a
  reviewer who passes everything lifts yield).
- **Release queue age:** days a finished item waits for the client's own user
  who releases it. Guard: cycle time (finishing late to hide
  the wait).
- **Cycle time:** median and 85th percentile. Guard: rework rate (a
  shorter cycle bought by sending half-finished work back).
- **Utilisation:** hours planned over hours available, with its base
  stated (see [utilisation](utilisation-queues.md)). Guard: queue age
  at the same stage.

Rule: every metric that people can improve by cheating gets a paired
guard metric on the same row, and both are read together. Reason: a
single metric invites gaming, and the pair makes the cheat visible,
because the cheat moves one number the right way and the other the wrong
way. A dashboard row reads: metric, value, n, guard, guard value,
direction, owner.

Dashboard hand-in, before the page goes out:

- Flow efficiency with its lead-time guard is on the page.
- Every metric has a paired guard on its row.
- Each row has n, owner and direction.
- The constraint stage's hours include the sign-off draw (see the
  [bottleneck playbook](../playbooks/bottleneck.md), step 4a).

Done when a line is missing nowhere.

Worked case (a print room, 120 jobs in a month). Jobs wait for the
press, for proofing and for the van. Touch time per job 1.5 hours, lead
time 30 hours: flow efficiency `1.5/30 = 5%`. Throughput 30 jobs a
week, first-pass yield 82 per cent (22 of 120 reprinted). The manager
sets a target of 40 jobs a week. Throughput alone would pass if staff
skip the proof; paired with yield, a rise to 40 jobs with yield down
to 70 per cent shows the cheat in the same row. Dashboard: flow
efficiency with lead time; throughput with yield; job age with
throughput; van queue age with cycle time. Reading: the van queue, not
the press, holds most of the 30 hours.

## Worked mini-example

Four items, lead times 4, 9, 6 and 9 days; touch times 2, 3, 2 and 3
days. Sum of lead times 28, touch 10: flow efficiency `10/28 = 36%`.
Mean lead time 7 days. Weekly throughput 2 at 7-day lead time gives
average WIP of about `2 x 7 / 5 = 2.8` items. Reading: work waits
about two thirds of the time; faster working cannot fix it.

## Traps

- Closing items in bulk at month end makes throughput spiky and cycle
  time look long. Detect: many `done` dates on one day. Fix: record
  true finish dates.
- A "started" date set when the task was assigned inflates wait-free
  cycle time. Define start as first real work, and keep that rule in
  the SOP.
- Mixing item sizes (a logo and a caption) in one median hides both.
  Report per type, or per size band.
- Averages across clients hide the one that is late. Cut by client
  when n allows.
- AI-agent tasks finish in minutes; the wait is in the release queue.
  Measure agent time and release wait separately.

## Choosing

Pick the metric by the question [judgment].

- Work item age fits "what is about to be late": compare each open
  item with the 85th percentile of past cycle times.
- Cycle time and throughput fit "are we getting faster" over eight or
  more weeks. They do not fit fewer than ten finished items.
- Flow efficiency fits "where does time go". Lead time fits "what does
  the client feel".
- Near alternative: average turnaround. Why not: a few late items skew
  the mean; report the median and the 85th percentile.
- Trap: comparing teams on throughput; item sizes differ.
