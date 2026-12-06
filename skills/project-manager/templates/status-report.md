# Status report (`status-report`)

Header for the file (fill in; leave out lines that do not apply):

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>, report number and period
- Author: `project-manager`
- Status: draft | in review | released
- Built from: `project-plan` v<n>, `task-log` to <date>
- Release: the client-facing version only: `account-manager` signs
  off and prepares it; a person releases it, or a standing release
  for routine status updates covers it (level 2)

The internal report has no sign-off step. One page; if it needs two,
the project is amber for another reason. Colour rules are in
[status and alerts](../frameworks/status-and-alerts.md). Example:
[Rimal report](../examples/rimal-status-report.md).

## Overall

Colour and one sentence of reason, with a date and a number. Then the
forecast: committed date, forecast date, gap in days, the 85th
percentile date if different; buffer size, used, percent consumed
against percent of path done; trend against last report.

## Red and amber items

One block each: item id and name, owner, colour, cause (one of the
causes in [monitor and unblock](../playbooks/monitor-and-unblock.md)),
impact in days, action and its date, escalation level reached.

## Progress

Delivered this period (ids and dates); in review (signer and age);
started; due next period. Throughput, on-time rate with sample size,
rework rate, oldest age
([delivery metrics](../frameworks/delivery-metrics.md)). Next three
milestones with dates; holidays or leave in the window; capacity hot
spots above 90 per cent. Alerts sent this period, one line each.

## Open items

Decisions needed first (decision, decider, date, consequence if late;
write "None this week" if empty), then blocked items (blocker, blocker
owner, stop rule date), overdue client inputs (days late), new and
re-scored risks, open change requests.

| Item | Owner | Due |
|------|-------|-----|
| decision 1: <decision>; consequence if late | <decider> | <date> |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Edit the client version; chase inputs | <date> |
| `operations-manager` | Take the decisions and capacity asks | <date> |

Style: facts, numbers and dates; same item ids as the tracker; short
form when nothing changed (overall, forecast, decisions none, next
three milestones); no data older than one working day.
