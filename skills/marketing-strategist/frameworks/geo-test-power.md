# Geo tests: matched areas, power and reading a range

Verified: 2026-12-11. Design facts from the Meridian GeoX guides and
Google's geo-experiment paper [S73] [S74] [S75] [S76] [S77].

## When to use

A budget decision hangs on whether a line adds sales, and no random
person-level holdout is possible (stores, outdoor, radio, search,
national video). Use with
[incrementality and budget cuts](incrementality-and-budget-cuts.md);
the formulas in the measurement pack's test-statistics file back it.

## The design in five steps

Leakage first: shoppers in the UAE cross emirate borders (live in
Sharjah, shop in Dubai). Where leakage is likely, prefer a time-based
on/off or a customer-level holdout over a geo split, and say so in
the plan.

1. **Pick the unit and the outcome.** A unit is an area where the
   media can be switched on or off (an emirate, a store catchment, a
   postcode cluster). The outcome is an absolute count or value
   (revenue, orders), never a ratio such as return on spend, and it is
   the raw total from the client's own records, not attributed
   conversions [S75]. Done when each unit has a daily or weekly series.
2. **Gather history.** At least three times the test length in
   pre-test days, and a year when sales are seasonal [S75]. For a
   10-week test, 30 weeks at least. Done when the series are clean of
   store openings and one-off events, or those are marked.
3. **Match.** Group units by size, trend and seasonality, then assign
   treatment and control at random inside each group (stratified
   assignment) [S74]. With few units, random assignment is the fallback
   [S74]. Check by an A/A run: pre-test, pretend a split and confirm
   the "effect" is near zero.
4. **Choose the intervention.** Go-dark switches an existing line off
   in test areas (measures what would be lost); holdback withholds a
   new line; heavy-up raises spend [S76]. Go-dark is the test for a
   line the client already runs.
5. **Set the stop date and the rule before launch** (below).

## The power arithmetic

Let sigma be the weekly noise of one area (the typical swing of its
revenue with no media change; for a retailer 5 to 6 per cent), n the
number of areas in each arm and w the weeks.

- Standard error of the difference in average change:
  SE = sigma x sqrt(2) / sqrt(n x w) (in percentage points).
- 95 per cent range half-width = 1.96 x SE.
- Smallest effect seen with 80 per cent power at the 5 per cent level
  (minimum detectable effect) = 2.8 x SE [S74].
- Effect you hope to see in a go-dark area = the line's share of area
  revenue x its return r. A line that is 2.5 per cent of revenue and
  returns r = 2.63 shows a fall of 2.5% x 2.63 = 6.6 per cent.

Set the minimum detectable effect against that effect, not against
zero. Rule: size the test so the half-width is at most 30 per cent of
the effect at break-even. Then a true return 30 per cent above or
below break-even gives a range that excludes it.

Worked (the invented retailer): break-even effect 6.6 points; half-
width must be at most 2.0; SE at most 1.0; n x w at least
(5 x 1.41 / 1.0)^2 = 50. Six areas a side for 10 weeks gives 60: SE
0.91, half-width 1.8, minimum detectable effect 2.6 points (a return of
about 1.0). Eight weeks would give 48, slightly short; extend to ten.

Doubling the weeks does not halve the range: SE falls with the square
root, so to halve it needs four times the area-weeks.

## Reading the range

Read the whole 95 per cent range, never the centre.

- Range wholly above break-even: the line pays; scale or hold.
- Range wholly below: cut, test again before scaling.
- Range spans break-even: no decision. Extend (more weeks, then more
  areas) until it does not, or accept the cost of being wrong in either
  direction and say which is cheaper. The stop rule written before
  launch: "if the range still spans break-even at week 10, extend by 4
  weeks once, then decide on the cheaper error".
- Report the centre as a range of returns and of margin at stake.

## Repeat test

When a lift was seen and the client asks "was that real" or to run
the test again:

1. Pre-register the decision rule and the minimum detectable lift
   before the repeat: "act if the 95 per cent range sits wholly above
   break-even; stop date week 10".
2. Compute power for the repeat from the first test's noise: use the
   first test's observed weekly noise as sigma in the arithmetic above.
   Worked: sigma 5 points, 6 areas a side, 10 weeks: SE 0.91; MDE
   2.8 x 0.91 = 2.6 points; a lift of 2 points is not reliably seen.
3. A repeat on the same areas is not independent: shared areas share
   shocks. Use fresh areas or a different time window, and combine the
   two reads by their ranges, not by votes. [judgment]

## Traps

- Leakage: see the top of "The design in five steps"; choose areas
  whose shoppers rarely cross, or leave buffer areas out.
- Pulling a week in on a good day: no peeking; read at the stop date.
- Promotions and openings inside the window: freeze them, or mark the
  area out.
- Lagged brand effects: a 10-week test sees short-run effect only;
  call longer effects an assumption and re-read at six months.
- Tiny budgets: a small client with a small line often cannot power a
  test; the honest answer is a before-and-after read with the limit
  said, or a bigger step (off for a quarter).
