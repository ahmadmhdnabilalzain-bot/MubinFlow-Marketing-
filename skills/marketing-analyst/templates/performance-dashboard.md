# Dashboard specification (`performance-dashboard`)

Produced by the Marketing Analyst; signed off by the Account Manager.
Built with the [dashboard playbook](../playbooks/dashboard-build.md).

## Header (fill in first)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `measurement-plan` v<n>
- Sign-off: `account-manager`, <date>

## 1. Purpose and audience
- Audience, the question each page answers, the decision it supports.

## 2. Page map
- Per page: title, question, the one number at the top, visuals in
  reading order, default date range, filters. Page 1 is the outcome
  page; a data-health page is last.

## 3. Metric dictionary
- Per metric: name (English and Arabic), definition (linked to the
  measurement pack), formula, source, calculated field text, format,
  comparison basis.

## 4. Data model
- Sources, connectors, refresh route, join keys, live or extract,
  freshness, limits, owner of each connection.

## 5. Visual spec
- Per visual: type, metric, dimension, sort, colour rule, target line,
  annotation rule, reason for the chart type.

## 6. Interactivity and access
- Filters, language toggle, who views and edits, how it is shared
  (sharing a live link with a client is a release by a person),
  personal-data rule.

## 7. Quality rules
- Reconciliation to the platforms (tolerances linked from the
  measurement pack), health tiles and what turns them red.

## 8. Maintenance
- Refresh owner, review cadence, change log, retirement rule.

## Open items
| Item | Owner | Due |
|---|---|---|
| Open decisions, risks, dependencies | | |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` | Sign off; decide on sharing with the client | |
| `performance-lead` | Use the channel pages weekly | |
