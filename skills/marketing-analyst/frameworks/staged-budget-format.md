Verified: 2026-12-11.

# Framework: staged test budget format

Client: <name>. Budget in question: AED <total>. Date: <YYYY-MM-DD>.

## Break-even (set before the test)
Average order AED <a> x contribution margin <m> = AED <break-even>
per order. Break-even ROAS = 1 / margin = <x>.

## Evidence so far (shop orders)
| Arm | Spend (AED) | Shop orders | Cost per order | Exact range |
|---|---|---|---|---|
Range of cost per order: spend / upper end to spend / lower end.
Difference between arms: <points>, interval <low to high>, p <value>.
Read: proven | unproven. Clicks per arm to settle: <n>, cost AED <x>.

## Stages
| Stage | Spend (AED) | Weeks | Stop-loss | Gate to release the next |
|---|---|---|---|---|
| Spent so far | <s> | | sunk | |
Total at risk = spent so far <s> + next stage <n> = AED <x>, <y>% of
the budget.
Early stop: at <point>, stop if the exact upper limit of orders is
below spend / break-even cost (<spend> / <break-even> = <n>).

## What is not known
Repeat rate: <ask>. Refund rate: <ask>. Owner: <name>.

## Weekly report (five metrics, from shop orders)
Spend, orders, revenue ex VAT, cost per order, break-even per order.

## Decision
The owner decides spend. Recommendation: <one line>.
