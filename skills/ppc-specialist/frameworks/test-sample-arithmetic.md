# Test sample arithmetic: size a test before it runs

Verified: 2026-12-10

Use with [testing](../playbooks/testing.md) when a creative, audience,
bidding or structure test is proposed and someone asks "how long" or
"how much". The Conversion Specialist owns experiment plans for pages; this
file is the paid-side arithmetic. The decision is written before launch.

## Write first (the decision card)

1. Hypothesis in one line: change X for audience Y moves outcome Z.
2. Primary metric: a business outcome (booked job, delivered order,
   qualified lead). Click rate is never primary.
3. Baseline rate and the smallest gain worth acting on.
4. Rule: "ship the variant if cost per qualified result is lower by 15%
   or more in both weeks; otherwise keep control; under the sample, say
   inconclusive" [judgment].
5. End date and budget; nothing else changes meanwhile.

## The arithmetic

For two cells and a yes-no outcome at about 5% error and 80% power, a
rule of thumb [judgment, textbook approximation]:

    people per cell = 16 x p x (1 - p) / d^2

where p is the baseline rate (use the mean of baseline and target) and
d is the absolute gain to detect. Steps:

1. Compute people per cell. Done when it is a number.
2. Convert to spend: people per cell x cost per click or cost per
   reach, per cell.
3. Compare with the test reserve (10 to 15% of media). If the spend
   is above it, detect a bigger gain, test a higher-funnel event
   (lead rather than booking), or pool cells [judgment].
4. Add the platform minimum: about 50 results per cell per week to
   leave learning ([bidding](bidding.md), [S3]); Google campaign
   experiments want 100 or more conversions a day for best results
   and run 4 to 6 weeks [S45][S46].
5. Run full weeks; 14 days at least; avoid a week where a holiday moves
   demand.

## Reading

- Inside the sample and past the rule: act.
- Gain under the rule or sample not reached: inconclusive; do not
  call a winner on 10 conversions.
- Several looks: do not stop on the first good day; the end date is
  the read date.
- Two cells that overlap in audience or share budget are not a test.

## Worked example: Daleel Home Care

Test: Arabic ad with a two-hour promise against the control. Baseline
call-to-booked rate from click 8%; target 10% (d = 0.02; mean 9%).
People per cell = 16 x 0.09 x 0.91 / 0.0004 = 3,276 clicks. At an
illustrative AED 2.40 a click that is AED 7,862 a cell, AED 15,700 for
two, above the whole reserve (10 to 15% of AED 18,000 is AED 1,800 to
2,700). Decision: detect a larger gain (d = 0.04, 8% to 12%: 16 x 0.10 x
0.90 / 0.0016 = 900 clicks, AED 2,160 a cell, AED 4,320 for two, so
budget it from two months' reserve), or test the higher event (call
starts) and accept a proxy, written on the card.

## Failure modes

- A test that cannot reach its sample on the reserve, launched anyway.
- Winner declared on click rate.
- Changing a bid or budget during the test.
- Testing in learning, or in a holiday week, and blaming the creative.
