# Governing platform automation

Verified: 2026-12-13. The learning-phase volumes and bidding behaviour
of the platforms are kept in the bidding file of the PPC specialist
pack; the figures below are the ones this role needs to judge a plan,
and where that file differs, its values win. Use this when a specialist
proposes or changes an automated bidding strategy, Performance Max,
Advantage-style campaigns or any platform recommendation. Automation is a tool
you constrain and audit, not a setting you trust or avoid.

## When to accept automation

Accept an automated bidding strategy when all hold:

1. Conversion tracking is verified and counts what the client wants
   (qualified leads or delivered orders, not page views)
   ([launch-readiness gate](../playbooks/launch-readiness-gate.md)).
2. There is enough conversion data. Two Google figures answer two
   questions, so keep them apart (read 2026-12-13):
   - To turn the strategy on: Target ROAS on Search and Shopping
     needs at least 15 conversions in the past 30 days at the
     conversion-tracking level [S5][S4002]. Other types differ: Demand
     Gen 50 in 35 days (10 in the last 7) or 100 account-wide; Video
     action 30 in 30 days [S4002]. Page-listed per type; read it.
   - To judge whether it works (an evaluation guide, not a start
     condition): Google's page says to measure "over longer time
     periods that have at least 30 conversions, such as a month or
     longer (50 conversions for Target ROAS)" [S4001]; the Target
     CPA page says "the last 30 days, including at least 30
     conversions" [S4003]. Retrieved 2026-12-13. Never quote these
     as the minimum to run a strategy.
   - Meta: a learning phase ends at about 50 results in the week
     after the last significant edit [S4004]. TikTok: volatility
     falls after about 25 results or 7 days; it gives no 50
     [S4005].
3. The budget can feed it: on Meta about 7.1 times the target cost a
   day (about 50 results a week); on TikTok and Google, 10 times where
   the platform page gives it [judgment].
4. The conversion value is meaningful (lead value tied to sales
   outcomes) or the goal is plain volume at a CPA cap.

If any fail, stay on a simpler strategy and fix the cause first.

## How to constrain it

- **Targets:** set the target CPA or ROAS from allowable CPA and
  break-even ([unit economics](unit-economics.md)), not from last
  month's result. Move a target or bid at most 15 per cent per change
  and not more than once a learning period [judgment].
- **Budget:** per-campaign caps; no shared budgets across campaigns
  with different roles.
- **Brand control:** brand exclusions or negatives on automated
  campaigns that reach Search [S8].
- **Inventory control:** use the channel performance report to see
  where Performance Max spends and exclude placements that waste
  budget [S22].
- **Geography and language:** one campaign per language or market
  when the offer differs ([UAE angle](../uae.md)).
- **Quality signal:** upload sales outcomes so the strategy learns
  what a good lead is ([lead quality loop](../playbooks/lead-quality-loop.md)).
  Google steers new users toward enhanced conversions for leads for
  offline data [S6].

## What to check each week

- Search terms or placement report: share of spend on irrelevant or
  brand queries.
- Conversion quality: the qualified rate of leads from the campaign.
- Spend against plan and against the daily and monthly limits
  ([allocation and pacing](allocation-and-pacing.md)).
- Learning status and the change log: any edit that resets learning
  in the last 7 days.
- Auto-applied recommendations: confirm none was applied unseen.

## Platform recommendations

Treat every in-platform recommendation as a sales suggestion that may
also be a good one: apply only those that pass your own test
([platform representative advice](platform-rep-advice.md)). Switch
off auto-apply for budgets, keywords and bids.

## Blend the machine with your own filters

Let the system find reach; keep what only you know. Keep manual
exclusions, customer-list suppression and warm lists as separate
lines; keep a manual-interest or narrow control for a planned
head-to-head test with a written pass rule (the automated audience
wins if cost per qualified result is lower on equal budget for two
reads) [judgment]. Judge any automated audience on conversion
quality, never on click volume. Audience controls (age floor,
locations, languages, exclusions) stay as hard limits where the
platform offers them [S35].

## Automated rules: allowed shapes

A platform rule may pause an ad above a cost ceiling or step a budget
up after a sustained return. Write every rule with: the metric and
window, the cap on one action (no budget step above 20 per cent), a
daily action limit of one, a floor and ceiling the rule cannot pass,
an alert through `packages/watch` to the client's named contact, and
the owner. A rule never changes a budget
inside the learning window and never lifts spend above the signed
envelope.

## Learning-phase discipline

- Do not edit budgets by more than about 20 per cent, change targets,
  swap creative wholesale or switch the optimisation event inside the
  learning window; a significant edit restarts it [S4004].
- Batch changes: one edit day a week per campaign.
- If a campaign never exits learning, the cause is almost always too
  little conversion volume per ad set; consolidate, do not split.

## What sends a campaign back into learning

Name the platform; the causes differ.

1. Meta [S40102]: any change to targeting, to ad creative or to the
   optimisation event; a new ad in the ad set; the bid strategy; an
   ad set paused for 7 days or longer (it re-enters on unpausing).
   "May restart", by size of change: budget amount, cost or ROAS
   goal, bid control, ad set spending limit. Meta's own case: $100 to
   $101 is unlikely to restart it; $100 to $1000 may.
2. Google [S40103]: a new or reactivated strategy; campaigns, ad
   groups or keywords added to or removed from it; a significant
   change in conversion goals. Budget, target, creative and targeting
   edits do not (it "never lasts more than 7 days").
3. Check: before any edit, list which cause it matches; if it is a
   Meta cause, batch it with the others on the one edit day.

## When the standard move is wrong

