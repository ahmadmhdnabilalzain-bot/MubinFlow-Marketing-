# Example: a 13-week cash view for Bayt Studio

Verified: 2026-12-14

An invented Dubai agency with no staff. AED thousands. Opening cash 180.
Generation use (model, picture, film, voice, hosting) 95 a month, paid
in weeks 1, 5, 9 and 13; supplier invoices 22 in weeks 1, 5, 9, 13;
subscriptions 12 in weeks 2, 6, 10; a tax bill of 38 in week 4 and
week 12; packages of 60 arrive in weeks 2, 6
and 10 and of 45 in weeks 5 and 9; one card payout of 90 is expected in
week 5 but arrives 15 days late, so week 7.

## Plan file

The script reads this JSON; it was run on 2026-12-14 with
`node scripts/cash-13-week.mjs plan.json`:

```json
{"opening":180,"floor":50,"weeks":[
{"in":0,"out":117},{"in":60,"out":12},{"in":0,"out":0},
{"in":0,"out":38},{"in":45,"out":117},{"in":60,"out":12},
{"in":90,"out":0},{"in":0,"out":0},{"in":45,"out":117},
{"in":60,"out":12},{"in":0,"out":0},{"in":0,"out":38},
{"in":0,"out":117}]}
```

Output (last line): `FLOOR BREACH week 5: lowest -40 in week 13, gap
90`. Week 5 closes at 1 against a floor of 50, because the card
payout reaches the bank in week 7, not week 5. Week 13 closes at -40.

## What the managing director decides

The week-5 breach is a timing gap (the payout is late), the week-13
shortfall is structural: after week 10 no receipts are planned. Order
of action: chase the card processor on day 1; delay the planned tool
spend; ask a supplier for 14 days in week 5. Then
close the week-13 gap of 90 with a new package or a credit line (which
needs the owner) from
[banking](banking-and-credit.md) before week 12.

The floor of 50 is this example's chosen figure, below the starting rule
of one month of costs.

Method: [13-week cash model](cash-model.md).
