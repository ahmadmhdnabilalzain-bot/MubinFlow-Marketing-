# Template: learning-log

One per client and month. It stays inside the agency. Evidence is kept
apart from assumption, and no test names a winner from a sample too
small to name one (the rules are in the `measurement` pack). Fill every
field. Where something does not apply write "Not applicable:" and why;
where it is not yet known write "Not known:" and how it will be found.
Playbook: [monthly learning log](../playbooks/monthly-learning-log.md).
Examples follow this block heading for heading.

```
# Learning log (`learning-log`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Period: month, YYYY-MM
- Built from: `performance-report` v<n> (the weeks), `paid-report` v<n>,
  `lifecycle-report` v<n>; earlier `learning-log` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD

## Tests
One list item per test of the period: test id, hypothesis, variable,
variants (at least two, control first), audience, start and end dates
(YYYY-MM-DD), result, sample, enough, limits, decision. Result is
winner, no difference or inconclusive. Sample is the count the result
rests on; enough is yes or no against the sample rule of the
`measurement` pack; limits carry the figures. A winner needs enough
yes. Decision is adopt, repeat, drop or park; adopt needs a winner. Or
"Not applicable:" and why.

## Findings
One list item per finding: the finding, its outcome, its evidence, its
basis, how sure. Outcome is worked or did not work. Basis is stated,
observed or assumed. Sure is high, medium or low; an assumption is
never high.

## Recurring corrections
One list item per fault: the fault, how many times, where it came back
from, the fix adopted, the line to change. Times is at least 2. Came
back from lists each reviewer agent id or `client`. Line to change names
the template or pack line. Or "Not applicable:" and why.

## Next period
Markdown table: Change | Based on | Owner. Based on is a test id or a
finding; owner is an agent id, `client` or a named person with their
role.

## Withdrawn
One list item per learning: the learning, the month it was learned
(YYYY-MM), why it is withdrawn. Or "Not applicable:" and why.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, unverified items and decisions still open, one row each; owner is
an agent id, `client` or a named person with their role; due is
YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `marketing-strategist`, `creative-director`,
`copywriter`, `graphic-designer`, `social-media-manager`,
`ppc-specialist`, `account-manager`; by is YYYY-MM-DD or a dash.
```
