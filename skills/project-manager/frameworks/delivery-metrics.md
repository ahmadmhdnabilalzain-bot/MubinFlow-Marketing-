# Delivery metrics

## When to use it

Use at every weekly report and every retrospective. Do not use
metrics to rank agents: they measure the system, and ranking makes
agents hide rework.

## Core measures

Four are the minimum flow measures for any workflow: WIP, throughput,
work item age and cycle time [S4]. Add three agency measures.

- **WIP**: items started and not finished.
- **Throughput**: count of items finished per week (count items,
  not hours).
- **Age**: elapsed days since start for items in progress.
- **Cycle time**: start to finish for finished items; report the
  median and the 85th percentile.
- **On-time rate**: finished items delivered on or before the
  committed date, divided by finished items. Count against the
  commitment given to the next step, not a date moved later.
- **Rework rate**: items that went backward (in review to in
  progress, or signed off to in progress) divided by items reaching
  signed off.
- **First-pass sign-off rate**: 1 minus rework rate.

## Targets [judgment]

- On-time rate: 90 per cent or better is healthy; 80 to 90 amber;
  under 80 red for two weeks running. Why: the buffer is sized to
  absorb about one late item in ten, so 90 per cent means buffers
  are holding; below 80, two in ten items slip and the buffers stop
  covering them. One week under 80 is noise on 10 to 15 items, so
  require two weeks before red.
- Rework rate: under 20 per cent healthy; over 30 per cent means
  briefs are weak: check the briefs before the people.
- 85th percentile cycle time: set as the service level expectation
  and review monthly [S4].
- Blocked share of WIP: under 10 per cent.
- Buffer consumption: see
  [critical path and buffers](critical-path-and-buffers.md).

## How to calculate

1. Pull the finished items for the last four weeks from the tracker;
   do not use hand-edited counts.
2. Group by class (copy, design, build, report) so unlike items are not
   mixed.
3. Take 10 or more items per class before quoting percentiles; with
   fewer, say "too few items" and show the raw list.
4. Report the number with its sample size: "On-time 84% (21 of 25)".

## Reading the numbers

- On-time falls while throughput holds: plan estimates are wrong;
  re-estimate from the log.
- On-time falls and age rises: a bottleneck or blocked items; read the
  blocked list first.
- Rework rises: brief quality or a changing client; check the three
  newest briefs.
- Throughput falls with WIP flat: items are bigger; re-split tasks.
- Cycle time long but on-time high: estimates are padded; tighten
  after a month.

## Committing a turnaround term

A contract that says "turnaround within n days" is a commitment
made on this log. Commit at the 85th percentile of agency time, with
the clock stopped while the client holds the item. Check the load
(items a week times days each against 90 per cent of capacity). The
remedy for a late item is a service remedy: a
priority slot. A redo for our own fault is free and never counts as the
client's round. No money credit, no fee refund; the
managing director settles any term outside this. Worked case:
[two-day clause](../library/worked-examples/retainer-turnaround-clause.md).

## Failure modes

- Gaming: moving the commit date to hit on-time. Count the first
  committed date.
- Small samples read as trends: three late items out of five is
  noise; flag it, do not rewrite the plan.
- Mixing client and internal items.
- Vanity throughput: counting trivial tasks. Count deliverables as
  well.

## Worked mini-example

Four weeks, copy class: 18 items finished, 15 on time (83 per cent,
amber). 5 went backward (28 per cent rework). Median cycle 2.0 days,
85th percentile 3.5 days. Reading: rework near 30 per cent; check the
last three copy briefs: two lacked the offer terms. Action: add "offer
and terms" to the brief standard, review in two weeks.
