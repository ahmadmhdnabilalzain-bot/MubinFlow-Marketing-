# Worked example: the cost of the out-of-scope runs (Sharjah retail)

Parked under 4qq and 4qy (no price is set here; no change orders): a record of
a cost method; its output is never shown to a client and never becomes a price.
Invented client, invented figures. Read it with "Measure the change" in
[scope and new orders](../playbooks/scope-and-new-orders.md).

**Case.** A Sharjah homeware retailer buys social content: 12 posts a
month, 1 round of changes on each. In November the log shows 96 runs. Each
run costs AED 140 in model, maker and tool spend. The account manager asks "what
did the
extra work cost, and what should the order say".

## Step 1. Label every run against the signed scope

- 50 runs, in scope: 12 posts, 1 round of changes each (2.1).
- 16 runs, in scope but over volume: posts 13 to 17 (clause 2.1 caps
  the month at 12).
- 30 runs, out of scope: a LinkedIn version of every post (not in 2.1)
  and two Eid banners (excluded, clause 4).

Each of the 96 runs has one label and one scope line. About a third
(30 of 96, 31 per cent) is out of scope.

## Step 2. Cost sheet and the owner's price

Out-of-scope cost = 30 runs x AED 140 + AED 450 of Arabic proofing runs
= AED 4,650. The price of a new order is the owner's (4qr,
4ml): no price is set yet (5ca), so none is written here. The cost is
shown with the margin and is never the base of the price.

## Step 3. Over-volume runs, costed the same way

16 x AED 140 = AED 2,240 of cost. Over volume
is named apart from out of scope so the client sees the cap, not a
surcharge. The order's total is the owner's to set.

## The script's output

```
scripts/change-price.mjs --rate 140 --in 50 --over 16 --out 30 \
  --extras 450 --price <owner's price>
in scope: 50 runs, not priced
out of scope: cost AED 4650
over volume: cost AED 2240
total: cost AED 6890, owner's price: not set yet
contrast only: AED 6890 of cost was worked unpaid
```

## What goes to the account manager

While pricing is parked the account manager gets the runs and the
AED 6,890 of cost only; no price goes to the client. The cost is what the agency
carried with no order. Hold any new out-of-scope request until a new
order is paid.
