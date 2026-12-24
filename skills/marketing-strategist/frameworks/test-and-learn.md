# Test-and-learn agenda, assumptions and risk log

Verified: 2026-12-14 (Kohavi's controlled-experiments guide read that
day [S19603]; other lines keep 2026-12-06).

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

## Rules from the primary text (read 2026-12-14)

Kohavi, Henne and Sommerfield set out the practice behind web A/B
tests [S19603]:
- Sample size, rough rule at 95 per cent confidence and 90 per cent
  power: n = (4 x r x sigma / delta)^2, where r is the number of
  variants, sigma the standard deviation of the metric and delta the
  smallest difference you want to detect. The authors say the factor
  4 may overstate by 25 per cent for large n [S19603].
- Because of the square, a lift four times bigger needs 16 times
  fewer users: their example falls from under 500,000 users (5 per
  cent change in a 5 per cent conversion rate) to 30,400 (20 per cent
  change) [S19603]. Worked once here: sigma = sqrt(0.05 x 0.95) =
  0.218, delta = 0.01, r = 2 gives (8 x 0.218 / 0.01)^2 = about
  30,400 in total.
- Rimal's case (2.5 per cent, 20 per cent relative lift): sigma = 0.156,
  delta = 0.005, so n is about 62,400 in total by this rule. The
  16,800 per arm below comes from the measurement pack's own settings;
  state which settings you used.
- Analyse only the users who could see the change (those who reached
  checkout, for a checkout change); others add noise [S19603].
- Run an A/A test (two identical versions) to check the tool: it
  should show no difference about 95 times in 100 [S19603].
- Ramp up: start with a small share of traffic and widen it, so a bad
  version is caught on few people [S19603].
- Primacy and newness effects pull in opposite directions; run
  several weeks and, if possible, compare new users only [S19603].

## Choosing

- A/B test: fits a page or message with enough traffic for the sample
  above; does not fit a low-volume account.
- A/A check: fits a new tool or a new tag set-up; skip for a tool the
  analyst already validated.
- Directional test (big change, low volume): fits small accounts;
  claim only a large gap.
- Before and after: last resort; say seasonality and promotions can
  explain the move.
Why not the others: a small-sample "win" is mostly noise.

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
inconclusive and retest with the client's own email traffic (we send nothing).

## Failure modes

- Tests without a decision attached.
- Declaring winners on a few conversions.
- Ignoring novelty and day-of-week effects: run full weeks.
- Never closing the test log.
- Testing a change on all visitors when only a step's users see it.
- Skipping the A/A check after changing the tag set-up.
