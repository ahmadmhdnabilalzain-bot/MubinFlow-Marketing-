# Playbook: CRO tooling, brief to hand-in

Verified: 2026-12-14. The settings it routes to were re-read that day:
[Clarity](clarity-settings.md), [test platform statistics](
test-platform-statistics.md), [GrowthBook set-up](
../library/f5/growthbook-setup.md) and [feature flags](
../library/f5/feature-flags.md).

## Trigger

Any CRO task that sets up Clarity, a test platform, or reads their
output. Owner rule 4gt: each step names its setting.

## Inputs

The brief, pages and goals, consent method, language set (Arabic and
English), UAE audience, traffic per week, budget.

## Steps

1. State the question and the metric it moves.
2. Choose the tool and write the plan in the shape the checker reads
   (see the script header).
3. Behaviour data: [Clarity settings](clarity-settings.md).
4. Testing: [test platforms and statistics](test-platform-statistics.md).
5. Run `node skills/cro-specialist/scripts/check-cro-tooling.mjs
   plan.json`; fix errors; explain warnings.
6. Launch only after the split check and a tracking check pass.
7. Read results with the plan's rule; never change the rule after.
8. Hand in the decision, the evidence and the limits.

## Decision rules

- Watch first (recordings, maps), then test; a test needs a
  hypothesis from evidence ([hypotheses](hypotheses-and-backlog.md)).
- Low traffic: do not test; fix known faults and read before and after.
- Privacy before insight: mask first, ask later.

## Choosing

- No consent method yet: fix that first; no tool is installed before it
  [judgment].
- Page needs reading, traffic of any size: Clarity, masking Strict where
  the page holds personal data; favourite key recordings inside 30 days
  [S18133].
- Low traffic (rule of thumb [judgment]): no test; fix and read before
  and after ([low traffic](low-traffic-pages.md)).
- Test touching logic, price or checkout, and a developer on hand: a flag
  tool ([feature flags](../library/f5/feature-flags.md)).
- Copy or layout test with no developer: the platform's visual editor,
  with its flicker and consent behaviour checked
  ([test engineering](../library/f5/test-engineering.md)).
- Programme with many tests: a holdout, sized before launch
  ([personalisation](small-scale-personalisation.md)).

## Traps

- Installing the tool and writing the plan afterwards.
- Reading Clarity's free price as no cost: masking and consent work
  still takes time.
- Watching recordings after the 30 days have passed.

## Quality gate

- Checker clean; masking mode matches the page's data.
- Sample size, horizon and engine set before launch.
- Arabic and English versions read separately.
- Cases: [clinic](../library/examples/cro-tooling-clinic.md),
  [shop](../library/examples/cro-tooling-shop.md),
  [gym](../library/examples/cro-tooling-gym.md).

## Hand-off

Plan, settings, readout, decision and next test, to the managing
director.
