# Template: paid-media-plan

Use with the [plan playbook](../playbooks/paid-media-plan.md). The plan
stays inside the agency; the performance lead signs it off. Fill every
field: a value, or "Not known:" and how it will be found, or "Not
applicable:" and why. The structure is the fenced block.

```
# Paid media plan (`paid-media-plan`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `budget-allocation` v<n>, `marketing-strategy` v<n>,
  `measurement-plan` v<n>, `keyword-map` v<n>, `research-dossier` v<n>,
  `access-checklist` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD

## Objective and break-even
- Goal: the number, the date and the stage the client pays for.
- Contribution: AED per order or per lead, and the source of the costs.
- Break-even: cost (AED) and return, on contribution (measurement pack).
- Targets: cost (AED) per stage and target return, above break-even.
- Goal against budget: results needed, spend needed (AED), verdict.

## Platform choice
- One line per platform: role, share of budget (%), reason.
- Platforms left out: one line each with the reason.

## Structure
- One line per campaign: name, objective, bid strategy, language,
  location, daily budget (AED), expected conversions a month against
  the learning volume in the bidding framework.

## Audiences
- Prospecting audiences per platform, with size where the platform says.
- Retargeting windows in days; exclusions.
- Customer lists: count with consent on record, and the consent basis.

## Creative and offer
- Offer and call to action per campaign; language of each ad.
- Sizes: formats and sizes needed per platform (platform-specs pack).
- Placements: automatic, or the list, per campaign.
- Claims that need the client's approval, and who gives it.

## Budget and pacing
- Monthly, weekly and daily budget (AED) by platform and funnel stage.
- Seasonal shape: Ramadan, summer, sales events, with dates.
- Test reserve: % and AED.

## Forecast
- Low, base and high: spend, clicks, leads or orders, cost, return.
- Assumptions and the basis of each.

## Tracking and attribution
- Events counted, primary actions, windows, offline import, server-side.
- Owner and test date (YYYY-MM-DD) for each tracking item.

## Policy and approvals
- Sector rules that apply, permits or licence numbers needed, who holds
  them, and what stops launch.

## Guardrails
- Monthly cap, daily cap and per-campaign caps (AED).
- Largest single change for budget and bid (%), and whose release is
  needed above them.

## Test plan
- Hypotheses in priority order, each with its `experiment-plan` id.

## Reporting rhythm
- What goes to whom, and when; the report template used.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `graphic-designer` | read Sizes, Placements and Offer | YYYY-MM-DD |
| `copywriter` | read Offer and languages | YYYY-MM-DD |
| `marketing-analyst` | build the tracking items | YYYY-MM-DD |
```
