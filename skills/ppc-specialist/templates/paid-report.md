# Template: paid-report

Use weekly (summary) or monthly (full report); same structure,
different depth. The account manager prepares it for release to the
client. Fill every field: a value, or "Not known:" and how it will be
found, or "Not applicable:" and why.

```
# Paid report (`paid-report`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `paid-media-plan` v<n>, `measurement-plan` v<n>,
  platform exports and the client's outcome records
- Reviews: `marketing-analyst`: agree | change | object, YYYY-MM-DD
- Sign-off: `performance-lead`, YYYY-MM-DD
- Release: who, YYYY-MM-DD, level <n> | standing release <name>

## Headline
- Three sentences: result against goal, what drove it, what happens
  next. Use the client's outcome, not clicks.

## Scorecard
- Spend (AED), platform results, client-recorded results, cost per
  result, return, against target and the previous period.
- Source, window and attribution setting for each number.

## Reconciliation
- Platform results against the client's records: gap (%), cause, and
  the tolerance from the measurement pack's data-quality checklist.

## What changed
- Change log for the period: date, change, reason, effect so far.

## What we learned
- Each test: hypothesis, result, confidence, decision. Say when a
  result is not decisive.

## Diagnosis
- Where money was wasted and recovered, in AED, by search term,
  placement, audience or creative.

## Next period
- Plan, budget (AED) and tests for the next period; targets.

## Appendix
- Platform tables by campaign; definitions; data-quality notes.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | use the reconciliation in the review | YYYY-MM-DD |
```
