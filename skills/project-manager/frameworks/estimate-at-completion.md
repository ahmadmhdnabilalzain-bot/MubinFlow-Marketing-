# Estimate at completion: a range, and is it believable

## When to use it

Use when a status needs a forecast to finish ("what will it cost",
"will the budget hold") or when someone quotes one number from one
formula. Read [progress and earned value](
progress-and-earned-value.md) first for EV, PV, AC and the credits.

## Rules first

1. Never give one EAC. Give a range: the lowest and highest of the
   forecasts the stage allows, and the one you use, with its basis.
2. Below 15% earned, no formula is reliable [S34800]. Give the
   bottom-up estimate of the whole job and say "too early for a
   trend". Do not print BAC / CPI.
3. The forecast you use must pass the TCPI test below. If it fails,
   either change it or write the reason beside it (a named cause).
4. A work package with no milestone data earns a provisional value
   (section below), marked "provisional" in the report.
5. VAT on held supplier invoices is part of the cost
   forecast: see "Supplier invoices held" below.
6. The guide states LOE and cost thresholds in two places each; see
   "Two sets of thresholds" below for which governs [S40207].

## Which forecast to trust at which stage

Percent earned = EV / BAC. Stage limits are from the DOE guide
[S34800] (it was written for large capital projects; the limits are
used here as a guide, [judgment] for an agency job):

- Under 15%: none of the formulas. Bottom-up only.
- 15% to 35%: cumulative CPI method; TCPI test; bottom-up.
- 35% to 50%: cumulative CPI method, CPI x SPI method, TCPI test,
  bottom-up. All usable.
- 50% to 75%: CPI x SPI method (reliable from 35% to 75%), TCPI test,
  bottom-up. The cumulative CPI method is past its range.
- Over 75%: TCPI test and bottom-up. The trend formulas are past their
  range; bottom-up leads.

The formulas [S34800]:

- Cumulative CPI method: EAC = BAC / CPI (CPI = EV / AC).
- CPI x SPI method: EAC = AC + (BAC - EV) / (CPI x SPI).
- TCPI on the EAC: TCPI(EAC) = (BAC - EV) / (EAC - AC): work left to
  earn divided by money left to spend.

## The range and the board line

1. Compute the two trend forecasts that the stage allows and the
   bottom-up. The range runs from the lowest to the highest.
2. The two trend forecasts should be within 10% of each other
   [S34800]. If they are further apart, find the work package that
   drives the gap before you report.
3. The figure used is the bottom-up estimate when the remaining work
   has changed; otherwise the trend that fits the cause (one-off
   cause: AC + BAC - EV; lasting cause: BAC / CPI) [judgment].
4. Report: "Forecast AED x (range AED a to b, basis ...); TCPI(EAC)
   t against CPI c: passes / does not pass because ...".

## The TCPI credibility test

TCPI(EAC) = (BAC - EV) / (EAC - AC): work left to earn divided by
money left to spend, on the forecast you use. Compare it with the
cumulative CPI (EV / AC) [S37900]. Gap = TCPI(EAC) - CPI.

| Gap | Meaning | Action |
|---|---|---|
| under 0.05 either way | believable | none |
| 0.05 or more | review | check the EAC is current |
| +0.1 or more | EAC understated | re-examine; update, or justify |
| -0.1 or less | EAC overstated | re-examine; update, or justify |

Limits: the gap is absolute (0.1 of index), not 10% of the CPI. The
guide writes both "within +/- 0.1" and "within 10%" of the CPI [S37900];
they agree only near a CPI of 1.0. The 0.05 and 0.1 pair is given in
absolute terms, so it governs; at CPI 0.80, 10% would be 0.08. Valid
only above 15% earned; below that, bottom-up only.

1. Work out EV / BAC. At 15% or under, stop: no test applies.
2. Compute CPI = EV / AC and TCPI(EAC) on the forecast you will report.
3. Read the gap against the table. A gap of 0.1 or more needs a named
   cause beside the figure, or a changed forecast.
4. Test two trend forecasts against each other too: they should be
   within 10% of each other [S37900]; if not, review the packages that
   drive the higher one.

Worked case A (review band). BAC 100,000; EV 40,000; AC 50,000; EAC
proposed 120,000. 40% earned, so the test applies. CPI = 0.80.
TCPI = 60,000 / 70,000 = 0.857. Gap = +0.057: review for currency;
within 0.1, so believable. Worked case B (fails). Same job, EAC held
at the budget, 100,000. TCPI = 60,000 / 50,000 = 1.20. Gap = +0.40:
understated; the rest of the job must run 50% better than so far
(1.20 against 0.80). Report 125,000 (BAC / CPI), or write the cause
that will lift performance. The Hadiqa case below is the overstated
side.

- Do not mix it up with TCPI against the budget, (BAC - EV) /
  (BAC - AC): that shows the effort needed to hit the original
  budget. Well above 1, the budget is no longer a forecast.

## Level-of-effort share limits

Level of effort (LOE) is work with no measurable output (account
handling, project management time): it earns by the clock, so
EV = PV and schedule variance is always 0 [S37900].

