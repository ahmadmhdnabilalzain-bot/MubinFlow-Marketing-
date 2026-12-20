# Example: a gym's month, forecast, flag and bridge

Verified: 2026-12-14. Fictional business; invented figures that add up.

A gym in Sharjah, one package: no VAT line, sheet cost USD 119.78
(pricing is parked, so no price is shown).

## Day 10 forecast

Month-to-date actual USD 51.70. Naive: 51.70 / 10 x 30 = USD 155.10,
ratio 1.29: red. But the plan is front-loaded: the films run in days
1 to 8, and the sheet cost of the elapsed plan is USD 68.10. Phased:
51.70 + (119.78 - 68.10) x (51.70 / 68.10) = 51.70 + 39.23 = USD
90.93, ratio 0.76: green. Report the phased figure and say why the naive
one misleads ([forecast](forecast-and-anomalies.md)).

## A flag

The client's run costs, in USD: 4.1, 3.9, 4.0, 4.2, 3.8, 19.5, 4.0.
`flagAnomalies` flags only the 19.5 (score about 105; median 4.0,
MAD 0.1). The log shows five film attempts in one run: a retry
loop. The route is stopped, the loop fixed, and the extra cost goes
into the month as a one-off.

## Close and bridge

Actual cost USD 141.60: 21.82 over the sheet (18.2%). Parts: volume
8.17 (two posts the client added without a new order), yield 6.81,
rate 4.11 (a vendor price rose), usage 2.73, one-offs 0
([bridge](margin-bridge-and-dashboards.md)).
Next: a new order for added posts; the rate move logged; nothing
else.

## Non-expert version

Half way through the month the agency checks that it is on track,
looks for any day that cost far more than the rest, and at the end
writes a page: where the margin went and what happens next.

## Choosing
Use for a month forecast with part actuals; for a quote use a sheet.
Trap: forecasting from one month of actuals; wait for three.
