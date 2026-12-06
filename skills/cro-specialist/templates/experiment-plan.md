# Template: experiment-plan

Artifact id `experiment-plan`. Producer: CRO Specialist. Sign-off:
Performance Marketing Lead. Read the
[experiment playbook](../playbooks/experiment-plan.md) first.

## 1. Identity

- Test id and name: short, unique, dated.
- Owner, reviewer, planned start and end dates.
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

## 7. Risks and quality assurance

- Pre-launch checks done: variants render on phone, Arabic and
  English; events fire; consent respected.
- Novelty, seasonality and campaign overlaps in the window
  (Ramadan, Eid, sales, campaign changes).
- Legal or claim changes needing sign-off by the client.

## 8. Read-out (filled after the test)

- Result: numbers, interval, SRM check outcome.
- Decision taken and date; who ships it.
- Learning in one sentence, filed in the learning log.
