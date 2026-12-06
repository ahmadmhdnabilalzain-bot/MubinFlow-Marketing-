# Template: performance-dashboard

Produced by the Marketing Analyst, signed off by the Account Manager.
Playbook: [dashboard build](../playbooks/dashboard-build.md). Metric
definitions are linked to the shared
[measurement](../../measurement/SKILL.md) pack, not restated.

```
# Dashboard specification (`performance-dashboard`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `measurement-plan` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>

## Purpose and audience
- Audience: names and roles; the question each page answers; the decision
  each supports.

## Page map
| Page | Question | Top number | Visuals in order | Default range | Filters |
- Page 1 is the outcome page; the data-health page is last.

## Metric dictionary
| Metric (English / Arabic) | Definition link | Formula | Source | Format |
- Formula as the calculated-field text; comparison basis per metric.

## Data model
| Source | Connector | Refresh route | Freshness | Join key | Owner |
- Live or extract; limits that bite; blends avoided where possible.

## Visual spec
| Visual | Type | Metric | Dimension | Colour rule | Target line |
- Reason for each chart type in five words; annotation rule.

## Interactivity and access
- Filters and defaults; language toggle (yes/no); who views and edits (agent
  ids or named roles); how a client link is released (a person's release).
- Personal-data rule: aggregate only, groups under the stated size merged.

## Quality rules
- Reconciliation to each platform (tolerances linked to the measurement
  pack); the health tiles and what turns each red.

## Maintenance
- Refresh owner, review cadence (monthly), change log location, retirement
  rule.

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `account-manager` | <sign off; decide on client access> | <YYYY-MM-DD> |
| `performance-lead` | <use the channel pages weekly> | <YYYY-MM-DD> |
```

Fill every field; write "Not known:" and how it will be found where a
value does not exist yet.
