# Template: marketing-strategy

Built by the [strategy document playbook](../playbooks/strategy-document.md).
The strategy owns the KPI tree; `measurement-plan` v2 maps it to events.
The whole structure sits in the block below. Each section is a `##`
heading; under it, one line per field says what a senior fills in, and
tables are written with their column names. Other agents read these
fields as data, so keep them as rows, not prose: the total monthly
budget and each channel's budget in AED, the KPI tree, the targets, the
message hierarchy, the claims register, the funnel table and the revenue
bridge per scenario. At most three objectives.

```
# Marketing strategy (`marketing-strategy`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `marketing-strategist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `client-brief` v<n>, `measurement-plan` v1,
  `research-dossier` v<n>
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD
- Sign-off: `account-manager`, YYYY-MM-DD
- Approval: `managing-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>, standing release name if any

## Page one: the strategy on a page
- Situation: two sentences and the key number.
- Diagnosis: the obstacle and its cause.
- Guiding policy: what we will do and what we will not do.
- Actions table: Action | Owner | Date. Three to five rows, in order; the
  owner is an agent id, `client` or a named person with their role.
- Total monthly budget: amount in AED, media only, and the first 30 days.

## Objectives and KPI tree
- Business goal: amount, unit, date and source, in the client's terms.
- Objectives table: Objective | Stage | Direction and size | Date. At
  most three rows.
- KPI tree table: KPI | Parent | Leading or lagging | Unit | Baseline |
  Measure name. One row per node; the name is the measurement pack's.
  Unit is one word: count, percent, AED, ratio or days; the period (a
  month, a week) is in the KPI's name. Not-known baselines say how found.
- Targets table: KPI | Floor | Target | Stretch | Date | Basis. One row
  per KPI; the basis is a short phrase naming the source of the numbers.
- Ceiling check: whether the base case meets the client's cost ceiling,
  with the arithmetic and what closes any gap.
- Guardrails table: Guardrail | Limit | Why. Include the client's cost
  ceiling and the same ceiling per customer.

## Audience and positioning
- Target segments and excluded segments, each excluded one with a reason.
- Positioning statement: target, frame, benefit and proof in one line.
- Landing leads (for a website): a set of at least two beliefs, each with
  the moment it lands and its proof. The concepts choose from the set;
  no one belief is fixed for every concept.
- Message hierarchy table: Level | Message | Proof. Levels: promise,
  reason 1 to 3, call to action per journey stage.
- Language approach: Arabic, English and others, per segment.
- Claims register table: Claim | Proof | Signed off by.
- Image and wording rules: the rules on images, before-and-after
  material and superlatives that bind the claims, and who decides.

## Journey and channel plan
- Journey map table: Step | Days | Drop % | Evidence grade. The first
  step has no drop: write 0.
- The weakest step in one line, with the lost volume.
- Channel table: Channel | Job | Segment | Message | KPI | AED a month |
  Owner. The rows sum to the total monthly budget.
- Rejected channels table: Channel | Rule it failed | Reason.

## Brand and activation balance
- Split: reach % and conversion %, with the reasoning, including what the
  evidence does not decide.
- Evidence grade of the split: one word: measured, benchmarked, inferred
  or assumed.

## Budget and forecast
- Funnel table: Stage | Rate | Source | Grade.
- Contribution per sale: AED per customer over the stated horizon (twelve
  months for a clinic, one order for a shop).
- First-sale contribution: AED on the first sale; the same figure as
  contribution per sale where the first sale is the only one.
- Break-even return on ad spend: a ratio, with its basis.
- Target cost per customer: AED at the plan's cost per booking or order;
  one value.
- Payback months: cost per customer over monthly contribution.
- Basis of the unit economics: the working and the assumptions behind the
  five lines above, in one or two lines, each assumption marked.
- Revenue bridge table, every scenario itemised (pessimistic, base,
  optimistic): Scenario | Line | Unit | Amount, ending with a total line
  per scenario. Unit is AED (a month), or bookings or jobs (a month) when
  the client's goal is a volume.
- Binding constraint: what limits results, with the number.
- Decision triggers table: Trigger | Number | Action (scale, hold, stop).

## Offer and pricing
- Offer change proposed, its cost in the forecast, and the test.

## Test-and-learn agenda
- Assumptions table: Assumption | Grade | Impact 1-5 | Uncertainty 1-5.
- First five tests table: Test | Hypothesis | Metric | Stop date.

## Reporting rhythm
- Weekly check day (internal), the client report once per period
  (ads: monthly), day-45 and day-90 review dates, who decides what.

## Open items
| Item | Owner | Due |
Risks with early signal and response; decisions the client must take;
dependencies. One row each, each with a date.

## Hand-off
| To | What they do next | By |
`creative-director`: review (sections named). `performance-lead`:
budget and KPI sections for the optimisation plan.
`marketing-analyst`: KPI tree to events, `measurement-plan` v2.
`project-manager`: roadmap and plan. `social-media-manager`: calendar.
`seo-specialist`, `ppc-specialist` and `cro-specialist`: channel
sections for their own plans. `crm-email-specialist`: advice only;
email and WhatsApp are the client's own.
`community-manager`: voice and boundaries for replies.
`arabic-editor`: writes the Arabic brand sheet from the signed strategy.
```
