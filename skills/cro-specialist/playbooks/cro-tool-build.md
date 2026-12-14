# Playbook: CRO tooling, brief to hand-in

Verified: 2026-12-13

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
