# Worked example: mix model brief and geo test for Tamkeen Furniture

Client: Tamkeen Furniture (fictional retailer, AED 30 million annual
media). An intern's regression says linear TV returns 11.5 per AED,
social 1.9 and brand search 2.4. The CFO asks to move 20% of the
AED 4.0 million brand search budget (AED 0.8 million) to TV by
Friday. Figures invented.

## 1. Why the numbers cannot be used
Method: for each channel ask what else moves with its spend.
- TV 11.5: TV ran only in two sale bursts, so its spend correlates
  0.91 with the sale index. Sale sales are credited to TV.
  Confounded.
- Brand search 2.4 looks weak or strong by accident: spend follows
  demand (the team raises it when searches rise). Reversed.

## 2. Model brief
Method: outcome, panel, controls, per-channel shape, then count the
parameters against the rows.
Outcome: weekly sales per city, logged. Panel 12 cities x 156 weeks
= 1,872 rows. Controls: trend, yearly seasonality, Ramadan and both
Eids, two sales, price, a 4-week supplier stock-out, brand query
volume. Per channel: adstock and saturation. Eight channels at three
parameters is 24; with 12 controls about 36 against 156 national
weeks is too thin, so the city panel and priors from tests are used.
Checks: holdout fit on the last 13 weeks, prior against posterior,
collinearity table, R-hat.

## 3. Priors, with values
Method: write each prior as a centre and a spread before fitting,
and the source of each. Return is incremental sales per AED.
| Channel | Prior centre | Spread (SD) | Source |
|---|---|---|---|
| Brand search | 0.8 | 0.5, floor 0 | industry range; test replaces |
| Linear TV | 2.0 | 1.0 | last test, 2025 |
| Social | 1.5 | 0.8 | platform lift study, discounted |
| TV adstock half-life | 2 weeks | 1 to 4 | planner's range |
| Search adstock half-life | 0 weeks | 0 to 1 | same-day effect |
After the test the brand search prior becomes the test estimate and
its standard error.

## 4. The test that can settle brand search
Method: pair noise, shrink by weeks, shrink by pairs, multiply by
2.8, convert to AED, and compare with break-even.
6 matched city pairs, 5 weeks, brand search switched off in the
treated cities. Weekly sales vary 12% in a city, matched-pair
correlation 0.85: pair log-ratio SD 0.12 x sqrt(2 x 0.15) = 0.066;
five weeks 0.029; six pairs 0.012. Minimum detectable lift 2.8 x
0.012 = 3.4%, about AED 23,500 a week on AED 700,000 weekly sales
in the treated cities.
Saving: AED 4.0 million / 52 x 30% (the treated cities' share) =
AED 23,077 a week. At 35% margin break-even loss = 23,077 / 0.35 =
AED 65,934 a week, 9.4% of sales, far above 3.4%, so the test can
decide the cut. Run outside Ramadan, Eid and sale weeks; choose
pairs apart from shared media markets; fix the decision rule first.

## 5. Note to the CFO (through the Account Manager)
"We cannot give a number by Friday that carries cause. The model
gives ranges, shown in the table; two channel figures are
confounded. We do not recommend moving AED 0.8 million on a
regression. A 5-week city test starts on <date>; it can detect a
3.4% change in sales, and the decision rule is fixed in advance."
