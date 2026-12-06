# Build the project plan

## Trigger

The strategy is signed off, approved by the managing director when it
is major, and approved by the client; `roadmap-90d` and
`content-pillars` follow it, and the Account Manager sends them to you.
Or the Operations Manager asks for a re-baseline. Do not plan from a
strategy that is still in review: the order of work is fixed in
`org/lifecycle/strategy.json` and `planning.json`.

## Inputs

`roadmap-90d`, `content-pillars` (campaign ideas and the content
workload), `marketing-strategy` (signed off and client approved),
`client-brief` (budget, people, constraints), `onboarding-pack`
(kickoff agenda, onboarding timeline, agreed response times),
`resource-confirmation` (people, hours, tools and start date),
`optimisation-plan` when re-baselining a later phase, the roster in
`org/org.json`.

Tracks the status of (does not read): `access-checklist`.

## Steps

1. **Check the order, then read for the date and the money.** The
   strategy must be signed off, approved by the managing director when
   major, and client approved; `roadmap-90d` and `content-pillars`
   signed off. Then extract the client's fixed
   dates (launch, event, season, permit expiry) and the budget per
   channel. Done when each fixed date has a source line in the plan.
2. **List the deliverables.** One line per roadmap action, mapped to an
   artifact id where one exists. Done when every roadmap action has a
   deliverable and every deliverable has a roadmap action.
3. **Break into tasks** with the four-question test
   ([work breakdown](../frameworks/work-breakdown.md)). Include
   hand-offs, sign-offs, client approvals, filings and tracking tests
   as tasks. Done when no task is over five days or lacks an owner.
4. **Link dependencies** from
   [marketing dependency chains](../frameworks/marketing-dependency-chains.md).
   Done when each task has at least one predecessor or is marked a
   start.
5. **Estimate and schedule** with
   [estimate and schedule](estimate-and-schedule.md). Done when the
   critical path and buffers are shown against the fixed dates.
6. **Check capacity and the calendar.** Load every agent by week
   ([capacity and flow](../frameworks/capacity-and-flow.md)); lay the
   weekend, holidays, Ramadan and summer on the schedule
   ([UAE](../uae.md)). Done when no agent is over 90 per cent in any
   week and no task sits on a non-working day.
7. **Log risks and assumptions.** At least five risks, each with owner
   and trigger ([risk register](../frameworks/risk-register.md)).
8. **Write the `project-plan`** with
   [the template](../templates/project-plan.md) and run the
   [plan review](../checklists/plan-review.md).
9. **Submit** to the Operations Manager for sign-off; ask for agent
   availability confirmation in the same message. Done when sign-off
   is recorded. Then create the tasks in the tracker with dependencies
   ([tools](../tools.md)) and issue briefs
   ([assign and brief](assign-and-brief.md)).

## Decision points

- Deadline does not fit: do not squeeze durations. Present three
  options (move the date, cut scope, add capacity) with the cost of
  each; send via the Account Manager.
- Fixed date before the 85th percentile estimate: plan to the date,
  mark the project amber from day one and say why.
- A roadmap action with no measurable output: return it to the
  Marketing Strategist through the Account Manager.
- Parallel chains competing for one agent: stagger by priority from
  the KPI the client cares about most.

## Quality gate

[Plan review](../checklists/plan-review.md) passes; sign-off by the
Operations Manager.

## Output

`project-plan` using [the template](../templates/project-plan.md);
worked case in [Daleel plan](../examples/daleel-project-plan.md).

## Failure modes

- A plan that is a list of dates with no chain. Detect: fewer than
  half the tasks have predecessors.
- Plan built for the average week, not the Ramadan or Eid week.
- Missing client tasks, so the client's delays look like the agency's.
- Over-detail: tasks for steps. The plan becomes unmaintainable.

## Effort

About 3 to 4 working hours for a 90-day plan for one client; a
re-baseline after a change takes under an hour.
