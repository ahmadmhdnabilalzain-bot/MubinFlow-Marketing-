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
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `marketing-strategy` v<n>, and `performance-report` v<n>
  when one exists
- Sign-off: `managing-director`, YYYY-MM-DD
- Client approval: name, role, YYYY-MM-DD, where the proof is (the
  written approval of the media envelope; dated after the version)
- Release: who (agent id or named person and role), YYYY-MM-DD, level <n>
  | standing release <name> (the allocation is sent to the client)

## Verdict and ask
- Summary: where the money goes, the result range expected and the
  biggest risk, in one paragraph.
- Decision needed from the client: the question, our recommendation,
  who decides (named person and role) and the deadline (YYYY-MM-DD);
  "Not applicable: none" if none.

## Unit economics
- Price basis: ex-VAT or inclusive, the average order value in AED and
  the 5 per cent adjustment if inclusive.
- Contribution per order or lead: AED, with the arithmetic from the
  client's costs.
- Break-even ROAS: a number to two decimals.
- Allowable CPA and new-customer ROAS floor: AED and a number, with the
  cushion used.
- Goal in conversions: the goal converted to a count a month (orders,
  leads or jobs) with the arithmetic.
- Cost ceiling: AED per conversion.
- Can the budget buy it: budget divided by the ceiling, against the
  count, and where the rest must come from.

## Allocation
- Media envelope: AED, excluding VAT and fees.
- Channel lines: one per channel, each with: role (capture, create,
  convert, retain), AED, percentage of the envelope, method and
  evidence, one target (a ROAS number or a CPA in AED), floor, ceiling
  in AED (a capped line's ceiling is its amount), low-base-high
  forecast in AED of revenue or leads, stop-loss and owner.
- Owned channels spend: AED of media (email, WhatsApp, SMS).
- Owned channels pacing: sends by date for the `crm-email-specialist`.
- Owned channels fees: AED, or "Not known:" and how it will be found.
- Test budget: AED and percentage (10 to 15 per cent).
- Test plan: the tests to run (angles, formats, platforms), with the AED
  each; each test: hypothesis, decision rule, sample
  size or power check, window, owner; read
  [testing roadmap](../frameworks/testing-roadmap.md),
  [holdouts](../frameworks/incrementality-and-holdouts.md) and
  [geo test power](../frameworks/geo-test-power.md) first.
- Test budget forecast: low, base and high in AED of revenue.
- Test rule: the result that moves a test to a main line.
- Reserve: AED and percentage (about 5 per cent), and who may move it.
- Totals check: lines add to the envelope; percentages add to 100.
- Forecast totals: low, base and high ad-driven revenue in AED, and
  the base first-order contribution against the AED deployed.

## Pacing
- Daily or weekly plan: planned spend with weights for weekends,
  evenings, paydays and any seasonal window.
- Platform limits that matter: one per platform with the daily budget
  in AED, the daily overshoot rule, the weekly cap in AED or "Not
  applicable:", the monthly cap in AED or "Not applicable:", the
  hold rule (date and action that keeps spend to the plan) and the
  source tag.
- Checkpoints: each date (YYYY-MM-DD) with the action at a ratio below
  0.85 and the action above 1.10.

## Measurement and counting
- Conversion per channel: what counts, window, lag, and where WhatsApp
  and phone leads are counted.
- Attribution settings: platform windows and models.
- Reconciliation: business-side source, the platform-to-orders
  tolerance from the measurement pack, the latest ratio, and the check
  made when it is above.

## Seasonal and capacity notes
- Calendar: each window with its start date; a moving date gives the
  earliest and latest forecast date and is marked forecast.
- Seasonal lift: percentage, days and the funding in AED, or "Not
  applicable:".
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
