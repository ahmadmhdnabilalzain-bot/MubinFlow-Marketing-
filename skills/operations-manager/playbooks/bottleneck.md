# Find and fix a bottleneck

**Trigger:** work is late; a queue is older than twice the median
cycle time; someone says "we are waiting for X"; the monthly operations figures
shows
a stage with rising queue age.

**Inputs:** workflow log with stage timestamps, `project-plan`, load
per person, release queue log.

**Output:** a one-page finding and a change-log entry; summarised in
the next monthly operations figures.

## Steps

1. Draw the line as stages in order and count for each: queue size,
   median queue age, cycle time, output per week. Done when the table
   covers every stage from brief to publish.
2. Name the candidate constraint: the stage with the oldest queue and
   the lowest weekly output [S3]. Done when downstream stages show
   idle time to confirm it.
3. Ask why the queue exists, in order: policy (batch review, one
   releaser, missing brief), capacity (load above 80 per cent), skill
   (rework), tooling, dependency on the client. Policy constraints
   are the most common [S3]. Done when one cause is supported by data.
4. Apply exploit, then subordinate, then elevate [S3], in that order.
   See [theory of constraints](../frameworks/theory-of-constraints.md).
   Done when each step taken is logged with its metric.
4a. **Count the sign-off draw.** Before calling a stage's load, count each
   approval step per week: items x minutes, by approver, including
   the client's releaser and the agent's items awaiting a human. Add the draw
   to the constraint stage's weekly hours. Run `node
   skills/operations-manager/scripts/signoff-draw.mjs --stage-hours H
   --available H --signoff "approver:items:minutes"`. Done when the
   constraint's real load is stated with the draw included. Worked
   example: [a video line](../examples/signoff-draw-video.md).
5. Choose the rung for each change on the
   [auto-adjust ladder](../frameworks/auto-adjust-ladder.md). Done when
   rung 3 items are with the right person to release.
6. Set the measure and review date (two weeks). Done when the baseline
   is recorded.
7. At review, recompute. If the queue shrank and a different stage now
   leads, the constraint moved: repeat from step 1 [S3].

## Decision points

- The queue is at a client: you cannot add capacity there. Reduce
  the asks, ask earlier, and re-plan around their real pace; tell the
  account manager.
- The constraint is a single person: first remove their non-core
  tasks; second, cross-train; third, add capacity. Do not tell them to
  work faster.
- Queue age falls but throughput does not: the work moved, it did not
  flow. Check the next stage.
- Capacity looks fine yet the queue stays: batch or release policy.
  Change the policy.

## Quality gate

The finding names one stage, shows queue age and weekly output, states
the cause class, and has one change with a metric.

## Failure modes

- Fixing the loudest stage, not the constraint: compare complaints
  with queue data.
- Speeding up a non-constraint creates more waiting downstream; WIP
  rises. Detect by WIP trend.
- Heroics: the constraint is covered by overtime. Detect by hours
  above contract; it is a loan, not a fix.

**Effort:** one to two hours of analysis; changes run two weeks.
