# Playbook: the optimisation routine

## Trigger

Every live campaign, on the cadence below.

## Inputs

`optimisation-plan` (the performance lead's priorities), platform
exports (campaign, search terms, placements, audience,
creative), client outcome sheet, change log, plan targets.

## Daily (10 minutes)

1. Spend against cap, by campaign. Done when none is over 110%.
2. Disapprovals and billing alerts.
3. Conversion count against the 7-day average; flag a drop over 40%
   [judgment] and check tracking before blaming the market.
4. Search terms: add obvious negatives.

## Weekly (60 minutes)

1. Reconcile platform conversions with the client's record
   ([attribution](../frameworks/attribution.md)).
2. Cost per qualified result by campaign against target.
3. Search terms, placements, audience and creative reports; list
   waste and winners with AED amounts.
4. Check learning status and "learning limited" flags
   [S3][S19].
5. Decide: keep, fix, pause, or scale for each campaign using the
   rules below. Log the decision and the date.
6. Plan next tests ([testing](testing.md)).

## Monthly (half a day)

1. Full report ([paid report](../templates/paid-report.md)).
2. Budget re-allocation proposal to the performance lead.
3. Audience refresh (lists, exclusions).
4. Policy and billing review ([billing](../frameworks/billing.md)).
5. Incrementality check on brand and retargeting
   ([incrementality](../frameworks/incrementality.md)).

## Rules for scaling and cutting [judgment]

- Scale: cost per qualified result at or under 90% of target for a
  full learning period and a conversion cycle; raise budget up to 20%
  once a week.
- Hold: within 10% of target.
- Fix: 10 to 30% over target for two weeks; fix one thing at a time:
  landing page, then audience, then creative, then bid.
- Cut: over 30% above target for 30 or more conversions, or two
  conversion cycles; reduce 30% (prepared for release at level 1).
- Never cut a campaign inside learning.

## What to check first when results are bad

1. Tracking (broke or doubled).
2. The funnel after the click (page speed, form, reply time).
3. Seasonality and calendar (holiday, Ramadan, summer).
4. Auction (new rival, impression share).
5. Creative fatigue ([frequency](../frameworks/frequency-placements.md)).
6. Last change in the log within the learning period.
7. Only then bids and budgets.

## Quality gate

Each decision has a number, a date and a rule.

## Output

Weekly note, monthly `paid-report`, updated change log.

## Failure modes

- Changing everything at once.
- Reading daily noise at small volume (under 30 conversions a month).
- Reporting clicks and impressions in place of outcomes.

## Spend guardrail

All raises inside [guardrails](../frameworks/guardrails.md); bigger
moves go to the performance lead.

## Effort

About 2 hours a week per AED 25,000 of monthly media [judgment].
