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
  done
- Trend against last report: improving, flat or worsening

## Red and amber items
- One block per item: id, name, owner (agent id), colour, cause, impact
  in days, action with its date, escalation level reached
- Cause: one of the causes in the monitor and unblock playbook

## Progress
- Delivered, in review (with signer and age), started, due next period
- Throughput, on-time rate with sample size, rework rate, oldest age
- Next three milestones (YYYY-MM-DD), holidays or leave in the window
  (dates YYYY-MM-DD)
- Capacity: agents above 90 per cent, with the figure
- Alerts sent this period: one line each with its outcome

## Open items
| Item | Owner | Due |
|------|-------|-----|
- Decisions needed first: decision, decider, date, consequence if late;
  write "None this week" in one row if there are none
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