| Rule | Limit |
|---|---|
| LOE inside a mostly discrete account | 10% of that account's BAC at most |
| Over the limit | give LOE its own account |
| Within one work package | no mixing of discrete and LOE |
| Network | LOE is never a predecessor of discrete tasks |
| Use | only for work that cannot be measured |

Test for true LOE: can it slip without delaying any discrete work?
Weekly reporting can; chasing a client approval that gates a task
cannot, so measure that as discrete (0/100 on the approval) [S37900].
The 10% is a general rule in the guide, not a law: say so.

Worked case. Account "Ramadan campaign", BAC 100,000, of which
project management time 20,000 (LOE, 20%: over the limit). Halfway:
PV 50,000; discrete EV 28,000 against discrete PV 40,000 (SPI 0.70);
LOE EV 10,000 = PV 10,000. Combined EV 38,000 / PV 50,000 = SPI 0.76:
the clock-earned LOE lifts the figure by 0.06 and the job looks less
late. Fix: split into two accounts; report discrete SPI 0.70 and the
LOE line separately (SV 0).

## Two sets of thresholds: which governs [S40207]

The one DOE guide (V2.0, 2016) [S34800] [S37900] words each limit twice.

LOE share:

- Set A, Guideline 7: "the LOE work should not exceed 10 percent" of a
  predominantly discrete control account, at activity level.
- Set B, Guideline 12.A.2: "should not exceed 10 percent of the CA
  BAC"; 12.A.1: "rather than setting a threshold".
- Governs: 12.A.2 for the account test (budget); Guideline 7 for LOE
  activities inside one work package.

TCPI gap:

- Set A, Guideline 27: "within +/-.1 of the CPI".
- Set B, 27.A: "a .05 and .1 difference is statistically
  significant"; elsewhere "within 10% of the CPI".
- Governs: .05 review, .1 act, absolute (the table above).

Why: the guideline's own discussion (12.A.2, 27.A) is the specific
rule; the summary line (7, 27) is the short form. 12.A.1 says the
nature of the work decides, so 10% is a general rule, never a pass mark.
Worked case. Account BAC 100,000: LOE budget 8,000 (8%, passes 12.A.2).
Inside one 40,000 work package, LOE activities of 6,000 are 15% of that
package: Set A fails there; split the LOE out. CPI 0.80, TCPI 0.86: gap
0.06 (review, .05); 10% of CPI would be 0.08 and pass. Report 0.06.

## Limits of a fixed formula

- BAC / CPI assumes the rest runs as the past did. It is wrong when
  the overrun came from one cause that is now cleared (a rejected
  first concept) or from a cause that will grow (a client who keeps
  returning work).
- Any trend formula carries early noise: one late approval swings the
  CPI of a small job. Under 15% earned, ignore it.
- Level-of-effort work earns by time and hides the true SPI: keep it
  within the share limits above.
- A trend forecast cannot see a new scope. Anything in change control
  not yet signed goes in the bottom-up as a separate line.

## A provisional value for a package without milestone data

When a work package has no milestones, weights or exit criteria, the
tracker shows a figure with no objective base. Rule [S34800],
choice of the cautious row [judgment]:

- Up to 21 working days: 0/100. It earns nothing until its exit
  criterion is met, then all.
- Up to 42 working days: 50/50 is allowed, but with no milestone data
  take 0/100 for the provisional value. Say so.
- Longer: it cannot be measured objectively. Split it into milestones
  that each have a test, with a technically based milestone at least
  every other month [S34800], or claim 0 until it is split.
- A percentage claimed on effort or time is not progress [S33].
- Mark the line "provisional, no milestone data", name who writes the
  milestones and the date, and recompute when they exist.

## Worked case (Hadiqa Interiors, from the earned-value page)

BAC 60,000; EV 36,300; AC 31,000; PV 39,000. Earned: 36,300 / 60,000
= 60.5%, so the CPI x SPI method is in range.

- CPI = 1.171; SPI = 0.931.
- Cumulative CPI: 60,000 / 1.171 = 51,236.
- CPI x SPI: 31,000 + 23,700 / (1.171 x 0.931) = 31,000 + 21,746 =
  52,746. The two are 2.9% apart: within 10%.
- Bottom-up: 31,000 + 26,000 = 57,000.
- Range AED 51,200 to 57,000; used 57,000 (bottom-up).
- TCPI(EAC) = 23,700 / 26,000 = 0.91; CPI 1.17; difference -0.26.
  That is overstated on the test, so the report must say why: four
  pages are with the client's lawyer, unseen, and may be reworded.
  If the lawyer clears them with no change, re-forecast towards
  52,700.

Board line: "Forecast AED 57,000 (range 51,200 to 57,000), AED 3,000 under
the 60,000 budget. The forecast is cautious: TCPI 0.91 against CPI
1.17 because four pages await legal review."

## Supplier invoices held

An invoice for an imported service (an overseas platform, stock
library, creator or tool) that has not arrived is still a cost, and
the VAT on it is accounted for by the UAE recipient under the reverse
charge. Do not leave a held or unreceived supplier invoice out of AC
or the forecast. The rules, the box and the relief from
1 January 2026 are in [VAT filing and the reverse charge](
../../compliance/vat-filing-and-reverse-charge.md); the figure for a
person to book comes from the finance owner, not from you
([budget and commercials](budget-and-commercials.md)).
