# Template: paid-report

The client gets one written report a month beside the live dashboard
(LEDGER 4wz); a weekly summary is an internal read and is not sent.
Same structure, different depth. The account manager prepares the
monthly report for release. Fill every field: a value, or "Not known:"
and how it will be found, or "Not applicable:" and why. A repeated
item (figure, change, test) gets every field on every item. The
structure is the fenced block.

```
# Paid report (`paid-report`)

- Client: client name
- Version: v<whole number>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `paid-media-plan` v<n>, `measurement-plan` v<n>
- Reviews: `marketing-analyst`: agree | change | object, YYYY-MM-DD
- Sign-off: `performance-lead`, YYYY-MM-DD
- Release: one named person, YYYY-MM-DD, level <n>

## Headline
- Three sentences: result against goal, what drove it, what happens
  next. Use the client's outcome, not clicks.
- Reading note, one line each: cost per result is judged with spend (more
  results at a higher cost can be worse); frequency is read with the
  click and cost trend, not alone; the attribution setting named in the
  account is used for the whole period.

## Scorecard
- For each figure (spend, results, cost per result, return): one
  value; one target value; the direction of the target (at most | at
  least); the previous period's value, or "Not known:" and where it
  will be found; the basis (source, window and attribution setting).
  A figure with two targets is two rows.
- What each figure means in AED against break-even.

## Reconciliation
- Platform results: orders and their value (AED); client records:
  orders; the gap (%).
- Tolerance from the measurement pack's data-quality checklist.
- Cause of the gap, and how outcomes reach the platform.

## What changed
- For each change: date (YYYY-MM-DD), change, reason, effect so far.

## What we learned
- For each test: hypothesis, result, confidence, decision. Say when a
  result is not decisive.

## Diagnosis
- Where money was wasted and recovered: each line gives an amount in
  AED and the search term, placement, audience or creative it is for.

## Next period
- Plan and budget (AED) by platform; targets; tests with their dates.

## Appendix
- Platform tables by campaign, definitions and data-quality notes, or
  "Not known:" and where to export them.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id, client or named person | date |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | use the reconciliation in the review | YYYY-MM-DD |
| `performance-lead` | use the figures in the optimisation plan | YYYY-MM-DD |
| `account-manager` | show the client the signed report | YYYY-MM-DD |
```

## Traps

- **Platform value against client records.** A platform that reports
  more orders than the client counted is the normal case (view and
  modelled credit are counted by the platform). Show both and the gap;
  never quietly choose the larger [judgment].
- **Changing the attribution setting mid-period.** Results before and
  after are not comparable. Name the setting in the Scorecard and keep
  it for the period.
- **Cost per result without spend.** A fall in cost with a fall in
  spend may mean the account stopped buying the harder results.
- **Frequency read alone.** Read it with click and cost trend; a high
  figure with a steady cost is not fatigue.
- **One target per row.** Two targets in a row hides which one was
  missed. Split the row.
- **A learning as a fact.** A test under its sample size is "not
  decisive", and the report says so ([test sample
  arithmetic](../frameworks/test-sample-arithmetic.md)).
- **Waste without an amount.** "Some wasted spend" is not a
  diagnosis; each line carries AED and the term, placement or
  creative.
- **A forecast written as a promise.** Next-period figures are
  planned ranges, never guaranteed results.

## Choosing

- **Weekly summary or monthly report.** Weekly, internal only, for a
  campaign in learning or a launch month: headline, scorecard, changes.
  Monthly, to the client, the full structure with reconciliation; a
  client who reads one page gets the Headline and Scorecard first.
- **Return or cost per result as the lead figure.** Return when the
  client sells goods and has order values; cost per result when
  value is not tracked (leads, bookings). Use the stage the client
  pays for, not the cheapest stage to count.
- **First-sale or long-horizon return.** First sale unless repeat
  has been observed for this client; then show both, labelled.
- **Appendix depth.** Put campaign tables in the appendix; the body
  holds only the lines that changed a decision.
