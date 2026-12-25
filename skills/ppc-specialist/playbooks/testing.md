# Playbook: test creative and audiences inside a learning phase

## Trigger

A hypothesis from the optimisation routine, a creative brief, or a
CRO idea needs a clean test. The Conversion Specialist owns the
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
   One platform or one change per test, unless the design isolates each
   (separate geos or holdouts): a test run on four platforms at once
   cannot read one platform's effect.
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
   copywriter. Add a reflection line: what surprised us, what worked,
   what we change next. Done when the next test follows from it.

## Meta creative test ladder

Test in this order, one stage at a time ([formats](meta-creative-formats.md)):

1. Format: cheap statics, a meme and a short own-footage clip, to find the shape
   that stops the thumb.
2. Angle: the buyer problem, proof or offer inside the winning format.
3. Execution: hook line, first seconds, cut, thumbnail, crop.
Offer and seasonal variants run on warm and ready audiences only. Judge
by cost per qualified result, not click rate; the "CTR above 1%" and
"ROAS above 2" lines in some courses are not rules: targets come from
break-even ([break-even](../frameworks/break-even.md)).

## Test design: Advantage+ audience against manual

Meta recommends A/B testing Advantage+ audience for almost all campaign
types except retargeting [S168]. Design [judgment]:

1. One campaign split in Meta's A/B test tool, or two matched ad sets
   with equal budgets, the same creative, event, bid strategy and start.
2. Arm A: Advantage+ audience with the customer list and site visitors as
   suggestions. Arm B: the manual interests and lookalikes the plan would
   otherwise use. No overlap with other live ad sets.
3. Size each arm to the learning sum in
   [bidding](../frameworks/bidding.md); if the budget cannot fund two
   arms, run them one after the other for a full cycle each and say so.
4. Run at least 14 days; read cost per qualified result, not clicks.
5. Rule set before launch: Arm A wins if its cost per qualified result is
   at least 15% lower and holds in week two; Arm B wins on the reverse;
   anything between is a tie and the simpler build (A) stays.
6. Neither wins by assumption. Log the result per client; do not carry it
   to another client.

## Decision points

- Small budgets (under AED 15,000 a month): test one thing at a time,
  and prefer sequential tests (week on, week off) with a note.
- Inconclusive: say so; do not call it a winner.
- Testing Smart+ or Advantage+ against manual: run as a split with the
  same budget and event; do not judge in learning.
- Test budgets of a few dirhams a day cannot leave learning: a "5-day
  read" on small ad sets is noise. Use the learning sum, not a day count.
- Scaling a winner by horizontal copy (the winner into a new audience or
  a new pain-point concept) is a new test with its own log row, not a
  bigger version of the old one.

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
