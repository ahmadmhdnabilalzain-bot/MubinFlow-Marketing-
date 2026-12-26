# Tests removed or restated when the old plan approval went

They proved `plan.approve`, `plan.settle` or `approvePlan` only. Where
the rule still holds, the case names where it stands now.

## Removed

| File and case | Why, or where it stands |
|---|---|
| plan.test.ts: all 14 cases | the act is gone |
| billing.test.ts: no budget allocation, nothing charged | act gone |
| billing.test.ts: one plan a period; two approvals at once | act gone |
| billing.test.ts: zero content budget plan | act gone |
| billing-claim.test.ts: three approvals at once | act gone |
| billing-door.test.ts: boost budget asks the paid social list | act gone; |
| | the payment door must ask that list: to check with payment |
| queue-more.test.ts: two approvals, card charged once | act gone |
| queue-round3.test.ts: edit after shown refuses settle (2 cases) | act |
| | gone; the brief's yes carries a hash: its check at the payment |
| | door is not verified here |
| queue-round3.test.ts: settle needs the billing capability | act gone |
| queue-round3.test.ts: paid charge with no approval, operator told | act |
| | gone; payment writes both, in two writes: a failure between them |
| | is not covered by this case's replacement |
| round5.test.ts: first approval in force whoever settles | act gone |
| pw-early: an early plan decision waits (2 cases) | the pilot pays; no |
| | decision is early any more |

## Restated on what replaced it (same strength)

- Charge safety (claim, pending, failed, retry, events, invoice, tax,
  card numbers, roles): now proved on the top-up, the one call left that
  takes money through `marketingTake`.
- Plan documents "move only through the plan": now "move only once the
  period is paid" (queue-round3.test.ts).
- Renewal notice: tells the payer the month ends, once, and nothing when
  the next month is paid (renewal-notify-fails.test.ts).

## Red on this branch

- switches.test.ts "turns review on again": the old approval made the
  level 1 standing records; nothing makes them until review is changed.
- talk-channels "ad-reading", no-count-end, no-silent-cut: came with the
  payment branch (commit c547a7ea04); files not touched here.

## Client approval of our plan documents (ruling 5dw)

Each is now released by its signing manager; the client only reads it.

| File and case | Now |
|---|---|
| queue-round3 §1: nothing paid, charge pending or failed hold the | the |
| client's approve and release | client cannot do either at all |
| queue-round3 §1: once paid, the client approves and releases each | the |
| | manager releases each |
| leaving: no plan, opening documents approved and released | manager's |
| next-steps-e4, proof-e4: a plan document can still be approved | release |
| chain: plan documents end signed off | they end released |
| changes: the client says no to a budget allocation | same case on the |
| | client brief: a released plan document cannot be sent back |

## Red, waiting on a ruling or on the payment side

- community-rules with replies the machine sends alone may be released at
  level 2 only; its manager releases at level 0 or 1 and is refused
  (seat-release, arabic-first-walk, m2a-proof, m2a-round2).
- No "plan-approval" record is written by a payment (switches,
  audit-consent, queue-round3 §5, proof-m2b).
