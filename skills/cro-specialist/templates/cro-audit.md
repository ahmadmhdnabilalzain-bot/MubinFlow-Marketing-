# Conversion audit (`cro-audit`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `marketing-strategy` v<n>, `performance-report` v<n>
- Sign-off: `performance-lead`, <date>

Read the [audit playbook](../playbooks/cro-audit.md) first. Fill every
field. A field with nothing to say is written as "none found, checked
by: <method>", never left empty. The client approval and release lines
do not apply: the audit stays inside the agency.

## 1. Scope

- The business, in one line.
- Page or funnel audited: URL or the steps, in order.
- Business model: lead, e-commerce or booking; the macro conversion.
- Data window: dates the data covers.
- Inputs used: `marketing-strategy`, `performance-report`, tracking
  state, tools and access actually available.

## 2. Verdict in five lines

- The one-sentence diagnosis: where most value leaks and why.
- The three changes expected to matter most, each with an owner.
- What cannot be judged yet and what is needed to judge it.
- Whether a test is feasible (yes/no, from the sample-size check).
- Risk if nothing changes: in conversions or AED per month.

## 3. Measurement state

- Macro and micro conversions tracked: list, with the event names.
- Gaps: calls, chats, offline closes; each with the fix and owner.
- Data quality checks run: duplicates, bot traffic, consent loss.

## 4. Funnel numbers

- Table or list of step, visitors, step rate, by device and source.
- Biggest drop and the segment that drives it.
- Sample sizes for every rate quoted; rates on under 100 events are
  flagged as unreliable.

## 5. Findings

One block per finding, ranked:

- Id, page area, one-line statement of the problem.
- Evidence: data, recording, survey quote or heuristic, with its tag.
- Evidence grade: A (client data), B (qualitative, repeated),
  C (heuristic or published study only).
- Effect on visitors: the behaviour this causes.
- Recommendation: the specific change.
- Impact, confidence, cost: scores with reasons, per the backlog
  playbook.
- Owner and artifact: web-developer, copywriter, graphic-designer or
  ppc-specialist, and the hand-off artifact.

## 6. Things that are working

- What to protect from change, with the evidence it works.

## 7. UAE and bilingual checks

- Arabic version, RTL, language switch, phone formats, WhatsApp,
  payment methods, VAT display, local trust signals: pass or fail each.

## 8. Plan

- Quick fixes (ship without test): list, with why safe.
- Tests: ids passed to `experiment-plan`.
- Research still needed: method, sample, effort.
- Order of work over the next 30 days.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Questions for the performance-lead, risks, decisions open | | |
| Pre-handoff checklist result (link) | `cro-specialist` | |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds the fixes marked for build; fixes tracking | |
| `graphic-designer` | produces the visual changes in the plan | |
| `copywriter` | writes the copy changes in the plan | |
