# Marginal against average returns

Use this when deciding where the next dirham goes. Do not use it
when a channel has fewer than about 30 conversions in the window you
are reading [judgment]: the curve is noise.

## The idea

Average ROAS is total return divided by total spend. Marginal ROAS is
the extra return from the last slice of spend. As a channel spends
more it buys less qualified demand per dirham, so the marginal figure
falls below the average. Budget is best placed when the marginal
cost of an extra customer is equal across channels (and every one of
them is below the allowable CPA).

Average ROAS answers "has this channel paid so far". Marginal ROAS
answers "should I add money". Confusing them is the most common
allocation error in agency reports.

## How to estimate marginal return

1. **Spend-step method.** Raise or lower a campaign's budget by
   20 per cent, hold everything else steady for a full conversion
   cycle, and divide the change in conversions (or value) by the
   change in spend. Done when you have two steps in the same
   direction or a step and its reversal.
2. **Impression-share and lost-share read.** On Search, rising spend
   buys the lowest-intent queries last. If lost impression share to
   budget is high and the incremental queries are generic, expect a
   marginal CPA well above average.
3. **Bid-simulator and budget-simulator read.** Use the platform's
   own estimate as a hypothesis, then verify with method 1; the
   simulator is the platform grading itself.
4. **Cost per incremental conversion from a holdout.** Incremental
   CPA = spend / conversions the test group produced above control.
   This is the gold standard and is used for big decisions
   ([measurement governance](../playbooks/measurement-governance.md)).

## Worked example: Rimal Roastery

Meta prospecting spends AED 14,000 and the platform reports AED 42,000
revenue (claimed ROAS 3.0, deflated by 1.41 to 2.13). The founder raises it
to AED 16,800 (+20 per cent). The reconciled revenue for the next
conversion cycle rises from AED 29,800 to AED 32,200: +AED 2,400
for +AED 2,800, a marginal ROAS of 0.86.

Break-even is 2.58 ([unit economics](unit-economics.md)). The marginal
dirham loses money even though the average still looks healthy.
Decision: return to AED 14,000 and put the AED 2,800 into the channel
whose last step returned above 2.58 (here Google Shopping at 3.1).

## Rules

- Compare channels by their marginal return, never their average.
- Move money in steps of 15 to 25 per cent of a campaign's budget,
  at most once a week, and never during the first learning period of
  an automated strategy ([automation governance](automation-governance.md)).
- When two channels have marginal returns within 15 per cent of each
  other, stop moving money; the estimate error is larger than the
  gain [judgment].
- Stop adding spend when marginal return falls below break-even,
  even if the average is far above target.

## Signs of diminishing returns

- Cost per conversion rises faster than spend for two straight weeks.
- Frequency on a prospecting audience climbs while reach flattens.
- Share of new customers falls and the account re-reaches past buyers.
- Search lost share to budget is falling because queries are widening
  into low-intent terms.
- Click-through rate falls on stable creative.

Two or more signs together mean saturation of the current audience or
creative, not a need for more money. Fix creative or audience first
([creative as the lever](creative-lever.md)).

## When the standard method is wrong

- Brand search has the best average and a near-zero marginal return
  once impression share is above 90 per cent; extra budget buys
  nothing.
- Capacity-bound clients: when jobs cannot be delivered, marginal
  value is negative regardless of CPA.
- New channels need a learning budget; judge them on the step method
  after the learning period, not on week one.
