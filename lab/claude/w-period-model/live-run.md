# Live run: w-period-model (LEDGER 4nr)

Run on 2026-12-17 with the real sign-up flow, the real in-memory
store and provider, the real payment gate and the real sizing rule.
Command: `node --import tsx packages/signup/scripts/live-period.ts`

```
1 signed up: {"client":"rimal-cafe-8911e7","order":"rimal-cafe-8911e7-2026-12-20-45d"}
2 chosen period: {"period":{"start":"2026-12-20","end":"2027-02-02","days":45},"key":"2026-12-20-45d","days":45}
2 order lines: ["content picture post on instagram x19","content reel on instagram, 15 seconds x12","boosting Boosting of published pieces x1","service SEO, GEO, AEO, AIO and SXO x1"]
3 gate before payment: unpaid
4 payment call-back: {"ok":true,"applied":true}
5 gate on 2026-12-20: open by payment
5 gate on 2027-01-15: open by payment
5 gate on 2027-02-02: open by payment
5 gate on 2027-02-03: no-order
5 gate on 2026-12-19: no-order
6 period of a day: 2026-12-20-45d
7 sizing 45 days (the period): {"days":45,"askedPieces":395,"asked":["49 x short-video","280 x image","66 x carousel"],"oneWeekOfIt":{"days":7,"budget":"700.00","pieces":["7 x short-video","43 x image","10 x carousel"]}}
7 sizing 30 days asked, for comparison: {"days":30,"askedPieces":395,"asked":["49 x short-video","280 x image","66 x carousel"],"oneWeekOfIt":{"days":7,"budget":"1050.00","pieces":["11 x short-video","65 x image","15 x carousel"]}}
```
