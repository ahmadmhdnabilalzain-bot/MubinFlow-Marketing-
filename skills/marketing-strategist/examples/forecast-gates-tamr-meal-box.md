# Example: ceiling, three cases, gates, Tamr Meal Box

Invented client for steps 4b, 6c, 9 and 10 of the
[budget forecast](../playbooks/budget-forecast.md). A Dubai weekly
meal-box subscription. All figures invented.

## Ceiling from life value (6c)

Contribution AED 55 per customer a month. Life value comes in two
versions: the early cohort stayed 8 months (440), the later cohort 5
months (275). Target ratio 3 to 1.

- Early: 440 / 3 = AED 146.67. Later: 275 / 3 = AED 91.67.
- Cap at the lower, AED 92, until a cohort read settles it.
- Today's cost AED 120: gap AED 28. Payback 120 / 55 = 2.2 months.
- At 350 customers a month, AED 9,800 a month over the cap.
- Action: cap bids at AED 92 and read the next two cohorts at month
  6 before raising it.

In a cut: video prospecting has margin 40 per cent, so break-even
return 1 / 0.4 = 2.5. First-order return 1.6; repeat adds 70 per
cent of the first order, so life-value return 1.6 x 1.7 = 2.72.
Side by side: first order 1.6 (below 2.5), life value 2.72 (above).
Do not cut it on the first-order read.

## Three cases and a ranked table (4b)

Customers = budget / cost per click x visit-to-trial x trial-to-
subscriber. Target 300 customers a month.

| Input | Base | Pessimistic | Optimistic |
|---|---|---|---|
| Budget | 42,000 | 40,000 | 44,000 |
| Cost per click | 3.00 | 3.40 | 2.80 |
| Visit to trial | 0.050 | 0.042 | 0.058 |
| Trial to subscriber | 0.50 | 0.45 | 0.55 |

Apply by reading `scripts/sensitivity.mjs model.json`: pessimistic 222, base
350, optimistic 501. Ranked swings: visit to trial 294 to 406 (flips
the 300 target), trial to subscriber 315 to 385, cost per click 309
to 375, budget 333 to 367. Test first: visit to trial, then trial to
subscriber. The budget survives the base and optimistic cases, not
the pessimistic one.

## Release by gate (9)

Ramadan budget = base 42,000 x index 1.35 = AED 56,700 on the plan,
set before the moon is sighted. Reserve 20 per cent, AED 11,340.

| Signal | Threshold | Date | Owner |
|---|---|---|---|
| Cost per customer, 7 days, 30+ sales | AED 100 or less | 1 Feb | Perf. Lead |
| Repeat share of new boxes | 35% or more | 1 Feb | Account Manager |

Bands for cost per customer (base-case plan 120, weekly standard deviation 6):
green 108 to 132, amber to 144, red above. Red: pause the reserve.

## Effective date against the peak calendar (10)

Plan: cut prospecting video 40 per cent. The client's own series
shows 21 days from the last video change to the repeat-customer
dip. Start Mon 11 January: effect date 1 February, a week before
Ramadan (about 8 February, estimate). Moved: start Mon 15 March
(after Eid al-Fitr, about 9 or 10 March), effect 5 April, clear
of Eid al-Adha (about 16 May).

Dependent line: retargeting is fed by video. Pool today 60,000
visitors in 30 days; after the cut and the lag about 36,000. Rule:
budget = pool x frequency cap 4 x AED 30 per thousand / 1,000 =
AED 4,320 (was 7,200). Trigger: pool under 40,000 for 7 days sets
retargeting to the rule, whatever its platform return reads.
