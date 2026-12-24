# Operations review

**Trigger:** every four weeks; after any incident; before a client
renewal; when the Managing Director asks.

**Inputs:** `task-log` (one row per task state change), `status-report`,
`project-plan` per client, `request-routing` (scope changes in the
period), `agency-scorecard`, run logs, time entries, tool inventory,
change log, the last `ops-review`.

**Output:** `ops-review` ([template](../templates/ops-review.md)),
signed off by the Managing Director.

## Steps

1. Fix the period and the sample. Done when start and end dates and the
   item count are stated, and any missing log days are listed.
2. Compute the flow metrics (see [flow metrics](../frameworks/flow-metrics.md)
   and its [dashboard section][dash]):
   lead time, cycle time, throughput, WIP, flow efficiency, first-pass
   yield, rework rate. Done when each has n, median and 85th
   percentile, last period's value and its guard metric.
3. Compute load per person and agent against the 80 per cent line (see
   [utilisation](../frameworks/utilisation-queues.md)). Done when every
   named resource has a percentage and a four-week forecast.
4. Locate the constraint (see
   [theory of constraints](../frameworks/theory-of-constraints.md)).
   Done when one stage is named with queue age and weekly output.
5. Read quality: error log counts by cause, rework by stage, sign-off
   declines. Done when the top two causes are named.
6. Read cost: model, tool and freelancer spend per client against the
   package. Done when each client has a margin line, or the gap in
   data is named. Add realisation, the hours-sold ratio, service-level
   attainment and the forecast score (see
   [agency financials](../frameworks/agency-financials.md) and
   [client service levels](client-service-levels.md)).
7. Read risk: single-admin assets, expiring renewals, open incidents,
   overdue access reviews. Done when each risk has an owner.
8. Run the promise review, with the Account Manager's answer for each
   client: what was sold (the signed `proposal` and `scope`), what the
   client now measures, and what changed without a signed order. Done
   when all three lines are filled, and each "changed without an order"
   row has an owner and a `request-routing` id or a reason. Write "None:"
   and why when nothing changed; the shape refuses an empty line.
9. Check last period's changes: for each change-log line due for
   review, state kept, adapted or undone with the metric. Done when
   no due line is open.
10. Choose at most three actions, each with owner, metric, baseline,
   date and rung on the [ladder](../frameworks/auto-adjust-ladder.md).
   Done when each is one sentence a stranger could act on.
11. Run the [pre-handoff checklist](../checklists/pre-handoff.md) and
    send to the Managing Director.

## Decision points

- Fewer than 10 finished items for a metric: report raw items, no
  percentage, and say what to record. Do not guess.
- A metric worsens more than its normal spread (the range of the last
  six periods): investigate before the next period; name the change
  log line or event that explains it.
- Two bottlenecks: act on the one nearer the constraint; park the
  other with a trigger for review.
- A finding that blames a person: restate it as a process fact (the
  queue before review is 4 days) and send people issues to the
  Managing Director privately.

## Quality gate

Every number can be recomputed from the log by a reader; every
recommendation has a metric; no finding rests on one item.

## Failure modes

- Opinion with no numbers: detect by any sentence with "seems" and
  no figure.
- Metric changes definition between periods: keep a definitions
  block in the template; changing one is a logged event.
- Review as ritual: detect by the same action carried over twice.
  Close it or say why not.

**Effort:** two to four hours of agent time and one hour of the
Managing Director's reading.

[dash]: ../frameworks/flow-metrics.md#design-a-dashboard-from-a-log

## Choosing

Verified: 2026-12-14. Objectives are published and measured against
reality [S15512]; the 80% load line and the four-week cycle are house
rules [judgment].

- Normal four-week cycle: all steps.
- After an incident: steps 1, 4, 5 and 7 first; the rest follow.
- Before a renewal: add step 8 for that client first.
- Log days missing: list them and mark metrics "provisional".
- One stage queue growing: locate the constraint before any fix.
- A quiet period with few items: report n; do not draw trends from
  under 10 items.

## Traps

- Medians without the 85th percentile; the tail is the story.
- A rate with no guard metric; speed bought with rework.
- Margin lines from unreconciled time.
- A risk with no owner.
- A promise review where everything "stayed the same".
