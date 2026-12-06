# Test plan (`experiment-plan`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `cro-audit` v<n>, `optimisation-plan` v<n>
- Sign-off: `performance-lead`, <date>

Read the [experiment playbook](../playbooks/experiment-plan.md) first.
Launching a test is prepared for a person's release; the plan names who
makes it. The client approval line applies when the test changes price,
a claim or legal wording: add `- Client approval: <name and role>,
<date>, <where the proof is>`; add `- Release: <who>, <date>, level
<n> | standing release <name>` once launched.

## 1. Identity

- Test id and name: short, unique, dated.
- Owner, planned start and end dates.
- Linked finding or backlog item and its evidence.

## 2. Hypothesis

- Because (evidence), changing (element) for (segment) will change
  (primary metric) by about (size), because (mechanism).
- Why this size: where the expected effect comes from, honestly graded.

## 3. Design

- Variants: control and each variant, with screenshots or a spec link.
- What changes and what must not change.
- Unit of randomisation: visitor, session or user; why.
- Traffic included and excluded: sources, devices, languages.
- Split: share to each variant; reason for any uneven split.
- Tool and method: client-side, server-side, redirect; flicker plan.

## 4. Metrics

- Primary metric: one, with exact definition and event.
- Guardrail metrics: at least two (lead quality, revenue per visitor,
  speed, refunds), each with a harm threshold.
- Secondary metrics: diagnostic only; not used to declare a winner.

## 5. Sample and duration

- Baseline rate and its source and window.
- Minimum detectable effect and why it is worth detecting.
- Significance level, power, one- or two-sided.
- Sample size per variant: the arithmetic shown.
- Eligible traffic per week and the weeks needed, rounded up to whole
  weeks and at least two full weekly cycles.
- Feasibility verdict: run, redesign as a bigger change, or hand to
  the low-traffic playbook.

## 6. Decision rules

- Stopping rule: fixed horizon date or sample, written before launch.
- No peeking rule or the sequential method used.
- Sample-ratio check: threshold and who runs it.
- Win, lose and inconclusive: what we ship in each case.
- Segments to inspect afterwards and the caution on subgroups.

## 7. Quality assurance

- Pre-launch checks done: variants render on phone, Arabic and
  English; events fire; consent respected.
- Calendar, campaign and claim risks go to Open items below.

## 8. Read-out (filled after the test)

- Result: numbers, interval, SRM check outcome.
- Decision taken and date; who ships it.
- Learning in one sentence, filed in the learning log.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks: novelty, seasonality, campaign overlaps (Ramadan, Eid,
sales) | | |
| Legal or claim changes needing client approval | | |
| Decisions still open | | |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds and checks the variant, split and events | |
| `ppc-specialist` | holds ad and budget changes on the tested pages | |
| `marketing-analyst` | confirms events and checks the sample ratio | |
| `crm-email-specialist` | holds sends that touch the test traffic | |
