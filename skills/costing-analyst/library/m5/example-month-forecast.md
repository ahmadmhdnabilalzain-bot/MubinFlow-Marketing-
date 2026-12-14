# Example: a gym's month, forecast, flag and bridge

Verified: 2026-12-14. Fictional business; invented figures that add up.

A gym in Sharjah, one package: price AED 2,200 excluding VAT, sheet
cost AED 439.89 (USD 119.78).

## Day 10 forecast

Month-to-date actual AED 190. Naive: 190 / 10 x 30 = AED 570, ratio
1.30: red. But the plan is front-loaded: the films run in days 1 to
8, and the sheet cost of the elapsed plan is AED 250. Phased:
190 + (439.89 - 250) x (190 / 250) = 190 + 144.32 = AED 334.32,
ratio 0.76: green. Report the phased figure and say why the naive
one misleads ([forecast](forecast-and-anomalies.md)).

## A flag

The client's run costs, in USD: 4.1, 3.9, 4.0, 4.2, 3.8, 19.5, 4.0.
`flagAnomalies` flags only the 19.5 (score about 105; median 4.0,
MAD 0.1). The log shows five film attempts in one run: a retry
loop. The route is stopped, the loop fixed, and the extra cost goes
into the month as a one-off.

## Close and bridge

Actual cost AED 520.00: 80.11 over the sheet. Parts: volume 30.00 (two
posts the client added without a change order), yield 25.00, rate
15.11 (a vendor price rose), usage 10.00, one-offs 0. Margin 76.4%
against 80.0% planned ([bridge](margin-bridge-and-dashboards.md)).
Next: a change order for added posts; the rate move logged; nothing
else.

## Non-expert version

Half way through the month the agency checks that it is on track,
looks for any day that cost far more than the rest, and at the end
writes a page: where the margin went and what happens next.

## Choosing
Use for a month forecast with part actuals; for a quote use a sheet.
Trap: forecasting from one month of actuals; wait for three.
