# Example: SOP for Daleel Home Care (fictional)

```
SOP id:       OPS-PPC-07
Title:        Slow down and restart paid search when technicians are full
Version:      1.0   Date: 2026-12-06   Review: 2027-06-06
Owner:        Operations Manager     Backup: Project Manager
Applies to:   Daleel Home Care, Google Ads search campaigns, Abu Dhabi
              and Al Ain. Not to Google Business Profile or organic.
```

## Purpose

Daleel's capacity is limited by technicians. Marketing must slow down
before customers wait too long, and restart when capacity returns.
This SOP prevents paying for enquiries the business cannot serve in
the promised window.

## Trigger and inputs

Trigger: Mariam (dispatcher) posts the capacity status in the
shared channel, or the daily backlog report shows jobs booked more
than 48 hours out [judgment]. Inputs: `paid-media-plan`, the
dispatch spreadsheet, the campaign list with daily budgets.

## Roles

- Dispatcher (client): reports capacity and approves restart.
- PPC specialist agent: changes budgets after approval.
- Operations Manager: owns this SOP, checks the log.
- Account manager: tells Khalid (owner) of any pause.

## Steps

1. Read the capacity status. Capacity states: Green (slots within 24
   hours), Amber (slots in 24 to 48 hours), Red (none within 48
   hours). *Done when the state and the time are logged.*
2. If Green, do nothing; record the check. *Done when the log has
   a line.*
3. If Amber, cut daily budgets of non-emergency campaigns (deep
   cleaning, annual contracts) by 30 per cent and keep
   emergency campaigns at full budget [judgment]. *Done when each
   changed budget shows in the platform and the log lists before and
   after.*
4. If Red, set non-emergency campaigns to paused and cut emergency
   campaigns by 50 per cent; keep call extensions on. *Done when the
   campaign list shows the states and the log lists them.*
5. Post the change in the shared channel with the time and the
   restart rule. *Done when Mariam reacts or replies.*
6. Check the platform the same day at 16:00 for budget spent and
   conversions, and next morning at 09:00. *Done when both checks are
   logged.*
7. Restart: when the dispatcher reports Green for one full working
   day, restore budgets in steps (50 per cent, then 100 per cent
   the next day) [judgment]. *Done when budgets match the plan and
   the log shows both steps.*
8. Weekly: compare pauses with the booked-jobs figure and the cost
   per booked job; list lost-enquiry estimates. *Done when the line
   appears in the ops-review.*

## Decision points

- Heat-wave peak (April to September): expect Amber by 11:00; ask
  Mariam for a morning status at 08:30 daily.
- Two or more Red days in a week: escalate to the Managing Director
  and the account manager; the fix is capacity (a subcontract
  technician) or a price change, not more pausing.
- A pause longer than 3 days on emergency campaigns: the account
  manager tells Khalid and the agency checks that the client's
  Google Business Profile hours match.
- Budget changes above 50 per cent in one day need the approver on
  the media plan (rung 3).

## Quality gate

After each change: budgets in the platform equal the log; no
campaign is paused that the plan marks "never pause" (emergency
brand search); the dispatcher confirmed.

## Guardrails

- Never pause or change campaigns without a logged capacity status.
- Never delete a campaign, keyword list or conversion setting.
- Never change bids or targeting under this SOP; only budgets and
  pause state.

## Failure modes

- Status stale: Mariam's last message is older than 4 hours. Ask
  before acting.
- Restart too fast: a surge of enquiries after Red. Use steps in
  step 7.
- Agent changes the wrong account: confirm the account id in the log
  before each change.

## Outputs, time and service level

Output: the capacity log (fields: time, state, action, before,
after, approver). Each check takes 10 minutes. Response to a status
change: within 30 minutes during working hours.

## Change log and test record

2026-12-06 | v1.0 | first version | Managing Director approved.
Test: the Project Manager followed steps 1 to 5 on a past Amber day
without help; two questions about the 24 and 48 hour rule were fixed
in step 1.
