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
- Minimum sample: for a conversion rate near 5%, detecting a 20% relative
  lift (5.0% to 6.0%) at 95% confidence and 80% power needs roughly
  8,000 visitors per arm. Use a calculator and the client's real rate;
  small accounts cannot test small lifts. [judgment on rule; arithmetic
  from standard two-proportion tests]
- If volume is too low, test bigger changes (offer, price, page type)
  not button colours.
- One change per test; do not overlap tests on the same audience.
- Do not peek and stop early on a good day; run to the stop date.

## Incrementality

Platform conversions include people who would have bought anyway.
Where spend exceeds about AED 30,000 a month on a channel, run a lift
test: Google's Conversion Lift compares groups that see ads with
control groups, may use a geography variant for offline data, and is
not available to every account [S12]. Without it use a geo or time
hold-out: switch brand search off in one area for two weeks. The
threshold is judgment. [judgment]

## Learning phases

Platform optimisation needs volume. Meta ad sets exit learning at about
50 results in the week after a significant edit, and edits reset it
[S7]. Avoid changes during learning; consolidate ad sets when volume
is short.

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
total, stop at 4,000 clicks per arm or 21 days. Guardrail: refusal rate
on cash on delivery under 10%. Decision rule: adopt gift page if
conversion beats the standard by 20% relative or more with at least
25 orders per arm; else keep as a seasonal page only.

## Failure modes

- Tests without a decision attached.
- Declaring winners on a few conversions.
- Ignoring novelty and day-of-week effects: run full weeks.
- Never closing the test log.
