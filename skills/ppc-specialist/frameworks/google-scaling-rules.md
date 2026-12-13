# Google scaling and evaluation rules

Verified: 2026-12-10

Rules for reading and changing Performance Max, Demand Gen and Search
campaigns that use Smart Bidding. They come from Google's own guidance
[S807][S804][S806]; where a number is the agent's choice it is marked.
Google's figures are Google's data and prove nothing for one account.

## Before you judge a campaign

1. Learning: allow 1 to 2 weeks, up to 6 for complex set-ups or low
   volume, before major changes to Performance Max [S804]. No edits in the
   first learning window [S807].
2. Conversion delay: yesterday's numbers are incomplete when the average
   delay is 24 hours. Read 30 days, or the plan's conversion cycle, and
   skip the last days [S807].
3. Volatility: a campaign with 4 or 5 conversions a day swings more by
   chance than one with 100. Read trends, not single days [S807].
4. After any change, wait for 30 to 50 conversions before judging it
   (Google's evaluation guide, not a start rule); a creative change
   also re-opens policy review, about 24 to 48 hours [S807].

Done when the report states the dates read, the conversion lag and the
number of conversions behind each figure.

## Budget and target

- Budget at least 10 times the target CPA; a low budget is Google's most
  common reason a new Demand Gen campaign underperforms [S807][S808].
- A Demand Gen daily budget under USD 5 or the local equivalent is
  refused [S808]. At AED rates that is about AED 18; the practical floor
  is the 10 times rule, not the minimum [judgment].
- Demand Gen only: Target ROAS has a start condition of about 50
  conversions in 35 days [S807]; Target CPA states none. Other types:
  see the data minimums in [bidding](bidding.md) [judgment for the
  switch].
- Healthy delivery spends about 80% or less of the daily budget; a
  campaign that is consistently higher is budget-constrained [S807].
- Performance Max for leads: pick the goal nearest a sale that has at
  least 15 conversions in the last 30 days [S804]. That is a goal tip,
  not the Target ROAS entry rule (bidding file) [S4005].

## Change limits

- Move bids or targets by 5 to 10% a week, never more than 15% in one
  step [S807].
- Do not change the conversion goal on a live campaign; start a new
  campaign instead [S807].
- Send shallow goals as non-biddable secondary goals so the system learns
  faster on a deep primary goal [S807].
- Scaling raises marginal cost: each extra AED of budget buys the next
  best conversion, so average CPA rises as spend rises. Pair a budget
  rise with a tolerance for a higher CPA, stated in advance [S807].

## Structure

- Consolidate: one campaign per distinct goal, budget or target; use
  asset groups for themes [S806]. An ad group with many zero-conversion
  days over a week is merged into a broader one [S807].
- Use channel controls only for a reason. Google's advice is to run
  across all channels so the system finds the cheapest conversions
  [S807]. A vertical-only video for Shorts is a reason; "brand safety
  feeling" is not.

## Experiments

- Test one variable. Creatives, audiences, feeds and bid strategies can
  be tested; budget is the wrong variable to test [S826].
- Each arm needs at least 50 conversions for conversion bidding to show a
  result; the default split is 50/50 [S826]. End date: the longer of two
  conversion cycles or 4 weeks [judgment].
- Write the pass line before the start; step 8 of the
  [AI Max playbook](../playbooks/ai-max-and-search-automation.md) is the
  model.

## When the rules do not fit

- Under 30 conversions a month: the rules above cannot be met. Run
  Maximise conversions on a shallower goal, read weekly not daily, and
  say in the report that the sample is thin
  ([test sample arithmetic](test-sample-arithmetic.md)).
- A seasonal burst (Ramadan, White Friday, National Day) is shorter than
  the learning window: use the account's earlier peak as the guide and a
  fixed budget for the burst, not a new learning cycle [judgment].
