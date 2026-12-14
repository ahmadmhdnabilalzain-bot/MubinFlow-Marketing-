# Playbook: run the monthly agency review

Trigger: the fifth working day of each month, after the monthly client
reports have gone out.

Inputs: finance close, time-tracking export, CRM pipeline, `client-report`
per account, `ops-review`, `account-plan`, risk register, last month's
`agency-scorecard`.

## Steps

1. **Lock the data.** Finance close and time export dated and sourced.
   Done when every figure on the scorecard names its source and cut-off.
2. **Fill the scorecard** ([template](../templates/agency-scorecard.md)).
   Done when every metric has value, prior month, 12-month average,
   threshold, status and owner.
3. **Read money first.** Revenue against plan, delivery margin by
   account, cash and overdue invoices. Done when each account is above
   or below the 45% test with the reason.
4. **Read accounts.** The top five clients by revenue and every amber or
   red account: result against target, health, renewal date. Open the
   client report for any account above 15% of revenue. Done when each
   has a next action.
5. **Read delivery quality.** First-time approval rate, client-reported
   errors, on-time delivery, escalations. Done when each miss has a
   cause named at the process level, not a person.
6. **Read capacity.** Utilisation by role, hours over plan, freelancer
   spend, vacancies. Done when hiring or load decisions are made (see
   [resources and capacity](resources-and-capacity.md)).
7. **Read pipeline and risk.** Coverage, wins, losses and reasons;
   the top five risks. Done when any risk at priority 6 or more has a
   dated action.
8. **Decide.** Write decisions, red-metric actions with owner and date,
   and your own decisions on record. Done when the scorecard is issued by
   the sixth working day.

## Decision points

- Red on delivery margin for an account for two months: cut scope
  (a new sheet), record it and act, or end it ([portfolio
  management](portfolio-management.md)).
- Utilisation above 85% for two months: stop new work or add capacity.
- Cash under two months of fixed costs: freeze hiring, chase
  receivables, review annual prepayments.
- A metric turned red with no cause found: put the investigation as the
  first action with a 5-day deadline.

## What to check first when results are bad

1. Is the data right (sources, cut-off, timesheet gaps)?
2. Did a big account change (scope, pause, loss)?
3. Is it price (hours per fee) or volume (fewer fees)?
4. Is it quality (rework, re-do hours)?
5. Is it seasonal (Ramadan, summer; see [UAE angle](../uae.md))?

## Quality gate

[Monthly review checks](../checklists/monthly-review-checks.md) pass.

## Output

`agency-scorecard` and a decisions list; decision records for each escalation.

## Failure modes

- Vanity metrics: followers or impressions on the agency page tell
  nothing about its health; keep to money, accounts, quality, people.
- Averages hiding a bad account: show worst three accounts, not just
  the mean.
- Review without action: count actions closed on time; below 80% means
  the meeting is theatre.

## Effort

Two hours of preparation by agents; 60 minutes of your review.

## Choosing

Verified: 2026-12-14. Reporting each metric against a threshold, with
an owner, follows [S15502]; the thresholds are house rules [judgment].

- Normal month: all eight steps in 60 minutes.
- A month with a data gap: lock the data first; issue provisional
  figures marked as such.
- Two red metrics: stop at step 3 or 5, find the cause, then read on.
- A new client in its first 90 days: read its account in step 4
  whatever its size.
- Quarter end: add the risk register and the annual plan check.
- Cash under two months of fixed costs: take step 3 first.

## Traps

- A scorecard with no owner on a red metric.
- Reading averages, not the worst three accounts.
- Agents filling the scorecard from stale data; the cut-off date is
  in every line.
- Moving a threshold to turn red to amber.
- Decisions not carried to next month's review: list them first.
