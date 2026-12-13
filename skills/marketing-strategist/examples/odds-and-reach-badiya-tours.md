# Example: odds from the mix and a costed reach test, Badiya Tours

Invented client for step 6b of the
[audience playbook](../playbooks/audience-segmentation.md) and step
4b of the [situation analysis](../playbooks/situation-analysis.md).
A Ras Al Khaimah desert and heritage tour operator for residents.
All figures invented.

## Odds from the mix

The booking records show the trait "first trip booked for a weekend
date": 35 per cent of 140 lapsed customers, 12 per cent of 380
active ones.

1. Odds lapsed = 0.35 / 0.65 = 0.54. Odds active = 0.12 / 0.88 =
   0.14. Ratio 3.95: weekend-first customers are about four times as
   likely to be among the lapsed. n check: 140 and 380 are over 60;
   49 and 46 people hold the trait, over 10. Not thin.
   (`node scripts/test-math.mjs odds 0.35 0.12 140 380`.)
2. Three causes are in play, weighted by how likely the records make
   them: weekend price 0.5, repeat-trip fatigue 0.3, too few
   departure dates 0.2. Each test cell needs 15 conversions at about
   AED 80 each: floor AED 1,200. Budget AED 12,000.

| Cause cell | Weight | AED | Conversions |
|---|---|---|---|
| Weekend price | 0.5 | 6,000 | 75 |
| Repeat-trip fatigue | 0.3 | 3,600 | 45 |
| Departure dates | 0.2 | 2,400 | 30 |

Every cell clears the floor. With AED 2,500 only two cells fit and
the third cause is dropped and listed, not starved.

## Costed reach test

Question: can AED 8,000 reach half of Emirati families with
children aged 6 to 12 in the emirate, five times each? The platform
shows a "potential reach" for this niche, but that is relative size
and counts devices, not families. The client's own bottom-up count
(school rolls and the member list) gives 9,000 families.

Test: AED 1,500 over 7 days reached 2,400 unique people at an
average frequency of 2.5.

- Cost per person = 1,500 / 2,400 = AED 0.63.
- Cost to reach half at frequency 5 = 9,000 x 0.5 x 0.625 x (5 / 2.5)
  = AED 5,625.
- Verdict: fits AED 8,000. Remaining AED 2,375 stays as the reserve.
  (`node scripts/test-math.mjs reach '{...}'`.) Grade: measured on
  the test, valid while the audience is not saturated: the second
  half costs more per person.