Automation is the wrong tool when: conversions are fewer than about
15 a month per campaign; the product is capacity-bound and demand
must be throttled; the business changes offer weekly; or tracking
cannot be made trustworthy. Use manual or capped bids, tight match
types and a daily `packages/watch` read of spend instead.

## Fully automated campaign types, on any platform

Verified: 2026-12-10. Applies to any campaign type where the platform
picks audience, placement, creative or budget split itself: Meta
Advantage+ end-to-end, Google Performance Max and AI Max, TikTok GMV
Max, marketplace auto campaigns and whatever follows. The controls
are the same; the platform's name is not the rule.

### What Meta has said

- Meta's chief executive described the aim on the third-quarter 2025
  earnings call: an advertiser gives a business objective and a card
  or bank account, and the system works out everything else, including
  creative and who to reach [S26].
- Meta reports the annual revenue run-rate through its end-to-end
  automated tools at USD 60 billion in that call and over USD 75
  billion in the second-quarter 2026 call [S26][S27].
- The date "end of 2026" for fully automated creation and targeting
  comes from a press report of June 2025 citing sources, not from a
  Meta statement we could open; four earnings call transcripts
  (third quarter 2025 to second quarter 2026) carry no such date
  [S26][S27]. Treat the date as `[unverified]` and plan on the
  direction: more automation each quarter, controls moving to the
  account level.

### The five controls, set before spend

1. **Spend cap:** a daily and a monthly cap per automated campaign,
   written in the plan. Start at no more than 15 per cent of the
   channel's budget until it beats the manual benchmark for two
   conversion cycles [judgment]. A cap is set where the platform
   allows one; where it does not (budget "optimised" across the
   account), the cap is a pacing check: act at 1.10 of plan.
2. **Floor and ceiling on result:** a stop-loss in CPA or ROAS from
   [unit economics](unit-economics.md), written before launch.
3. **Exclusions kept:** brand terms, placements, audiences and
   countries the client excludes, set at account level where the
   platform allows it.
4. **Change log:** one line per change: date, who, what, why, the
   setting before, and the reversal condition. Platform-made changes
   (auto-applied recommendations, creative the system generated or
   altered) go in the same log. A campaign with no log entry for a
   change it shows has been changed unseen: switch auto-apply off.
5. **Creative approval:** machine-generated or altered creative is
   the client's public claim. It waits for the release the client has
   given; claims in regulated sectors wait for approval on record
   ([compliance](../../compliance/SKILL.md)).

### Rollback rule

Roll back to the last manual or simpler setup when any holds:

- Qualified leads or delivered orders fall more than 25 per cent below
  the benchmark for two weeks, after learning has ended [judgment].
- Spend exceeds the cap, or a daily figure runs more than twice the
  daily budget twice in a week.
- Reported return rises while blended revenue does not
  ([blended against platform](blended-vs-platform.md)).
- The system uses a placement, claim or audience the client excluded.

Rollback keeps the old campaign paused, not deleted, so it can restart
within the day. The channel owner stops it; the Performance Lead
orders it ([risk controls](risk-controls.md)). Re-entry needs a new
test, not a hunch.

### When the standard move is wrong

On a small budget (under about AED 15,000 a month on the channel)
a fully automated type is often the only one with enough data to
learn; cap it and let it run, and judge on blended numbers. Do not
split a small budget across two automated types.

## Bid strategy statuses, read 2026-12-14 [S15717][S15718]

- The learning-phase discipline above is the other platform's rule [S4004];
  Google's own page differs, as below. Name the platform in every plan.
- Learning never lasts more than 7 days and appears only after a new or
  reactivated strategy, a change in the campaigns, ad groups or keywords
  attached, or a significant change in the conversion goals [S15717].
  Changes to budgets, targets, creatives or targeting (location, audience)
  never remove history or trigger it [S15717]: do not blame a learning
  period for a drop after a budget or target edit.
- Limited names the cause: inventory (search volume), bid limits (for
  example 95 per cent of spend held back by the maximum bid), budget, or
  bidding strategy [S15717]. Read the cause before touching anything:
  inventory needs wider targeting; bid limits need a looser cap; budget
  needs money or a smaller scope [S15717].
- Misconfigured: a Maximize strategy sharing a budget with campaigns on a
  different strategy; put all campaigns on one portfolio strategy or end
  the shared budget [S15717].
- Smart Bidding means Target CPA, Target ROAS, Maximize conversions and
  Maximize conversion value, with auction-time bidding; from June 2026 the
  labels are simplified (Target CPA, Target ROAS) with no change in
  behaviour [S15718]. Strategies need a minimum of conversion history by
  campaign type [S15718]; see unit economics for the numbers.

## Choosing

- Strong volume and tracked value: accept Target ROAS or Maximize value;
  constrain with budget, a bid cap if one is needed, and exclusions.
- Thin volume: Maximize conversions with a Target CPA ceiling or manual
  bidding; do not set a ROAS target the data cannot support.
- Status Limited by inventory: widen reach; do not raise the target.
- Status Limited by budget: either add budget or narrow scope; ask what
  the marginal customer is worth first (marginal returns file).
- Regulated client: keep claims and keywords under human control; use
  automation for bidding only.
- A rep proposes a switch: write the test plan and the stop rule before
  agreeing.

## More traps

- Changing target, budget and creative in one week, then reading one cause.
- Resetting a strategy by moving campaigns in and out, which restarts
  learning.
- Treating "Limited" as always bad: inventory-limited can be correct when
  the market is small.

## Failure modes

- Optimising to a form-fill that sales do not value; the system finds
  cheap junk.
- Performance Max reported return inflated by brand and retargeting.
- Resetting learning every few days with small edits and concluding
  automation "does not work".
