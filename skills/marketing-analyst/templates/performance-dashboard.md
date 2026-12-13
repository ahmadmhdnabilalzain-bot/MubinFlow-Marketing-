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
- Tool: the dashboard tool and the data behind it.
- Terms: each client-specific definition the audience needs (for example
  a qualified lead), in one line each.

## Page map
| Page | Question | Top number | Visuals in order | Default range | Filters |
- Page 1 is the outcome page; the data-health page is last.
- Sample data: a sample period and the figures a page shows for it, so the
  builder can test the page.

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
ids or named roles); how a client link is released (the client's release, LEDGER
  4a).
- Personal-data rule: aggregate only, groups under the stated size merged.

## Quality rules
- Health tile, four parts. (a) A reconciliation line with bands for
  each pair of sources: green, amber and red limits quoted from
  "Tolerances" in the measurement pack's data-quality checklist (a link,
  never retyped values). (b) One revenue basis line: with or without
  VAT. (c) Maturity share and range. (d) Freshness time, Gulf time.
- Test list: one case per rule, each with trigger, expected result and
  the checking script (`scripts/pull-checks.mjs`).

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
