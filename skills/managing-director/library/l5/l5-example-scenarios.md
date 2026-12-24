# Example: scenario stress for Al Reem Creative

Verified: 2026-12-14

An invented Abu Dhabi agency with five clients (AED 190,000 per period
billed), AED 125,000 fixed cost, 8 percent variable cost, AED 9,000 a
month in model and tool cost, AED 240,000 cash, and a floor of 1.5
months of fixed cost plus model cost (AED 201,000). Plan file:

```json
{"cash":240000,"clients":{"A":70000,"B":45000,"C":30000,"D":25000,
"E":20000},"fixed":125000,"variablePct":0.08,"modelCost":9000,
"floorMonths":1.5,"scenarios":[{"name":"base"},
{"name":"lose A in month 4","lose":["A"],"atMonth":4},
{"name":"model price up 40%","modelCostFactor":1.4,"atMonth":2},
{"name":"all clients pay 60 days late","collectionDelayMonths":2,
"atMonth":3}]}
```

Apply by reading `scripts/scenario-stress.mjs plan.json` on 14 December
2026:

```
base: lowest 240000 in month 0, never negative, ok
lose A in month 4: lowest 150000 in month 12, never negative, BELOW FLOOR
model price up 40%: lowest 240000 in month 0, never negative, ok
all clients pay 60 days late: lowest 53600 in month 4, never negative,
BELOW FLOOR
```

Reading it. Losing client A (37 percent of billings) never empties the
cash in 12 months but takes it under the floor in month 10:
the agency would be in a thin position, not out of money. Late payment
is the sharper case: cash falls to AED 53,600 in month 4 and recovers
only when collections catch up. A 40 percent rise in model cost does
not move the floor: model cost is small here.

Actions agreed: cap any client at 25 percent of billings (A is 37, so
two new packages are the priority); invoice the full amount in advance for new
work (no deposit); ask the owner for an overdraft line of one month's fixed
cost before it is needed; scorecard line "receivables over 45 days". The model
price case needs a vendor-switch rule only if model cost passes 10
percent of fixed cost.

Not tested here: tax, VAT, media pass-through. A serious case goes to
the 13-week model.
