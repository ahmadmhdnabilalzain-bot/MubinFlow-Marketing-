# Build the project plan

Verified: 2026-12-14. Updates are prepared and timed before the event
[S15510]; the review after it is blameless, with tracked actions
[S15511]. Dates and limits are house rules [judgment].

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

## Table conventions

A plan table is checked by recomputing it. State these once, at the top
of the table, and keep them for every row [judgment].

1. **One duration column, in elapsed working days.** Effort (hours of
   work) goes in its own column and is converted by the owner's
   availability: 4 days of effort for a client's person in two days a week
   (40 per cent) is 10 elapsed working days. Never put effort in the
   duration column. Reason: the path adds elapsed time, and a part-time
   owner's calendar is longer than the work.
2. **State the day numbering.** "Day 0 is the start date. A task of 2
   days starting on day 0 finishes on day 2; its successor starts on
   day 2." Start and finish are derived: recompute them from the
   durations and links before sending. Add the date beside each day
   number from the working calendar ([UAE](../uae.md)), so removed days
   are skipped, not counted.
3. **The project buffer is a row.** Its own duration, its own link
   (after the last path task), the label "buffer". The path total then
   includes it, and the end date is the path end.
4. **Count the added tasks.** Every hand-off, sign-off, client
   approval, filing, tracking test, access request and launch check is
   a row. Count the rows against the roadmap actions and write both
   numbers ("14 roadmap actions, 31 rows, 17 added"). A plan whose rows
   are only the roadmap's actions is incomplete.
5. **Recompute.** Run the forward pass (start = latest finish of the
   predecessors) and the backward pass (latest finish = earliest latest
   start of the successors); slack = latest start minus start. Flag
   any row whose stated number differs, fix it, and note the result.

```js
// rows: {id, dur, after:[ids]}; ids listed in dependency order
const es = {}, ef = {}, ls = {}, lf = {};
for (const r of rows) {
  es[r.id] = Math.max(0, ...r.after.map((a) => ef[a]));
  ef[r.id] = es[r.id] + r.dur;
}
const end = Math.max(...Object.values(ef));
for (const r of [...rows].reverse()) {
  const next = rows.filter((x) => x.after.includes(r.id));
  lf[r.id] = Math.min(end, ...next.map((x) => ls[x.id]));
  ls[r.id] = lf[r.id] - r.dur;
  console.log(r.id, es[r.id], ef[r.id], ls[r.id], lf[r.id],
    ls[r.id] - es[r.id]);
}
```

Worked mini-table (invented: a leaflet and a sign-up page; the client's
designer is in two days a week). Day 0 is the start date; durations are elapsed
working days.

| ID | Task | Owner | Effort d | Avail | Dur | After |
|----|------|-------|----------|-------|-----|-------|
| 1 | Copy | copywriter | 3 | 100% | 3 | start |
| 2 | Leaflet design | designer | 4 | 40% | 10 | start |
| 3 | Client approval | client | - | - | 2 | 1, 2 |
| 4 | Tracking test | analyst | 2 | 100% | 2 | 1 |
| 5 | Launch check | project-manager | 1 | 100% | 1 | 3, 4 |
| 6 | Buffer | - | - | - | 2 | 5 |

Forward pass (start, finish): 1: 0, 3. 2: 0, 10. 3: max(3, 10) = 10,
12. 4: 3, 5. 5: max(12, 5) = 12, 13. 6: 13, 15. End: day 15.
Backward pass (latest start, latest finish): 6: 13, 15. 5: 12, 13.
3: 10, 12. 4: 10, 12. 2: 0, 10. 1: min(10, 10) = 10, so 7, 10.
Slack: rows 2, 3, 5, 6 are 0; row 4 is 7; row 1 is 7. Critical path:
2, 3, 5, 6 = 10 + 2 + 1 + 2 = 15 days, buffer included. Added tasks:
rows 3, 4, 5, 6 of 6 (4 added; rows 1 and 2 stand for the roadmap's
two actions). Recompute result: no mismatch.

## Decision points

- Deadline does not fit: do not squeeze durations. Take the safe road
  inside the signed terms (the later date or the smaller first release) and
  have the Account Manager say so in the next message.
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

## Choosing

Pick the plan's depth by the brief [judgment].

- A one-page plan (goal, dates, owners, risks) fits a short, repeat job
  such as a monthly campaign. It does not fit a launch with permits:
  it hides the chain that sets the date.
- A full plan with a work breakdown, dependencies and buffers fits a
  launch, an event or a build. It does not fit a weekly content lane:
  run that as flow with limits instead of a plan.
- A rolling plan (detail for four weeks, outline beyond) fits fuzzy
  scope. It does not fit a fixed date set by the calendar.
- Near alternative: copy last project's plan. Why not: the dependencies
  differ; copy the shape, re-estimate the dates.
- Trap: a plan nobody can read in two minutes. Put the date, the next
  gate and the owner of the biggest risk at the top.
