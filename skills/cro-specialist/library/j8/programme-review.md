# Playbook: the quarterly programme review

Trigger: three months of tests, a stalled test flow, a renewal note, or a
new client with a history of tests. Output: a review note with a maturity
step, velocity numbers, a re-scored backlog and a next-quarter plan.
Effort: half a day.

Map: steps from "Steps"; the gate from "Quality gate"; the hand-in from
"Hand-in".

## Inputs

The test log with dates, the backlog sheet, the plans and read-outs, the
traffic by page, and the business question. Methods: [programme
management](programme-management.md), [prioritisation
models](prioritisation-models.md), [rollout and
learning](../../playbooks/rollout-and-learning.md).

## Steps

1. Place the programme on the five-step scale with one fact for each
   mark. Done when each mark has a log row behind it.
2. Count velocity: tests launched, decided, days from idea to decision,
   share with a clear verdict, win rate. Done when a table of the
   quarter exists.
3. Find the constraint: traffic, build time or decisions, from the dates.
4. Re-score the backlog with one model, two scorers; log disagreements of
   3 points or more.
5. Value the quarter at the low end of each interval, net of novelty;
   compare with the holdout if one exists.
6. Plan the next quarter: five tests at most, one learning goal, and one
   process fix tied to the constraint.
7. Write decision rights: who ships, who stops, which metric.

## Quality gate

- Maturity step stated with evidence, not opinion.
- Velocity table has dates, not estimates.
- Backlog uses one model with written definitions.
- Value uses interval low ends and names any double counting.
- Next quarter has a stopping rule for each test and a traffic check
  ([test statistics](../../frameworks/test-statistics.md)).
- Nothing in the note names a client or a person.

## Hand-in

A review note under two pages with the step, the table, the constraint,
the top five, the value line and the decision rights.

## Failure modes

Counting launches as results; rescoring until a favourite wins; claiming
step 4 with no reused learning; a plan with ten tests for a site that has
traffic for three.
