# Example: causal readout, Rawaq Cafés (invented)

Invented business: six cafés, three in Dubai (treated) and three in
Sharjah (control). All figures are invented.

Question: did the Dubai Instagram campaign (weeks 9 to 12) raise
weekly orders?

1. Controls fixed on 2026-12-01 before reading weeks 9 to 12: the three
   Sharjah cafés. Spillover check: no Sharjah-targeted spend; a
   competitor sale in Sharjah in week 10 noted.
2. Pre-trends over 8 weeks: slopes 3.0 and 4.0 orders a week; lines
   close; proceed with a caution.
3. DiD (OLS, HC1): +70 orders a week, interval 37 to 104, in line with
   a planted lift of 60 in the test data.
4. Placebo: same method on weeks 5 to 8 gave +9, interval -26 to +44:
   no false lift.
5. Sensitivity: dropping the competitor-sale week gave +66 (30 to 102).
6. Convert: +66 orders a week x 4 weeks x AED 52 margin = AED 13,728
   against AED 9,000 spend: positive, with a wide interval.
7. Wording: "associated with about 66 extra orders a week; the interval
   starts at 30; caused only if Sharjah was a fair control."
8. Why not a geo test: the campaign was already booked; why not
   CausalImpact: only 8 pre-weeks.

Quality gate: controls fixed first, pre-trend plot, placebo, range,
rejected methods named. Method as run in
[causal methods](causal-methods.md).
