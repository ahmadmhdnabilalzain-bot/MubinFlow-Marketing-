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

The TCPI is how efficiently the rest of the work must run to land on
the forecast. Compare it with the CPI so far [S34800]:

- Within 0.1 of the CPI (within 10%): the EAC is believable.
- A 0.05 difference: review the EAC to see it is current.
- A difference of 0.1 or more: the EAC must be re-examined and
  updated unless it can be justified in writing.
- TCPI above the CPI by 0.1 or more: the EAC is understated (the
  rest must run better than so far, with no reason given). TCPI below
  the CPI by 0.1 or more: the EAC is overstated.
- Applies once the work is more than 15% earned [S34800].
- Do not mix it up with TCPI against the budget, (BAC - EV) /
  (BAC - AC): that shows the effort needed to hit the original
  budget. Well above 1, the budget is no longer a forecast.

## Limits of a fixed formula

- BAC / CPI assumes the rest runs as the past did. It is wrong when
  the overrun came from one cause that is now cleared (a rejected
  first concept) or from a cause that will grow (a client who keeps
  returning work).
- Any trend formula carries early noise: one late approval swings the
  CPI of a small job. Under 15% earned, ignore it.
- Level-of-effort work (account handling, project management time)
  earns by the passage of time, so it has no schedule variance and
  hides the true SPI. Keep it out of the discrete packages; if it is
  more than 10% of a control account's budget, split it into its own
  account [S34800].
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
