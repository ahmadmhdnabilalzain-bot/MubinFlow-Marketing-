# Template: status-report

Artifact id `status-report`. Producer: Project Manager. No sign-off
step. Recipients: Account Manager and Operations Manager; the Account
Manager makes the client version. One page; if it needs two, the
project is amber for another reason. Colour rules are in
[status and alerts](../frameworks/status-and-alerts.md). Example:
[Rimal report](../examples/rimal-status-report.md).

## 1. Header

- Client, report period (from, to), issue date and time, report number.
- Overall colour and one-sentence reason. A senior writes the reason
  with a date and a number.

## 2. Forecast

- Committed date, forecast date, gap in days, and the date at the 85th
  percentile if different.
- Buffer: size, used, percent consumed against percent of path done.
- Trend arrow versus last report: improving, flat, worsening.

## 3. Decisions needed

Numbered list: decision, who decides, by when, consequence if late.
Done when every red appears here or has a recovery date. If no
decisions are needed, write "None this week".

## 4. Red and amber items

One block each: item id and name, owner, colour, cause (one of the
causes in [monitor and unblock](../playbooks/monitor-and-unblock.md)),
impact in days, action and its date, escalation level reached.

## 5. Progress

- Delivered this period (ids and dates); in review (with the signer
  and age); started; not started but due.
- Throughput, on-time rate (with sample size), rework rate, oldest
  item age ([delivery metrics](../frameworks/delivery-metrics.md)).

## 6. Next period

Next three milestones with dates; tasks due next period per agent;
holidays or leave in the window; capacity hot spots above 90 per cent.

## 7. Blocked and client inputs

Each blocked item: blocker, owner of the blocker, due date, stop rule
date. Client inputs overdue, with days late.

## 8. Risks and changes

New and re-scored risks (id, score, owner, trigger); change requests
open, decided and implemented (id, effect in days).

## 9. Alerts sent

List of alerts sent this period, one line each, with outcome. Used by
the Operations Manager to check the alerting rules.

## Style rules

- Facts, numbers and dates; no adjectives of mood.
- Use the same item ids as the tracker.
- Short form when nothing changed: header, forecast, decisions
  (none), next three milestones.
- No data older than one working day at issue time.
