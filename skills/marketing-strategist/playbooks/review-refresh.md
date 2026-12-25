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
   - Creative fatigue: cost per result worse and
     frequency rising over 7 days [judgment];
     the refresh rule is in
     [sequencing and refresh](../frameworks/sequencing-and-refresh.md).
   - Bids, budget, structure: last, not first.
   Done when you can state a cause with its evidence or say unknown.
4. **Decide: continue, change, stop.** Apply the rule set by test and
   KPI: continue if on track; change one variable if behind with a
   cause; stop a test at its pre-set stop date or when it cannot
   reach its sample. Done when each action has an owner and date.
4b. **Value per remaining day, when the plan slips.** Use it when
   work runs late, days are cut or the client says "we have N days
   left". Work the steps in order; the method is in
   [Value per remaining day](
   ../frameworks/decide-under-uncertainty.md).
   1. Read "days left" once: days remaining, or the total plan? If
      both read fairly, work both and say which one you used.
   2. Per item write the value still to get (total less banked) and
      the effort still to do (total less spent). Spent effort is
      sunk: it is not in the rate and is no reason to continue.
   3. Value per remaining day is value still to get over effort
      still to do. Show the wrong rate (value over total effort)
      beside it.
   4. Rank by it. An item whose window closes first goes first.
   5. Fill the days left in rank order. The item that does not fit
      is split or moved; write its cost in AED a week.
   6. Write the stop rule before work goes on: the day count past
      which the item falls below the next best.
   7. Tell the client what moved, what it costs and the new date.
   Apply by reading: `scripts/replan.mjs plan.json` (items, days left;
   prints rates, order, fit and overrun). Done when the ranked table,
   the stop rule and the client line exist. Worked case:
   [Lamsa Pilates replan](../examples/replan-lamsa-pilates.md).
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
