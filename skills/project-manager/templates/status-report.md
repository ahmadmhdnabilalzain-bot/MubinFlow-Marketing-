# Template: status-report

Artifact id `status-report`. Producer: Project Manager. No sign-off.
The report goes to the Account Manager and the Operations Manager; the
Account Manager makes any client version and the client hears from the
agency through the Account Manager only. One page; if it needs two, the
project is amber for another reason. Colour rules are in
[status and alerts](../frameworks/status-and-alerts.md). Example:
[Rimal report](../examples/rimal-status-report.md).

```
# Status report (`status-report`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Period: YYYY-MM-DD to YYYY-MM-DD
- Report number: n
- Author: `project-manager`
- Status: draft | in review | released
- Built from: `project-plan` v<n>, `task-log` v<n>

## Overall
- Issued: YYYY-MM-DD HH:MM, Gulf Standard Time
- Colour: green, amber or red, with one sentence of reason that holds
  a date (YYYY-MM-DD) and a number
- Committed date and forecast date (YYYY-MM-DD); gap in working days
- Date at the 85th percentile when it differs from the forecast
- Buffer: size in days, days used, percent consumed, percent of path
  done, and days used at the last report
- Trend against last report: improving, flat or worsening

## Red and amber items
- One block per item: id, name, owner (agent id), colour, cause, detail,
  impact in days, action with its date, escalation level reached
- Cause: exactly one of missing input, unclear brief, waiting for a
  signer, capacity, technical problem, external (the causes of the
  monitor and unblock playbook); the detail goes in its own field
- Impact: working days of delay, a number; what it touches goes in the
  detail
- Escalation level reached: 0 to 3; 0 when none, which is usual for
  amber

## Progress
- Delivered, in review (with signer and age), started, due next period
- Throughput (items); on-time rate as percent with items on time of
  items finished, and its colour; rework rate as percent with the count
- Cycle time by class: class, items, median days, 85th percentile
  days; say "too few" under ten items
- Earned value, when work has conditional acceptance: EV, PV, AC (AED);
  SV, CV (AED); SPI, CPI (two decimals); one EAC (AED) with its basis;
  the counting rule and whether it is agreed or provisional
  ([progress and earned value](../frameworks/progress-and-earned-value.md))
- Oldest item in progress: id and age in days
- Next three milestones (YYYY-MM-DD), holidays or leave in the window
  (dates YYYY-MM-DD)
- Capacity: only agents above 90 per cent, with the figure; "None"
  if no agent is above 90
- Alerts sent this period: one line each with its outcome

## Open items
| Item | Owner | Due |
|------|-------|-----|
- Decisions needed first: decision with the consequence if late, the
  decider and the date; write "None this week" in one row if there are
  none
- Then blocked items, overdue client inputs, re-scored risks and open
  changes; Owner is an agent id, `client` or a named person with their
  role; Due is YYYY-MM-DD or a dash; closed items are not listed

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Edits the client version; chases inputs | YYYY-MM-DD |
| `operations-manager` | Takes decisions and capacity requests | YYYY-MM-DD |
```

Style: facts, numbers and dates; the same item ids as the tracker;
short form when nothing changed (overall, forecast, no decisions, next
three milestones); no data older than one working day.
