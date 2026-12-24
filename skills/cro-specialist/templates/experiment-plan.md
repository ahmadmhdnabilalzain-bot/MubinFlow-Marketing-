# Template: experiment-plan

Artifact id `experiment-plan`. Producer: `cro-specialist`. Sign-off:
`performance-lead`. Read the
[experiment playbook](../playbooks/experiment-plan.md) first. Launching
a test passes the automated gates first (`experiment-stats` for
sample, ratio check and end rule); the client releases it (release
level, LEDGER 4a), never automatically, and a test that spends the
client's money or changes their live site always waits for the
client's yes. When a test changes price, a claim or legal wording,
add a header line `- Client approval: name and role, YYYY-MM-DD,
where the proof is`. Once launched, add `- Release: the client's
authorised user, YYYY-MM-DD, level <n> | standing release name`. A
field with nothing to say reads "Not known:" and how it will be
found, or "Not applicable:" and why.

```
# Test plan (`experiment-plan`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `cro-audit` v<n>, `optimisation-plan` v<n>,
  `measurement-plan` v<n>, `performance-report` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD

## Test
- Test id and name: short, unique.
- Owner: agent id; planned start and end, YYYY-MM-DD.
- Linked finding: id in the `cro-audit` and its evidence grade.

## Hypothesis
- Statement: because (evidence), changing (element) for (segment) will
  change (primary metric) by about (percentage), because (mechanism).
- Why this size: where the expected effect comes from.
- Worth: contribution in AED a week if it holds.

## Design
- Variants: control and each variant, with a link or screenshot.
- Unchanged: what must not change.
- Unit of randomisation: visitor | session | user | zone-window
  (shared supply, see marketplace tests) | zone.
- Why this unit: one line; for shared supply, the lag, window and
  washout.
- Arms: control and one bundle; a list of arms over three needs its
  correction and its sample shown.
- Traffic included: sources, devices, languages.
- Traffic excluded: staff, bots and any other group.
- Split: percentage to each variant; reason for any uneven split.
- Tool and method: client-side | server-side | redirect; flicker plan.
- Holds: campaign changes for `ppc-specialist` and the client's own
  sends, each with dates YYYY-MM-DD to YYYY-MM-DD.

## Metrics
- Decision metric: one, written before launch, with its event name
  from `measurement-plan` (contribution per start where payment mix
  or fees differ by arm; approved or qualified per visitor for a
  lender or lead business, read after the approval lag).
- Guardrails: at least two, each with a number as harm threshold
  and the direction of harm (for example payment failure up 0.5
  point; p75 LCP above 2.5 s; Arabic arm worse than its control by
  2%).
- Variance reduction: pre-period covariate and window, or "none".
- Secondary metrics: diagnostic only, listed by name.

## Sample and duration
- Baseline rate, its window and source.
- Minimum detectable effect: percentage, relative, and why it is worth
  detecting.
- Significance level, power, one- or two-sided.
- Sample per variant: the arithmetic shown, with the measurement
  pack's formula.
- Eligible traffic a week and weeks needed, rounded up, at least two.
- Feasibility: run | redesign as a bigger change | low-traffic route.

## Decision rules
- Stopping rule: fixed end date or sample, written before launch;
  early stop for harm only, at the 99% interval.
- Window: dates, whole weeks, the regime it sits in (sale, Ramadan,
  ordinary), and what is frozen elsewhere.
- Ramp and holdback: steps (for example 10, 50, 100%) with dates; the
  old version switchable; holdback share and length, or "none" with
  the limit of a before-and-after check.
- No peeking, or the sequential method used.
- Sample-ratio check: who runs it and the thresholds; a read-out
  with p below 0.001 is void and the plan says what is rerun.
- Win, lose, inconclusive: what ships in each case.
- Segments read afterwards, and the caution on them.

## Quality assurance
- Variant checked on phone and desktop, in every language the client
  chose.
- Events fire in both arms.
- Consent: events fire only after consent, as in `measurement-plan`.

## Read-out
- Result: counts, interval, sample-ratio outcome (after the test).
- `Decision: adopt | repeat | drop | park`, date, who ships it; rules
  in the [read-out checklist](../checklists/test-readout-review.md).
- Learning in one sentence, filed in the learning log.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| risk, calendar conflict or decision | agent id or role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds and checks variant, split, events | date |
| `ppc-specialist` | holds ad and budget changes on tested pages | date |
| `crm-email-specialist` | notes the client's own sends on tested pages | date |
| `marketing-analyst` | confirms events; runs sample-ratio check | date |
| `copywriter` | writes the variant copy | date |
| `graphic-designer` | makes the variant design | date |
```
