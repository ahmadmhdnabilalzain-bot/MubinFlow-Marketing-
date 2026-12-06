# Template: paid-report

Use weekly (summary) or monthly (full report); same structure,
different depth. The account manager prepares it for release to the
client. Fill every field: a value, or "Not known:" and how it will be
found, or "Not applicable:" and why. A repeated item (figure, change,
test) gets every field on every item. The structure is the fenced block.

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

## Scorecard
- For each figure (spend, results, cost per result, return): the value,
  the target, the previous period, and the basis (source, window and
  attribution setting).
- What each figure means in AED against break-even.

## Reconciliation
- Platform results, client records, and the gap (%).
- Tolerance from the measurement pack's data-quality checklist.
- Cause of the gap, and how outcomes reach the platform.

## What changed
- For each change: date (YYYY-MM-DD), change, reason, effect so far.

## What we learned
- For each test: hypothesis, result, confidence, decision. Say when a
  result is not decisive.

## Diagnosis
- Where money was wasted and recovered, in AED, by search term,
  placement, audience or creative.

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
| `marketing-analyst` | use the reconciliation in the review | date |
```
