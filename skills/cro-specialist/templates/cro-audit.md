# Template: cro-audit

Artifact id `cro-audit`. Producer: `cro-specialist`. Sign-off:
`performance-lead`. Read the [audit playbook](../playbooks/cro-audit.md)
first. Fill every field; a field with nothing to say reads "Not known:"
and how it will be found, or "Not applicable:" and why. The audit stays
inside the agency, so there is no client approval or release line.

```
# Conversion audit (`cro-audit`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `marketing-strategy` v<n>, `performance-report` v<n>,
  `optimisation-plan` v<n>, `landing-page-build` v<n>, `qa-report` v<n>
  (those that exist)
- Sign-off: `performance-lead`, YYYY-MM-DD

## Scope
- Business: one line.
- Model: lead | e-commerce | booking.
- Page or funnel: URL or the steps, in order.
- Macro conversion: the outcome the business is paid for, with its value
  in AED.
- Target cost per macro conversion: amount in AED.
- Data window: two dates, YYYY-MM-DD to YYYY-MM-DD.
- Inputs used: artifact ids, tools and access actually available.

## Verdict
- Diagnosis: one sentence on where most value leaks and why.
- Top three changes: each with an owner (agent id).
- Cannot judge yet: what is missing and how it will be found.
- Test feasible: yes | no, with the sample-size arithmetic in one line.
- Cost of doing nothing: conversions or AED a month.

## Measurement state
- Tracked: events counted today, by name.
- Not tracked: Markdown table with columns Item, Fix, Owner (agent id or
  named person with role), one row for each of calls, chats, offline
  closes and any other gap.
- Data quality checks run: duplicates, bots, consent loss, outcome.

## Funnel numbers
- Steps and counts: Markdown table with columns Step, Visitors, Step
  rate, Mobile rate, Desktop rate, Source; every cell has a value.
- Biggest drop: the step and the segment that drives it.
- Reliability: any rate on under 100 events is marked directional.

## Findings
- One block per finding, ranked, each with these lines: Id; Problem
  (one line); Evidence with grade A client data, B repeated qualitative,
  C published study or heuristic; Effect on visitors; Recommendation;
  Impact, confidence and cost each 1 to 5, each with its reason; Owner
  (agent id) and the artifact handed over.

## What works
- Markdown table with columns Element, Evidence: what to protect from
  change and the evidence it works, one row each.

## UAE and bilingual checks
- Markdown table with columns Check, Result, Reason; Result is pass |
  fail. Arabic rows read "Not applicable:" unless the client chose
  Arabic. One row each for: Arabic version, right-to-left layout,
  language switch, phone formats, WhatsApp, payment methods, VAT display, local
  trust signals.

## Plan
- Fix now, without a test: list, with why it is safe.
- Tests: experiment ids handed to `experiment-plan`, or "None:" and why.
- Research still needed: Markdown table with columns Method, Sample,
  Effort in days.
- Next 30 days: order of work by week.
- Measure: metrics, window, control, guard metric that must not fall,
  stop condition.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| risk, decision or dependency | agent id or role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds fixes marked for build; fixes tracking | date |
| `graphic-designer` | produces the visual changes in the plan | date |
| `copywriter` | writes the copy changes in the plan | date |
```
