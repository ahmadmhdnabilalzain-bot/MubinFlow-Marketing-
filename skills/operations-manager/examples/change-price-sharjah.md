# Worked example: the price of the out-of-scope hours (Sharjah retail)

Invented client, invented figures. Use it with step 6 of "Price the
change" in
[scope and change orders](../playbooks/scope-and-change-orders.md).

**Case.** A Sharjah homeware retailer buys social content: 12 posts a
month, one free revision each. In November the log shows 96 hours. The
loaded hourly cost is AED 140. The account manager asks "what did the
extra work cost, and what should the order say".

## Step 1. Label every hour against the signed scope

- 50 hours, in scope: 12 posts, one revision each (clause 2.1).
- 16 hours, in scope but over volume: posts 13 to 17 (clause 2.1 caps
  the month at 12).
- 30 hours, out of scope: Arabic and English versions of every post
  (not in 2.1) and two Eid banners (excluded, clause 4).

Each of the 96 hours has one label and one scope line. About a third
(30 of 96, 31 per cent) is out of scope.

## Step 2. Cost sheet and price

Out-of-scope cost = 30 x AED 140 + AED 450 of freelance Arabic
proofing = AED 4,650. Price = AED 4,650 x 5 = AED 23,250 (4ch).

## Step 3. Over-volume hours, priced the same way

16 x AED 140 = AED 2,240 of cost; price AED 11,200. Over volume is
named apart from out of scope so the client sees the cap, not a
surcharge.

## The script's output

```
node scripts/change-price.mjs --rate 140 --in 50 --over 16 --out 30 \
  --extras 450
in scope: 50 h, not priced
out of scope: cost AED 4650, price AED 23250
over volume: cost AED 2240, price AED 11200
total: cost AED 6890, price AED 34450
contrast only: AED 6890 of cost was worked unpaid
```

## What goes to the account manager

The price of the out-of-scope hours is AED 23,250, and of the
over-volume hours AED 11,200, AED 34,450 together, as a change order
for the account manager to carry to the client, paid first, with no
discount. The AED 6,890 of cost is the contrast: what the agency
carried at cost with no order. It is never the price. Hold any new
out-of-scope request until the order is signed.
