# Building and launching a test: route, QA, soft launch, stop

Trigger: a hypothesis from the backlog is ready to run, a client asks "can we
test this", or a running test shows odd data. Statistics are in [test
statistics](../../frameworks/test-statistics.md) and [test platform
statistics](../../playbooks/test-platform-statistics.md); the plan in
[experiment plan](../../playbooks/experiment-plan.md).

Map: steps from "Steps"; gate from "Quality gate".

## Inputs

An approved experiment plan (hypothesis, metric, size, stopping rule), the page
and its traffic, who can edit the site, the consent rule, the tool in use.
Frameworks: [test engineering](test-engineering.md), [feature
flags](feature-flags.md), [GrowthBook set-up](growthbook-setup.md), [experiment
QA](experiment-qa.md), [multivariate and bandits](multivariate-and-bandits.md).

## Steps

1. Choose the design: A/B unless the plan names cells or a bandit with a
   reason. If more than four cells, stop and cut.
2. Choose the route by what changes (copy: client side; logic, price or
   checkout: flag or server; hosted store: platform feature). Done
   when the route is written with its flicker plan.
3. Fill the build record as JSON: route, cells, required per cell,
   visits available, consent rule, flicker settings, cache, exposure
   point, planned split. Apply by reading `scripts/check-test-build.mjs`. Done
   when there are no errors.
4. Build the variants. One change per arm unless the plan bundles on
   purpose and says so.
5. QA: the matrix, the consent branches, the data checks from
   [experiment QA](experiment-qa.md), with screenshots.
6. Soft launch at low exposure for 24 hours; at 1,000 visitors re-run
   the script with the observed counts. Done when SRM passes.
7. Raise to full exposure; log the start time and any cache purge.
8. Do not read before the planned size; read the plan's one decision
   metric and guardrails.
9. Stop on the plan's rule. Retire the flag or snippet; if the test
   is idle remove the snippet from the page.
10. Record in the [learning library](../../playbooks/rollout-and-learning.md).

## Decision points

- SRM alarm (p below 0.001): stop, find the cause (slow variant, cache,
  bots, a redirect); fix and restart with a new seed, never "adjust".
- Flicker over 200 ms on a phone: move to the server or flag route, or
  drop the test.
- Consent excludes over 40 percent: continue only if the read-out says
  who the result speaks for.
- Traffic short of the size: change to sequential reading or a bolder
  change; run past 4 weeks only as [test
  statistics](../../frameworks/test-statistics.md) step 2 allows:
  seasonality grows.

## Quality gate

- Build record checked by the script; output attached.
- Screenshots for every arm in each matrix combination.
- The plan's stopping rule written before launch and not changed.
- Test orders and staff filtered out of the data.
- A named person of the client can switch the test off in a minute.

## Hand-in

The build record, QA sheet, start and stop log, and a one-line status
in the weekly report. Failure modes: peeking; launching with no soft
launch; an overlapping second test on the same page; leaving a
snippet on a page with no test. Effort: half a day to build a copy
test; two to five days with a developer for a flag test.
Worked example: [Marsa Furniture](test-build-marsa-furniture.md).
