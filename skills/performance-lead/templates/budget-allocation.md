# Budget allocation template

Artifact `budget-allocation`. Producer: `performance-lead`. Signed off by
`managing-director`. Method:
[budget allocation playbook](../playbooks/budget-allocation.md).
Worked example: [Rimal Roastery](../examples/rimal-budget-allocation.md).

Order of work: this follows the signed-off and client-approved
`marketing-strategy` and comes before `paid-media-plan`;
`measurement-plan` v2 follows it. One allocation per calendar month. The
performance report is also useful, but it does not exist before the
first allocation, so it is named in `Built from` only when one exists.

```
# Budget allocation (`budget-allocation`)

- Client: client name as in the brief
- Version: v<n>, YYYY-MM-DD (one per calendar month)
- Author: `performance-lead`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `marketing-strategy` v<n>, and `performance-report` v<n>
  when one exists
- Sign-off: `managing-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is (the
  written approval of the media envelope)

## Verdict and ask
- Summary: where the money goes, the result range expected and the
  biggest risk, in one paragraph.
- Decision needed from the client: each as a question with our
  recommendation and a deadline; "Not applicable: none" if none.

## Unit economics
- Price basis: ex-VAT or inclusive, and the 5 per cent adjustment if
  inclusive.
- Contribution per order or lead: AED, with the arithmetic from the
  client's costs.
- Break-even ROAS: a number to two decimals.
- Allowable CPA and new-customer ROAS floor: AED and a number, with the
  cushion used.
- Goal check: goal converted to conversions, the cost ceiling in AED,
  and whether the budget can buy it.

## Allocation
- Media envelope: AED, excluding VAT and fees.
- Channel lines: one per channel: role (capture, create, convert,
  retain), AED, percentage of the envelope, method and evidence, target,
  floor and ceiling, low-base-high forecast in AED of revenue or
  leads, stop-loss and owner.
- Owned channels (email, WhatsApp, SMS): spend in AED and pacing by week
  for the `crm-email-specialist`, or "Not known:" and how it will be
  found.
- Test budget: AED and percentage (10 to 15 per cent), and the rule
  for moving a test to a main line.
- Reserve: AED and percentage (about 5 per cent), and who may move it.
- Totals check: lines add to the envelope; percentages add to 100.

## Pacing
- Daily or weekly plan: planned spend with weights for weekends,
  evenings, paydays and any seasonal window.
- Platform limits that matter: daily overshoot rule and monthly cap
  for each platform, each with its source tag.
- Checkpoints: dates and the action at a ratio below 0.85 and above
  1.10.

## Measurement and counting
- Conversion per channel: what counts, window, lag, and where WhatsApp
  and phone leads are counted.
- Attribution settings: platform windows and models.
- Reconciliation: business-side source and the platform-to-orders
  tolerance from the measurement pack.

## Seasonal and capacity notes
- Calendar: dates in the window, each marked forecast or confirmed.
- Capacity: the throttle rule for capacity-bound clients, or "Not
  applicable:" and why.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Decision, assumption, unknown or risk | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `ppc-specialist` | Writes `paid-media-plan` inside the lines | YYYY-MM-DD |
| `seo-specialist` | Plans organic work to the stated roles | YYYY-MM-DD |
| `crm-email-specialist` | Plans owned-channel work to its row | YYYY-MM-DD |
| `account-manager` | Shares the allocation with the client | YYYY-MM-DD |
| `marketing-analyst` | Issues `measurement-plan` v2 | YYYY-MM-DD |
```
