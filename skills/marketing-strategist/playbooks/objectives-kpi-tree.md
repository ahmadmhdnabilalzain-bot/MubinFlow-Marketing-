# Playbook: objectives and the KPI tree

Feeds `marketing-strategy`, which owns the KPI tree. The Marketing
Analyst's `measurement-plan` v2 then maps each KPI to events and data
sources (its KPI map).

## Trigger

After the diagnosis, before channels are chosen; again at each quarterly
reset.

## Inputs

Artifacts consumed: `client-brief` (the client's goal, target, ceiling and
lead definition in the client's terms), `measurement-plan` v1 (what can
be measured today and the baseline), `research-dossier`.

Business goal, baseline funnel, margin and capacity data, benchmarks
(see [KPIs and targets](../frameworks/kpi-targets.md)).

## Steps

1. **Write the business goal in money and date.** For example: new
   revenue per month by a date, at a cost ceiling. Done when it has a
   number, a date and a source.
2. **Convert to marketing objectives.** Three at most, each tied to the
   goal and to a funnel stage: acquire (new customers), convert (rate
   or value), retain (repeat). Where growth is limited by hiring,
   add recruitment as its own objective
   ([recruitment](../frameworks/recruitment-and-employer.md)). Done when
   each objective states direction, size and date.
3. **Build the tree.** From the goal, branch to drivers: revenue = orders
   x average order value; orders = visitors x conversion; and so on down
   to channel KPIs. Done when each leaf is something a channel owner
   controls and the maths multiplies back to the goal.
4. **Set the baseline** for every node from step-3 records, with date and
   grade. Done when no node is blank; blanks become measurement tasks.
5. **Set targets.** Use the method in
   [KPIs and targets](../frameworks/kpi-targets.md): baseline, then
   benchmark range, then capacity cap. Give three values: floor, target,
   stretch. Done when each target has its basis written beside it.
6. **Split leading and lagging.** For each lagging KPI (revenue,
   booked jobs) choose one leading KPI that moves within two weeks
   (qualified enquiries, add-to-cart rate). Done when the review
   cadence can act on the leading ones.
7. **Add guardrails.** Cost ceiling, minimum quality (for example show-up
   rate or return rate), and the capacity limit. Done when a target
   cannot be hit by breaking a guardrail unnoticed.
8. **Take definitions from the home.** KPI names, definitions and
   formulas come from the
   [measurement](../../measurement/SKILL.md) pack (its KPI files);
   the client's own lead definition comes from the `client-brief`.
   Done when each KPI in the tree uses a measurement name.
9. **Hand the KPI list to the Marketing Analyst** in the strategy's
   Hand-off section, for `measurement-plan` v2. Done when the Hand-off
   row names the KPIs and the date.

## Decision points

- A figure the client brief marks "Not known:" is no value, never 0
  and never a placeholder: do not compute with it, carry the "Not
  known:" and who is asked into your own document, and say what the
  work does meanwhile.
- Goal exceeds what funnel maths allows at the budget: show three
  options (raise budget, lower the target, extend the date) with
  numbers; do not choose silently.
- Only vanity metrics are measurable today: set the first target as
  getting the measurement right by day 30.
- Capacity is the limit (for example technicians): set an upper bound
  and a throttle rule.

## Quality gate

Multiply the tree back to the goal and it matches. Every target has a
basis; every KPI has an owner, a source and a cadence.

## Failure modes

- Targets copied from benchmarks that fit another market. Detect: no
  baseline beside the target.
- Cost per lead falling while quality falls. Fix: pair each cost KPI
  with a quality KPI.
- Too many KPIs: more than seven at the top. Fix: cut to those that
  trigger a decision.
- Treating a platform's reported conversions as the lagging KPI.

## Effort

Half a day if the baseline exists; two days if it must be rebuilt.
