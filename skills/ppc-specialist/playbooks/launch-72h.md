# Playbook: launch and watch the first 72 hours

## Trigger

A `campaign-build` is signed off and the pre-launch checklist passed.

## Inputs

Signed `campaign-build`, guardrails, the client's contact for urgent
stops, export access to platform reports.

## Steps

1. Once the client has released the campaign on the campaign screen
   (at level 2, the released paid plan names it), unpause at the
   agreed time, on a working weekday morning so problems show in
   daytime. Done when each campaign shows eligible.
1a. Meta: upload at least a working day earlier. Review usually takes up
   to 24 hours and can take longer; an ad set scheduled to start waits
   for review; edits to targeting, creative, optimisation or billing event
   send it back to review [S158][S160]. Done when every ad shows approved
   or a reason is logged.
2. Hour 1: check that ads are approved, not "limited", and that spend
   has started. Pending review can take 1 to 2 days on new Google
   Shopping and similar campaigns [S22].
3. Hour 4: check spend against the daily cap, impressions, clicks,
   and that conversions fire. Done when one real conversion is seen
   or a reason is written.
4. Hour 24: read search terms (Search), placements (display), delivery
   status (Meta), and compare platform leads with the client's record.
5. Hour 72: summarise spend, results, issues and fixes in a short
   note to the performance lead.
6. Throughout: no edits in the first week unless a rule is breached
   [S4]. Google "learning" lasts at most 7 days and is not
   triggered by budget or creative edits [S19], but changes
   still cloud reading.

## Decision points (what is an emergency)

- Spend above the platform maximum (a Meta day 175% of the daily budget
  [S152], its week 7 times; a Google day 2 times, its month 30.4 times)
  or above the client's hard cap, or any spend on a paused item: pause
  and escalate.
- Spend above 130% of the daily budget but inside that maximum is a
  check, not a pause. Escalate when the account approaches its spending
  limit ([bids and budgets](../frameworks/meta-bid-and-budget.md))
  [judgment].
- No conversion after spend of 2 times target CPA: alert, then check
  tracking and the funnel (page, form, reply). At 3 times (and 7 days
  for an ad), with tracking confirmed firing, pause at
  the client's release level ([guardrails](../frameworks/guardrails.md)).
- Disapproval: go to [disapproval](disapproval.md).
- Click-through very high with no sessions: check final URLs and invalid
  traffic.
- Wasteful search terms: propose the negatives at once; they go in at
  the client's release level.

## What not to do

- Raise budgets because the first day looked good.
- Lower targets after one slow day.
- Change creative, audience and bid on the same day.

## Quality gate

The 72-hour note exists with numbers and the next three actions.

## Output

72-hour note (short text) attached to the `campaign-build`; log lines
in the change log.

## Failure modes

- Launching on a Friday evening with no one to watch.
- Learning phase misread as failure.
- Ramadan late-evening shift ignored: results come after midnight in
  the first weeks.

## Spend guardrail

Daily caps from the plan; at level 1 each budget change in
the first 72 hours waits for the client's release; at level 2 the agent acts
inside the standing release "budget and bid limits".

## Effort

Four short checks in three days; 30 minutes each.
