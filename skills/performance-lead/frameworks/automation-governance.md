# Governing platform automation

Verified: 2026-12-06. The learning-phase volumes and bidding behaviour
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
2. There is enough conversion data. Google's guidance: Target ROAS on
   Search and Shopping needs at least 15 conversions in the past
   30 days [S5]; judge results over periods with at least 30
   conversions, 50 for Target ROAS [S4]. Meta's learning phase ends
   at about 50 results in the week after the last significant edit
   [S3].
3. The budget can feed it: a daily budget below roughly 10 times the
   target CPA starves the learner [judgment].
4. The conversion value is meaningful (lead value tied to sales
   outcomes) or the goal is plain volume at a CPA cap.

If any fail, stay on a simpler strategy and fix the cause first.

## How to constrain it

- **Targets:** set the target CPA or ROAS from allowable CPA and
  break-even ([unit economics](unit-economics.md)), not from last
  month's result. Move a target at most 15 to 20 per cent per change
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

## Learning-phase discipline

- Do not edit budgets by more than about 20 per cent, change targets,
  swap creative wholesale or switch the optimisation event inside the
  learning window; a significant edit restarts it [S3].
- Batch changes: one edit day a week per campaign.
- If a campaign never exits learning, the cause is almost always too
  little conversion volume per ad set; consolidate, do not split.

## When the standard move is wrong

Automation is the wrong tool when: conversions are fewer than about
15 a month per campaign; the product is capacity-bound and demand
must be throttled; the business changes offer weekly; or tracking
cannot be made trustworthy. Use manual or capped bids, tight match
types and daily human review instead.

## Failure modes

- Optimising to a form-fill that sales do not value; the system finds
  cheap junk.
- Performance Max reported return inflated by brand and retargeting.
- Resetting learning every few days with small edits and concluding
  automation "does not work".
