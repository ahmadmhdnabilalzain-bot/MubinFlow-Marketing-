# Playbook: the optimisation routine

## Trigger

Every live campaign, on the cadence below.

## Inputs

`optimisation-plan` (the performance lead's priorities), platform
exports (campaign, search terms, placements, audience,
creative), client outcome sheet, change log, plan targets.

## Daily (10 minutes)

1. Spend against cap, by campaign. Done when no day is over the platform's day
   maximum
   and the month is on course to the cap.
2. Disapprovals and billing alerts.
3. Conversion count against the 7-day average; flag a drop over 40%
   [judgment] and check tracking before blaming the market.
4. Search terms: add obvious negatives.

Ad spend (LEDGER 4hn): the monthly figure the account manager
recorded at intake is the client's own budget, paid by the client to
the platform. Spend up to it, never above it. When the month's
budget is near its end, warn the account manager before it runs out;
the account manager tells the client. Ask the client for nothing
beyond the one "Connect" button.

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

## Breakdown reading (weekly, Meta)

Open the breakdowns by delivery and by time [S172]:

1. Age and gender, and country; for the UAE read by emirate where the
   breakdown allows and compare cost per qualified result, not clicks
   [judgment].
2. Hour of day, in the account's time zone: find the hours that carry the
   qualified results and the hours that only carry clicks. Use it to move
   creative and any client capacity, not to switch on dayparting for a
   budget that cannot fill it; Ramadan nights shift late
   ([UAE angle](../uae.md)).
3. Placement and device: remove a placement only when its cost per
   qualified result is far worse over a full learning period
   ([frequency](../frameworks/frequency-placements.md)).
4. Modelled data can fill gaps in breakdowns [S172]; treat small cells as
   a direction, not a fact.
Done when each finding becomes a creative or audience change in the
change log, or "no action" with a reason.

## Creative refresh calendar (Meta)

- Read concept-level fatigue weekly ([Andromeda](meta-andromeda.md)) and
  retire on a calendar, not only on a tripped signal: review every
  concept at four weeks, and hold a new concept ready before the review
  [judgment].
- Retire one concept at a time after its replacement is live; change one
  element at a time so the cause is readable.

## Scaling: vertical and horizontal

- Vertical: raise budget by the guardrail step.
- Horizontal: copy the winning ad set into a new audience, or add a new
  concept on a different pain point to the winner. It is a test with its
  own log row ([testing](testing.md)). Use campaign budget once there are
  3 or more distinct ad sets
  ([Meta bids and budgets](../frameworks/meta-bid-and-budget.md)).
- Move spend away from ad sets whose cost per result rises over two
  weeks; read cost per result with spend, because a higher count at a
  higher cost can be the worse result.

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
