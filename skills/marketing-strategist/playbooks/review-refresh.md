# Playbook: review and refresh

Feeds the next `roadmap-90d` and a revised `marketing-strategy`.

## Trigger

Weekly and fortnightly operating checks; day-45 and day-90 reviews; any
KPI outside its floor for two reads; the quarterly reset.

## Inputs

Artifacts consumed: `performance-report` (the Marketing Analyst's monthly
results), `client-update` (what the client said and decided),
`measurement-plan`, `roadmap-90d`, `marketing-strategy`.

Dashboard from the Marketing Analyst, test log, risk log, client
updates, roadmap, the KPI tree with targets.

## Steps

1. **Check data quality first.** Confirm tracking works, definitions
   have not changed, and the period holds enough conversions
   (30 or more per channel to read a rate; fewer, read direction only).
   Done when each KPI is marked readable or not.
2. **Compare with target and with the forecast.** Per KPI show actual,
   floor, target, stretch and forecast, and the trend. Done when each
   KPI has a status: ahead, on track, behind, unreadable.
3. **Diagnose misses top-down.** Follow the order in the list below
   and stop at the first break; do not tune ads for an offer or
   tracking problem.
   - Tracking and definitions: did counts change?
   - Demand: did search volume or season move?
   - Capacity and speed to lead: were enquiries answered fast?
   - Offer and landing page: did conversion fall?
   - Audience and message: did click rate or frequency shift?
   - Creative fatigue: frequency and falling click rate over weeks;
     the refresh rule is in
     [sequencing and refresh](../frameworks/sequencing-and-refresh.md).
   - Bids, budget, structure: last, not first.
   Done when you can state a cause with its evidence or say unknown.
4. **Decide: continue, change, stop.** Apply the rule set by test and
   KPI: continue if on track; change one variable if behind with a
   cause; stop a test at its pre-set stop date or when it cannot
   reach its sample. Done when each action has an owner and date.
5. **Update the test log and risk log.** Close tests with their result and
   what it implies; add new assumptions. Done when the logs are
   current.
6. **Run the quarterly reset** (day 80 to 90): re-read the situation
   (what changed in demand, rivals, client capacity), re-set targets from
   actual baselines, re-split budget by observed payback, drop what did
   not earn its place, and draft the next roadmap. Done when the
   Account Manager has a delta document: what changed and why.
7. **Tell the client plainly.** State result, cause, decision and the
   number to watch next; never hide a miss behind a platform metric.
   Done when the update would be understood by the owner on one read.

## Decision points

- Behind target at day 45 with a clear cause you can fix: fix and hold
  the date. Behind with no cause: widen the investigation, do not scale
  spend.
- One channel far ahead: raise its budget by at most 20 to 30% a week
  while cost per customer holds. [judgment]
- All channels behind and tracking fine: suspect the offer or capacity;
  see [offer and pricing](../frameworks/offer-pricing.md).
- Target was wrong (baseline error): reset openly with the evidence; the
  record of the original stays.

## Quality gate

Every change cites a cause. Reads on fewer than 30 conversions are
labelled directional. The reset includes what was stopped.

## Failure modes

- Reacting to day-level noise; budget changes every few days resetting
  platform learning ([tools](../tools.md)).
- Reporting only wins. Detect: misses absent from the update.
- Moving the target to match results.
- Attribution fights: use the agreed definitions and incrementality
  tests ([test and learn](../frameworks/test-and-learn.md)).

## Effort

Weekly 1 hour; fortnightly 2 hours; quarterly reset 1 to 2 days.
