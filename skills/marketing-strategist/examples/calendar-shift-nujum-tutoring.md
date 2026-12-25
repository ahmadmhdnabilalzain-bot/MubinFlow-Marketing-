# Example: calendar shift check, Nujum Tutoring

Invented client for the Calendar shift check in
[strategy document](../playbooks/strategy-document.md) 3b,
[roadmap](../playbooks/roadmap-90d.md) 2b and
[annual plan](../playbooks/annual-plan-360.md) 2. An after-school
tutoring centre in Abu Dhabi, AED 240,000 media budget for 2027.
All figures invented.

## The strategy and its roadmap

The strategy and model are signed. Because it has a model, the
roadmap is written too (open the 90-day roadmap playbook): three
phases, owners, gates. Under Open items sits the not-doing list:

| Not doing | Reason | Reread |
|---|---|---|
| Paid reach, Ramadan weeks 3 and 4 | Sessions full | 1 March 2027 |
| A second branch campaign | Capacity is one site | 1 June 2027 |
| Weekend sale offers | Cheapens the package price | 1 April 2027 |

## The check

Last year's plan phased spend with the fasting month at 6 per cent
in February and 12 per cent in March (2026 window: 18 February to
19 March). This year's window is about 8 February to 9 March (an
estimate until announced). Apply by reading
`scripts/window-overlap.mjs 2027-02-08 2027-03-09 2026-02-18
2026-03-19`:

| Month | Days this year | Days last year | Change |
|---|---|---|---|
| February | 21 | 11 | +10 |
| March | 9 | 19 | -10 |

The window is 30 days both years, but the weight has moved from
March to February.

## Re-weighting

Factor = days this year over days last year.

| Month | Before | Factor | After | AED before | AED after |
|---|---|---|---|---|---|
| February | 6.0% | 21 / 11 = 1.91 | 11.5% | 14,400 | 27,600 |
| March | 12.0% | 9 / 19 = 0.47 | 5.7% | 28,800 | 13,680 |

The changed months now hold 17.2 per cent, against 18 before. The
other months total 82 per cent and take the 0.8 points as a pro-rata
rise of 1 per cent each, so the year sums to AED 240,000.

Changed months show before and after: February up AED 13,200, March
down AED 15,120. Copying last year's shape would have kept AED 28,800
in March, when only 9 days of the window remain, and left February
thin for the 21 days that fall in it. The roadmap's reserve gate for
February spend moves to 1 February.
