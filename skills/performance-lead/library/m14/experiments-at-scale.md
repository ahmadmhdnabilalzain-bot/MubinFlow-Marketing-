# Experiments at scale: power, peeking, many tests, guardrails

Verified: 2026-12-14. Read when a client or specialist runs more than
a handful of tests a quarter, reads a result early, or reports ten
"winners" from one campaign. Method for one test sits in
[when to call a lift test][lift] and [geo test power][geo]; the
statistics of a landing-page test sit in the cro-specialist pack.
This file is the programme: how a performance lead stops false wins.

## Rules

1. Fix before launch: the one primary metric, the guardrail metrics,
   the minimum effect worth acting on, the run length and the
   decision. Write them in the plan; a result without a plan is a
   story [judgment].
2. Power first. Size the test for the smallest effect that would
   change the budget, not the effect you hope for. A test that can
   only see a 30 per cent lift when the real lift is 8 per cent will
   mostly return "no result"; say so before spending.
3. Run whole weeks. UAE demand has a weekly shape and a salary-week
   rhythm (see the pack's `uae.md`); a test that starts on Tuesday and
   stops on Thursday reads the calendar, not the change [judgment].
4. Novelty and ramp: the first days of a new creative or page often
   differ from the settled rate. Drop nothing silently; report the
   first week apart from the rest and trust the settled read.
5. Guardrails: cost per sale, refund or cancel rate, lead acceptance
   rate and page speed must not worsen while the primary improves.

## Peeking and sequential reading

Looking at a fixed-sample test every day and stopping when it turns
significant inflates false wins. Two honest ways: wait for the
planned size, or use a method built for early looks. GrowthBook
offers sequential testing in its frequentist engine, which allows
peeking as often as wanted at the price of wider intervals [S11348].
PostHog's page lists Bayesian and frequentist statistics, CUPED
variance reduction (from pre-test behaviour) and holdouts [S11349];
Statsig's page lists holdouts and layers, and names no engine or CUPED
[S11350] [unverified for those two]. Rule: pick the engine before launch and
never
switch after seeing the data. Starting point: sequential for tests
the client wants to stop early; fixed size for a budget decision.

## Many tests, many metrics

Twenty ad variants against one control give a chance of a false win
well above 5 per cent. GrowthBook lists three choices: none,
Holm-Bonferroni (controls any false win among the family: strict)
and Benjamini-Hochberg (controls the share of false wins among the
wins: looser, for exploration) [S11348]. Rule: confirm a decision
test with Holm; screen an exploratory batch with Benjamini-Hochberg,
then re-test the survivors. The numbers are checked
on your text (`../../scripts/multiple-tests.mjs`). Trap: slicing a flat test by
device, emirate and audience until one cell wins.

## Holdouts and layers

A long-run holdout (a small share never shown the change) measures
what a whole programme did over months; PostHog and Statsig both
list holdouts, and Statsig lists layers, which keep two tests from
overlapping on the same users [S11349][S11350]. For paid media, the ad
platform's
lift study or a geo split plays this role.

## Depart when

Traffic is too small for any test (use a before-after with controls
and a wide range, and say it is weak); the change cannot be randomised
(use geo or time-split designs); or one change is a compliance fix
(ship it; no test needed).

## Choosing

- 12 creative variants, one audience, 14 days or more. Fits: a screen with
  Benjamini-Hochberg, then a confirm test of the top two. Does not
  fit: calling every "significant" cell a win. Near alternative: a
  bandit, which moves spend early but weakens the clean read.
- A budget move of AED 400,000 hangs on the result. Fits: fixed size,
  Holm correction, guardrails. Does not fit: early stopping.
  Near alternative: sequential, only if the interval is wide enough.
- A clinic with 30 leads a month. Fits: before-after with controls
  [judgment]. Does not fit: a split test; near alternative: a
  longer test, which the client cannot wait for.

[lift]: ../../frameworks/when-to-call-a-lift-test.md
[geo]: ../../frameworks/geo-test-power.md
