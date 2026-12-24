# Standard operating procedure (`sop`)

- Client: Daleel Home Care (fixture client 2, fictional)
- Version: v1, 2026-12-06
- Author: `operations-manager`
- Status: signed off
- Built from: `task-log` v3, `project-plan` v2
- Sign-off: `managing-director`, 2026-12-06

## Identity

- SOP id: OPS-PPC-07
- Title: Slow down and restart paid search when technicians are full
- Owner: `operations-manager`
- Backup: `project-manager`
- Review date: 2027-06-06
- Applies to: Daleel Home Care, Google Ads search campaigns, Abu Dhabi
  and Al Ain.
- Does not apply to: Google Business Profile, organic work.
- Evidence: three past capacity days in the dispatch spreadsheet.

## Purpose

Daleel's capacity is limited by technicians. Marketing must slow down
before customers wait too long, and restart when capacity returns.
This SOP prevents paying for enquiries the business cannot serve in
the promised window.

## Trigger and inputs

Trigger: Mariam (dispatcher) sends the capacity status through the
app inbox, or the daily backlog report shows jobs booked more
than 48 hours out [judgment]. Inputs: `paid-media-plan`, the
dispatch spreadsheet, the campaign list with daily budgets.

## Roles

- Does: `ppc-specialist` changes budgets inside its standing release
  (the limits in the `paid-media-plan`, signed by the managing director) and
  safe-stops its own campaigns under this SOP; Mariam, dispatcher
  (`client`), reports capacity and confirms Green.
- Signs off: `operations-manager` signs off the capacity log.
- Releases: the managing director settles any budget change outside the
  standing release; Samira Haddad, agency director.
- Told: `account-manager` tells Khalid, owner (`client`), of any stop.

## Tools and access

Google Ads (standard access for the PPC specialist agent; admin stays
with Khalid and the client's own second admin), the app inbox, the
dispatch spreadsheet (read-only), the capacity log.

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
4. If Red, the PPC specialist stops non-emergency campaigns (a safe
   stop) and cuts emergency campaigns by 50 per cent; call extensions
   stay on. *Done when the
   campaign list shows the states and the log lists them.*
5. Record the change in the app inbox with the time and the
   restart rule. *Done when Mariam reacts or replies.*
6. Check the platform the same day at 16:00 for budget spent and
   conversions, and next morning at 09:00. *Done when both checks are
   logged.*
7. Restart: when the dispatcher reports Green for one full working
   day, restore budgets in steps (50 per cent, then 100 per cent
   the next day) [judgment]. *Done when budgets match the plan and
   the log shows both steps.*
8. Weekly: compare stops with the booked-jobs figure and the cost
   per booked job; list lost-enquiry estimates. *Done when the line
   appears in the ops-review.*

## Decision points

- Capacity Red is the stop rule of the `ppc-specialist` for this client.
- Heat-wave peak (April to September): expect Amber by 11:00; read
  Mariam's own morning status if one is sent; ask nothing.
- Two or more Red days in a week: escalate to the Managing Director
  and the account manager; the fix is capacity (a subcontract
  technician) or a price change, not more stopping.
- A stop longer than 3 days on emergency campaigns: the account
  manager tells Khalid and the agency checks that the client's
  Google Business Profile hours match.
- Budget changes above 50 per cent in one day are outside the standing
  release: the managing director settles them.

## Quality gate

- Checked: budgets in the platform equal the log; no campaign is
  stopped that the plan marks "never stop" (emergency brand search).
- By: `operations-manager` after each change.
- Evidence: the platform's budget page and the log row, both dated.
- On fail: restore the budgets in the log and read Mariam's (dispatcher,
  `client`) own status.

## Guardrails

- Never stop or change campaigns without a logged capacity status.
- Never delete a campaign, keyword list or conversion setting.
- Never change bids or targeting under this SOP; only budgets and
  on or off state.

## Failure modes

- Status stale: Mariam's last message is older than 4 hours. Hold the change
  until a current status is read.
- Restart too fast: a surge of enquiries after Red. Use steps in
  step 7.
- Agent changes the wrong account: confirm the account id in the log
  before each change.

## Outputs and records

Capacity log: one row per check with time, state, action, before,
after, signer. Kept 12 months in agency storage; references to
campaigns only, no customer data.

## Time and service level

- Effort per run: 10 minutes.
- Longest wait at a hand-off: 30 minutes.
- Counted in: 08:00 to 17:00, Monday to Friday.

## Change log

| Date | Version | Change | Reason | Signer |
|------|---------|--------|--------|--------|
| 2026-12-06 | v1 | First version | Capacity peak | `managing-director` |

## Test record

- Tester: `project-manager`
- Date: 2026-12-06
- Asked: what the 24 and 48 hour rule counts from; whether call
  extensions stay on in Red.
- Fixed: step 1 now states the time the state is read from; step 4
  says call extensions stay on.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Renew the budget-limits standing release | `performance-lead` | 2027-03-01 |
| Review 24 and 48 hour thresholds | `operations-manager` | 2027-10-01 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `all` | Read the SOP | 2026-12-07 |
| `ppc-specialist` | Run steps 1 to 8 per status change | 2026-12-07 |
| `account-manager` | Tell Khalid, owner (client), of an emergency stop | - |
