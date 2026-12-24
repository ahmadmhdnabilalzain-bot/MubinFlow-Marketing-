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

## How to fill the format (method, run 2026-12-14)
1. **Break-even first.** Contribution per order is average order times
   margin; break-even ROAS is one over the margin. A client with a 40
   per cent margin needs a ROAS of 2.5 before any profit. The margin is
   "not known" until the client states it; never assume it.
2. **Exact range per arm.** For orders out of clicks use an exact or
   Wilson interval for the order rate; NIST's handbook names the Wilson
   method, recommended in the literature it cites [S14129]. Run today
   with a short `node` script (exact method): 12 orders from 1,500 clicks
   is a rate of 0.41 to 1.39 per cent, or about 6.2 to 20.9 orders per
   1,500 clicks. At AED 3,000 spend the cost per order sits between
   about AED 144 and AED 484, a range too wide to call either way. Say
   so in "Read: unproven".
3. **Release the next stage by a gate**, not by the calendar: the gate
   is stated as an interval limit ("lower end of cost per order below
   break-even") before the stage starts.
4. **Early stop.** If the upper end of the order interval times
   break-even cost per order is below spend, stop; the page states the
   arithmetic.
5. **Total at risk** is the spent amount plus the next stage, in AED and
   as a share of the budget; the spent amount is sunk and never argues
   for the next stage.

## Decision rules
1. The owner decides spend; the note carries one recommendation line.
2. Report orders from the shop or booking system, not platform
   conversions.
3. Never release a stage on a platform ROAS.
4. If the budget is under about three times the cost of one reliable
   read, run a smaller test or skip the test `[judgment]`.
5. Unknowns (repeat and refund rates) are listed with an owner and a
   date.

## Traps
- Quoting a point cost per order from a dozen orders.
- Treating spend already made as a reason to continue.
- Using revenue with VAT against a margin that excludes it.
- Calling a gap proven because one arm is larger.
- A stop-loss moved after the test starts.

## Choosing
- Staged release: fits an unproven channel with a budget to protect; a
  flat plan fits a proven channel with stable cost per order.
- Wilson or exact interval: fits small counts; a normal approximation
  fits large ones.
- Two-arm comparison: fits a creative or audience question; a
  single-arm test against break-even fits a first test of a channel.
Choose by how much is unknown and how much can be lost.

Sources: [S14129], [S98].
