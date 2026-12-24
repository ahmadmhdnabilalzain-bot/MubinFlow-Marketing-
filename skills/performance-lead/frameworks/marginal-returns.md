# Marginal against average returns

Verified: 2026-12-14 (impression share and Target ROAS help read that day
[S15710][S15713]).

Use this when deciding where the next dirham goes. Do not use it
when a channel has fewer than about 30 conversions in the window you
are reading: the curve is noise. The 30 is the agency's own
cut-off [judgment], not a platform rule.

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
- Move money in steps of up to 20 per cent of a campaign's budget,
  once in 7 days at most, and never during the first learning period of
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

## Response curves by channel

Verified: 2026-12-10. Shapes are practice [judgment]; the evidence
column is what each channel can give you. Roles are in
[channel roles](channel-roles.md).

- **Search:** steep, then flat. A ceiling at query volume; the last
  dirham buys broad, low-intent queries. Evidence: lost share to
  budget, step method, holdout on brand terms. Read in 2 to 4 weeks.
- **Social prospecting:** gentle decline; saturation shows as rising
  frequency and falling new-customer share. Evidence: step method,
  platform lift study if the minimums are met. Read in 4 weeks.
- **Marketplace and retail media:** steep near the top of the results
  page; spend beyond the relevant queries buys the shopper who would
  have bought anyway. Evidence: paused-SKU test, total cost of sale
  ([retail media](../../ecommerce/SKILL.md)).
  Read in 14 days against the 14 before.
- **Quick commerce and grocer media:** unknown until the network shows
  sales for exposed against unexposed shoppers; assume a step cost
  (minimum commitment) and no curve [judgment]. Evidence: network
  report, if any, plus the five questions in
  [quick commerce](../../ecommerce/SKILL.md).
- **Out-of-home and screens** (advice only, 4vi): near-linear in faces and
  plays, with diminishing reach after the first weeks of a flight. No click, so
  evidence is a geo or time-based test and the play log
  ([measurement](../../uae-media-buying/SKILL.md)).
- **Connected TV:** reach grows fast, then repeats to the same
  households; frequency is the curve. Evidence: brand lift, with the
  minimum budget in the UAE media pack, and search volume in the
  weeks after.
- **Audio:** reach by station and daypart; below three spots a week
  per listener the plan buys presence only [judgment]. Evidence: call
  or code counts and a time-based test.
- **Creators** (advice only, not sold yet): each creator is a fixed fee
  with a variable result; the curve is across creators, not within one.
  Evidence: codes and links as a floor, plus search volume on the brand
  name.

Two rules follow. A channel with no click-based evidence is funded in
a step the client can wait for and read; it is not tuned weekly. A
channel whose evidence is only the seller's report is capped at the
test share ([allocation and pacing](allocation-and-pacing.md)).

## Reading the platform's own signals, read today

- Impression share is impressions over estimated eligible impressions,
  and only counts auctions where the ad was competitive, for example
  where it could have shown at twice its current bid; small shifts over
  time are not a signal to act on [S15713].
- Google says impression share shows whether more reach is available by
  raising bid or budget [S15713]. It does not say the extra reach pays:
  price it with the step method above.
- A strategy chasing a ROAS target may spend up to 2 times the average
  daily budget on a day, so one expensive day is not a marginal read
  [S15710]. Read weekly totals.
- A dash for impression share means too little data; wait 24 to 48
  hours before acting [S15713].
- Meridian fits response curves from history and says so as its second
  question; treat its curve as a hypothesis until a test calibrates it
  [S15709].

## Choosing

- Search with lost share to budget: step method, one 20 per cent raise
  for a full cycle. Does not fit: brand terms above 90 per cent share.
- Social prospecting: step method plus frequency and new-customer
  share. Near alternative: a lift study when the minimums are met.
- A channel under 30 conversions in the window: no curve; hold budget
  and run a longer window or a geo test.
- Large, multi-channel account with two years of weekly data: a mix
  model, calibrated. Does not fit: flat or recent spend.
- Seasonal peak: compare to the same weeks of last year, not to the
  prior month; the curve shifts with the auction.

## More traps

- Reading a raise made in the same week as a promotion.
- Stepping two campaigns that share an audience at once: the effect
  cannot be split.
- Using the platform's budget simulator as the answer, not the
  hypothesis.

## Is a mix model ready?

A mix model fits curves like these from history. Run the test before
anyone promises one. Done when every line below passes; one failure
means do not build one.

1. **Data length:** at least two years of weekly data at geo level, or
   three years if national or monthly; Meta's Robyn asks for two years
   weekly, four to five if monthly. Rules and sources are in
   [incrementality](../../measurement/SKILL.md) (method 6).
2. **Spend variation:** every channel in the model has weeks of clearly
   different spend, not a flat line. Check: the spread between a
   channel's lowest and highest quartile of weekly spend is at least
   a factor of two [judgment]. A channel that never moved cannot be
   separated from the baseline.
3. **Moving channels:** no more than about one variable per ten
   observations [judgment, matching Robyn's rule in the same file].
4. **Clean outcome:** one series of orders or qualified leads, with
   tracking breaks and stock-outs marked.
5. **Calibration:** at least one holdout or geo test per big channel
   to anchor the model
   ([measurement governance](../playbooks/measurement-governance.md)).

If it fails, the plan is the step method and the holdouts above. Name
the tool in incrementality (Meridian, Robyn) only after the test passes.
