# Bidding strategies and learning

Verified: 2026-12-06

Use to pick a strategy, to decide whether a campaign has enough data,
and to decide whether to change something or wait.

## Home: learning volumes and bidding behaviour

This file is the one place that states how many results each platform's
bidding needs and how long learning lasts. Other files name it. Each
figure was read on the platform's own page on 2026-12-06 (sources
below); platforms revise them, so re-check before quoting a client.

- Google: judge a strategy over periods with at least 30 conversions,
  and 50 for return-based strategies [S16]. Learning status lasts
  at most 7 days [S19].
- Google Demand Gen return bidding: 50 conversions in 35 days (10 in
  the last 7) per campaign, or 100 in 35 days account-wide [S18].
- Meta: learning ends after about 50 results in the week after the last
  significant edit [S2].
- TikTok: volatility falls after about 25 results or 7 days [S75][S4003];
  the page gives no 50-conversion figure (read 2026-12-13).
- Snapchat: plan for 25 results a week; below that, optimise one step
  higher in the funnel (50 is an unverified higher mark, not a gate)
  [judgment].
- LinkedIn: run at least 7 days with four or more creatives per ad set
  [S61].
- Rule for this agency: a campaign or ad set that cannot reach its
  platform's volume in the window is merged or moved to a more frequent
  event ([structure](structure.md)).

## Google Smart Bidding

- Strategies: Target CPA and Target ROAS (named "Max conversions with
  Target CPA" and "Max conversion value with Target ROAS" before June
  2026; behaviour unchanged), plus Maximise conversions and Maximise
  conversion value without a target [S16].
- Google says to judge a strategy over periods with at least 30
  conversions, and 50 for ROAS evaluation [S16].
- Target CPA needs conversion tracking; plan to spend up to twice the
  average daily budget on a day; use the last 30 days' average CPA,
  adjusted for conversion delay, as the starting target [S17].
- Target ROAS history thresholds: Search and Shopping 15 conversions in
  30 days; Demand Gen 50 in 35 days (10 in the last 7) per campaign or
  100 in 35 days account-wide; values must be above zero [S18].
- Report values for four weeks or one to two conversion cycles before
  setting a ROAS target; after changing a target allow one to two
  cycles [S18].
- Learning status lasts at most 7 days and is triggered by a new or
  reactivated strategy, adding or removing campaigns, ad groups or
  keywords, a major conversion-goal change, or a new portfolio. Budget,
  target, creative and targeting edits do not trigger it [S19].
- Evaluate after two conversion cycles or two weeks, whichever is
  longer; avoid several target changes inside one cycle [S20].

## Budget-limited campaigns since 17 August 2026

- Target CPA and Target ROAS campaigns limited by budget now bid toward
  the stated target, not past it; the rollout finished 27 August 2026
  [S118][S119]. Where a target sat above actual cost, delivery moves up to
  it; spend still obeys the budget [S119].
- Do this each month for such campaigns: compare target with the last 28
  days' actual, and choose one of: keep the target and raise the budget;
  lower the target to actual; or move to Maximise conversions [S118].
  Set the target from [break-even](break-even.md) [judgment].
- Google does not edit targets or budgets for you [S119].

## Meta

- Significant edits (reset learning): any targeting or creative
  change, optimisation event change, a new ad, a pause of 7 days or
  more, a bid strategy change [S4].
- "Learning limited" means the ad set is unlikely to reach the learning
  volume above; causes are small audience, low budget, low bid, auction
  overlap, a rare optimisation event and too many ads [S3].

- Strategy choice and the cost, bid cap and ROAS goal rules are in
  [Meta bids and budgets](meta-bid-and-budget.md): highest volume first,
  a cost goal once the cost is stable, bid cap only with a tested
  conversion rate, ROAS goal only with value optimisation. Meta suggests
  50 to 100 or more weekly conversions for goal-based bids [S146].
- CPC and CPM are billing, not goals: judge on cost per result, and use
  reach buying only when reach is the plan ([auction](auction.md)).

## Other platforms

- TikTok and LinkedIn: see the volumes at the top of this file.

## Choosing a strategy

1. Under 15 conversions a month in the campaign: use Maximise
   conversions with no target (or manual clicks on tiny Search
   accounts), and a conversion that happens more often (a booked call
   rather than a closed sale) [judgment].
2. 15 to 30 a month: Maximise conversions; add a target only when the
   30-day CPA is stable within about 20% [judgment].
3. 30 or more a month and values that differ: add Target ROAS.
4. Set targets from break-even ([break-even](break-even.md)), not from
   the platform's suggestion.
5. Leads of unequal quality: import offline outcomes first
   ([signals](conversion-signals.md)), then optimise to them.

## Change or wait

- Wait when the campaign is inside its learning period, has fewer
  than 30 conversions in the window, or the last change was under two
  conversion cycles ago.
- Change when a rule is breached for a full cycle: spend over plan,
  CPA above 130% of target after 30 conversions [judgment], or
  tracking broke.
- Never stack two changes of the same class in one cycle.
- Conversion cycle = typical lag from click to conversion, read from
  the conversion-lag report. A 3-day cycle means a 6-day wait.

## Pitfalls

- Target set below the achievable CPA: delivery shrinks. Raise the
  target first; do not remove it and refill budget.
- Budget too small for the target: Google advises 10 times target CPA
  for Demand Gen [S30]; use that as a floor for automated Google and
  TikTok campaigns [judgment]. A Meta ad set needs about 7.1 times the
  target cost per result a day (about 50 results a week) [S2].
- Lowering a target repeatedly "to improve efficiency": each cut
  restarts the wait. Cut once, then hold two cycles.
