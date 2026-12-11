# Worked example: Hadiya mix model brief and geo test

Client: Hadiya (fictional retailer, AED 48 million annual media).
An intern's model says outdoor returns 14.2 per AED and brand search
2.1, and the CFO asks to move 30% of the AED 5.4 million outdoor
budget (AED 1.62 million) by Monday. Figures invented.

## Why the two numbers cannot be used
- Outdoor 14.2: outdoor ran only in peaks, so its spend correlates
  0.93 with the Ramadan and sale index. Peak sales are credited to
  outdoor. Confounded.
- Brand search 2.1 looks weak because spend follows demand: the team
  raises search when searches rise. Reversed.

## Model brief
Outcome: weekly sales per city, logged. Panel 16 cities x 156 weeks
= 2,496 rows. Controls: trend, yearly seasonality, Ramadan and both
Eids, two promotions, the 5-week stock-out, price, brand query
volume. Per channel: adstock and saturation. Nine channels at three
parameters is 27; with controls about 42 against 156 national weeks
is too thin, so the geo panel and priors from tests are used.
Checks: holdout fit on the last 13 weeks, prior against posterior,
collinearity table, R-hat.

## The test that can settle outdoor
8 matched city pairs, 4 weeks. Pair log-ratio SD 0.10 x sqrt(2 x
0.1) = 0.045; four weeks 0.022; eight pairs 0.0079. Minimum
detectable lift 2.8 x 0.0079 = 2.2%, about AED 19,800 a week on AED
900,000 weekly sales in the tested cities.
Saving: AED 5.4 million / 52 x 35% = AED 36,346 a week. At 40%
margin break-even loss = 36,346 / 0.40 = AED 90,865 a week, 10.1% of
sales, far above 2.2%, so the test can decide the cut. Run outside
Ramadan and sale weeks; choose pairs against search spillover; fix
the decision rule first. The result then sets the brand search and
outdoor priors.

## Note to the CFO (through the Account Manager)
"We cannot give a number by Monday that carries cause. The model
gives ranges, shown in the table; two channel figures are confounded.
We do not recommend moving AED 1.62 million on a regression. A
4-week city test starts on <date>; it can detect a 2.2% change in
sales, and the decision rule is fixed in advance."
