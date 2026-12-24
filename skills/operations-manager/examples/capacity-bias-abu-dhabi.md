# Worked example: the estimating-bias check (Najma Design, Abu Dhabi)

Invented agency, invented figures. Use it with
[capacity planning](../playbooks/capacity-planning.md), step 3a.

**Case.** Najma Design has four weeks of December peak. Four designers
give 320 available hours after leave, meetings and admin. The plan
sums to 236 estimated hours. A new retail client wants the work added
and asks "can we take this client". The load plan looks fine: 73.8
per cent.

## Step 1. Ratios from finished work

Ten finished tasks, estimate then actual hours:
6:8, 4:5.5, 8:9, 5:7, 3:3, 10:11, 4:5, 6:8.5, 5:5, 7:7.5.
The social carousels (6:8, 4:5.5, 5:7, 4:5, 6:8.5) all ran long; the
other five ran near their estimate.

Mean ratio 1.21, 85th percentile 1.40, n = 10. Both are written down.

## Step 2. Three loads (the script's output)

```
scripts/capacity-check.mjs --available 320 --planned 236 \
  --pairs 6:8,4:5.5,8:9,5:7,3:3,10:11,4:5,6:8.5,5:5,7:7.5
n 10  mean ratio 1.21  85th percentile 1.4
estimate: 236 h, load 73.75%, gap to 80%: -20 h, wait factor 2.81
mean: 285.56 h, load 89.24%, gap to 80%: 29.56 h, wait factor 8.29
p85: 330.4 h, load 103.25%, gap to 80%: 74.4 h, growing
```

As estimated the team has 20 hours spare. On the mean ratio it is 29.6
hours over the 80 per cent line. At the 85th percentile it is over 100
per cent: the backlog grows.

## Step 3. Fix the bias

Carousels overrun by 1.35 on average (n = 5). New standard estimate
for one carousel: 6 hours where the old rule said 4.5. Read date:
the first working day of next month, comparing estimate with actual
for every carousel finished. The check goes in the change log.

## Step 4. The queue effect

At 89 per cent the wait factor is 8.3 service times; at 74 per cent
it was 2.8. Waiting triples for a 15-point rise in load, and at or
above 100 per cent it has no upper limit. The plan target stays at 80
per cent.

## Cover, priced as the pack prices it

The gap on the mean ratio is 29.6 hours. About 30 hours of drafting go to more
agent runs, at model cost only [judgment]; the lead reviews 15 per cent of it,
4.5 hours. The new client's own work is priced at the owner's fixed price
(4ml), with no discount. Spend inside an order's own budget is the Managing
Director's; any other is the owner's. Without cover, say the new date and do
not sign the proposal.
