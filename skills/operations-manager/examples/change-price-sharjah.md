# Worked example: the price of the out-of-scope hours (Sharjah retail)

Parked under 4qq and 4qy (pricing is parked; no new orders): this is a record of
a cost method; its output is never shown to a client and never becomes a price.
Invented client, invented figures. Read it with "Measure the change" in
[scope and new orders](../playbooks/scope-and-change-orders.md).

**Case.** A Sharjah homeware retailer buys social content: 12 posts a
month, two revision rounds each. In November the log shows 96 hours. The
loaded hourly cost is AED 140. The account manager asks "what did the
extra work cost, and what should the order say".

## Step 1. Label every hour against the signed scope

- 50 hours, in scope: 12 posts, two revision rounds each (clause 2.1).
- 16 hours, in scope but over volume: posts 13 to 17 (clause 2.1 caps
  the month at 12).
- 30 hours, out of scope: Arabic and English versions of every post
  (not in 2.1) and two Eid banners (excluded, clause 4).

Each of the 96 hours has one label and one scope line. About a third
(30 of 96, 31 per cent) is out of scope.

## Step 2. Cost sheet and the owner's price

Out-of-scope cost = 30 x AED 140 + AED 450 of freelance Arabic
proofing = AED 4,650. The price of a new order is the owner's (4qr,
4ml): the owner sets AED 14,000 for the out-of-scope hours. The cost is
shown with the margin and is never the base of the price.

## Step 3. Over-volume hours, costed the same way

16 x AED 140 = AED 2,240 of cost; the owner sets AED 5,000. Over volume
is named apart from out of scope so the client sees the cap, not a
surcharge. The owner's total for the order is AED 19,000.

## The script's output

```
node scripts/change-price.mjs --rate 140 --in 50 --over 16 --out 30 \
  --extras 450 --price 19000
in scope: 50 h, not priced
out of scope: cost AED 4650
over volume: cost AED 2240
total: cost AED 6890, owner's price AED 19000, margin AED 12110
flag: none; cost is within half the price
contrast only: AED 6890 of cost was worked unpaid
```

## What goes to the account manager

The price of the order is the owner's AED 19,000 (AED 14,000 for the
out-of-scope hours and AED 5,000 for the over-volume hours), as a new order for
the account manager to carry to the client, paid first, with
no discount. The AED 6,890 of cost is the contrast: what the agency
carried with no order. It never sets the price. Without the owner's
price there is no order: "no price: the owner sets it". Hold any new
out-of-scope request until the order is signed.
