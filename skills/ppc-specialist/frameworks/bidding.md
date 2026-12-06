# Bidding strategies and learning

Verified: 2026-12-06

Use to pick a strategy, to decide whether a campaign has enough data,
and to decide whether to change something or wait.

## Google Smart Bidding

- Strategies: Target CPA and Target ROAS (named "Max conversions with
  Target CPA" and "Max conversion value with Target ROAS" before June
  2026; behaviour unchanged), plus Maximise conversions and Maximise
  conversion value without a target [S10].
- Google says to judge a strategy over periods with at least 30
  conversions, and 50 for ROAS evaluation [S10].
- Target CPA needs conversion tracking; plan to spend up to twice the
  average daily budget on a day; use the last 30 days' average CPA,
  adjusted for conversion delay, as the starting target [S11].
- Target ROAS history thresholds: Search and Shopping 15 conversions in
  30 days; Demand Gen 50 in 35 days (10 in the last 7) per campaign or
  100 in 35 days account-wide; values must be above zero [S12].
- Report values for four weeks or one to two conversion cycles before
  setting a ROAS target; after changing a target allow one to two
  cycles [S12].
- Learning status lasts at most 7 days and is triggered by a new or
  reactivated strategy, adding or removing campaigns, ad groups or
  keywords, a major conversion-goal change, or a new portfolio. Budget,
  target, creative and targeting edits do not trigger it [S13].
- Evaluate after two conversion cycles or two weeks, whichever is
  longer; avoid several target changes inside one cycle [unverified].

## Meta

- Learning ends usually after about 50 results in the week after the
  last significant edit [S2].
- Significant edits (reset learning): any targeting or creative
  change, optimisation event change, a new ad, a pause of 7 days or
  more, a bid strategy change [S4].
- "Learning limited" means the ad set is unlikely to reach 50 events;
  causes are small audience, low budget, low bid, auction overlap, a
  rare optimisation event and too many ads [S3].

## Other platforms

- TikTok: volatility falls after about 25 results or 7 days; 50
  conversions is the key signal to pass learning [unverified].
- LinkedIn: run at least 7 days; four or more creatives per ad set
  [unverified].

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
  for Demand Gen [S18]; use that as a floor for any automated
  campaign [judgment].
- Lowering a target repeatedly "to improve efficiency": each cut
  restarts the wait. Cut once, then hold two cycles.
