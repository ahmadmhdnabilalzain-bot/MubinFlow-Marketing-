# Playbook: test creative and audiences inside a learning phase

## Trigger

A hypothesis from the optimisation routine, a creative brief, or a
CRO idea needs a clean test. The CRO specialist owns the
`experiment-plan`; you run the paid-side tests and agree the plan.

## Inputs

Hypothesis, `experiment-plan`, `optimisation-plan`, `qa-report`,
current baseline, budget reserve.

## Steps

1. Write the hypothesis: "If we change X for audience Y, then outcome
   Z moves by at least N because R." Done when X is one thing.
2. Pick the tool:
   - Creative: Meta's A/B test tool or separate ad sets with equal
     budgets; Google RSA asset reports; Demand Gen assets.
   - Bids or structure on Google: campaign experiments, which need a
     separate budget and non-portfolio bidding, run 4 to 6 weeks or
     more, exclude the first 7 days, and suggest 100 or more daily
     conversions for best results; the split cannot change after set-up
     [S45][S46].
   - Audiences: split by audience with no overlap
     ([audiences](../frameworks/audiences.md)).
3. Size: each cell needs the learning volume in
   [bidding](../frameworks/bidding.md) in the test window. If the
   budget cannot buy that, test a bigger difference or a
   higher-funnel event [judgment].
4. Do not edit during the test; edits reset learning [S4].
5. Run for a full cycle and at least 14 days; avoid weeks with a
   holiday shift.
6. Read the result on the business outcome, not click rate. Decide by
   a pre-set rule: winner if cost per qualified result is lower by 15%
   or more and holds for the second week [judgment].
7. Log the result and the decision; share with the designer and
   copywriter.

## Decision points

- Small budgets (under AED 15,000 a month): test one thing at a time,
  and prefer sequential tests (week on, week off) with a note.
- Inconclusive: say so; do not call it a winner.
- Testing Smart+ or Advantage+ against manual: run as a split with the
  same budget and event; do not judge in learning.

## Quality gate

Hypothesis, size, rule and end date written before launch.

## Output

Test entry in the change log; result note; link to `experiment-plan`.

## Failure modes

- Declaring a winner on 10 conversions.
- Several changes at once.
- Overlapping audiences contaminating results.

## Spend guardrail

Tests use only the plan's test reserve (10 to 15% of media).

## Effort

Two hours to set up; 30 minutes weekly to monitor.
