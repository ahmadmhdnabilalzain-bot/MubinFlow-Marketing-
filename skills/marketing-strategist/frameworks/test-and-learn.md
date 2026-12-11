# Test-and-learn agenda, assumptions and risk log

Verified: 2026-12-06.

## When to use

Every strategy carries uncertain assumptions; this framework turns them
into a sequence of cheap tests. Skip formal tests when volume is too
small to read, and use before-and-after with care instead.

## The assumptions list

1. List every assumption the plan needs: conversion rates, costs,
   segment response, message resonance, capacity, approval times.
2. Grade each: measured, benchmarked, inferred, assumed.
3. Score each by impact if wrong (1 to 5) and uncertainty (1 to 5).
4. Test the high-impact, high-uncertainty ones first.

## Test design

- State a hypothesis in one line: "Changing X will move Y by Z because
  W".
- Choose one primary metric, one guardrail, the sample and a stop date
  set before launch.
- Sample size, significance and stopping rules come from the
  [measurement](../../measurement/SKILL.md) pack (its test statistics
  file). Small accounts cannot test small lifts: plan the sample first.
- If volume is too low, test bigger changes (offer, price, page type)
  not button colours.
- One change per test; do not overlap tests on the same audience.
  Creative tests (hook, angle, proof, cover, length) and their record:
  [creative testing](creative-testing.md).
- Do not peek and stop early on a good day; run to the stop date.

## Incrementality

Platform conversions include people who would have bought anyway.
Incrementality methods and rules live in the
[measurement](../../measurement/SKILL.md) pack. Google's Conversion Lift
compares exposed and control groups, may use a geography variant for
offline data, and is not available to every account [S12]. Where spend
on a channel is large relative to the account (judgment: above about
AED 30,000 a month), plan a lift test or a geo hold-out. [judgment]

Where the channel works across areas (stores, outdoor, radio, search,
national video) design a matched-area test with a stated detectable
effect: [geo test power](geo-test-power.md). Read the whole range: a
range that spans break-even decides nothing; extend or choose the
cheaper error ([incrementality and budget cuts](
incrementality-and-budget-cuts.md)).

## Learning phases

Platform optimisation needs volume. Learning-phase volumes and bidding
behaviour are set out in the ppc-specialist pack (bidding file); take
the numbers from there and avoid edits during learning.

## The 60-day calibration

Spend the first 60 days replacing assumptions: real CPCs, landing
conversion, enquiry-to-booking, show-up. Re-run the forecast at day 60
with measured rates ([budget and forecast](../playbooks/budget-forecast.md)).

## The risk log

Columns: risk, likelihood, impact, early signal, response, owner,
status. Always include: tracking not working; approvals late; client
capacity; competitor move; platform policy rejection; seasonality
error. Review at every fortnightly check.

## Worked mini-example: Rimal Roastery

Assumption: gifting boxes convert at 2.5% from paid social. Grade:
assumed. Impact 5, uncertainty 4. Test: two ad sets, same audience,
gift-box landing page against the standard product page, AED 6,000
total, 21 days. Sample: the measurement pack's formula needs about
16,800 visitors per arm to detect a 20% relative lift on a 2.5%
baseline; AED 6,000 will not buy that, so this is a directional test. It
can show a large gap (about 50% relative or more) but not a 20% lift.
Guardrail: refusal rate on cash on delivery at or under the current
14%. Decision rule: adopt the gift page for the gifting season if it
shows a large gap and no guardrail breach; call a smaller gap
inconclusive and retest with email traffic.

## Failure modes

- Tests without a decision attached.
- Declaring winners on a few conversions.
- Ignoring novelty and day-of-week effects: run full weeks.
- Never closing the test log.
