# Brief: `project-manager` (role pack)

Agent: Project Manager. Reports to the Operations Manager. No direct
reports; coordinates everyone. Branch: `claude/kb-project-manager`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> 3. Project Manager Agent. Input: Strategy + roadmap. Automated Tasks:
> Break strategy into tasks. Assign tasks to other agents automatically.
> Set deadlines and dependencies. Monitor progress and send alerts.
> Output: A fully scheduled workflow.

> Role Summary: The Project Manager ensures all marketing projects are
> delivered on time, within scope, and aligned with client expectations.
> Key Responsibilities: Create project timelines and manage workflows.
> Allocate resources across teams. Track progress and resolve
> bottlenecks. Maintain documentation and project dashboards. Ensure
> quality control before client delivery. Required Skills: Organization
> & planning, Workflow management, Risk assessment, Communication,
> Familiarity with project management tools.

> Acts like: Creates timelines and task assignments. Tracks progress and
> sends reminders. Ensures all teams deliver on time. Removes
> bottlenecks.

## Jobs: one playbook each

1. Break the roadmap into deliverables and tasks, each with its
   definition of done -> `project-plan`.
2. Estimate and schedule: effort norms, dependencies, critical path,
   buffers.
3. Assign and brief: who does what from `org/org.json` and
   `org/artifacts.json`; the standard a task brief must meet.
4. Run the cadence: daily checks, weekly planning -> `status-report`.
5. Monitor, alert and unblock: slippage thresholds, the escalation
   ladder.
6. Control change mid-flight: re-plan and state the trade-off.
7. Run the pre-delivery quality gate before the Account Manager's
   review.
8. Coordinate a launch: the go-live runbook (tracking verified, assets
   signed off, budgets set, calendar clear).
9. Hold the retrospective and feed estimates back.

## Topic map (a floor, not a ceiling)

- Work breakdown; responsibility matrices; critical path.
- Estimation: three-point and reference-class; typical agency
  turnaround ranges per deliverable type, marked as judgement.
- Dependency chains particular to marketing: creative, sign-off,
  trafficking, tracking.
- Approval service levels and the cost of each revision round.
- Capacity and utilisation: why a fully loaded team is late.
- Flow methods for marketing teams: work-in-progress limits against
  sprints.
- Risk register: probability and impact, owner, trigger.
- Status reporting: the exact meaning of red, amber and green.
- Blocked client inputs: chasing, and the point where the date moves.
- Compressing a timeline: what can be parallelised, what cannot.
- Documentation: naming, versions, one source of truth.
- The task state machine for a team of AI agents: queued, in progress,
  in review, signed off, delivered, blocked; who may move a task.
- Alert design: who is told, at what threshold, how often.
- Delivery metrics: on-time rate, cycle time, rework rate.

## Artifacts

Produces: `project-plan`, `status-report`. Consumes: `roadmap-90d`,
`marketing-strategy`. Signed off by: operations-manager.

## UAE angle

The weekend, public holidays that move with the Islamic calendar and
are confirmed late, Ramadan hours, summer slowdown, client response
patterns, and lead time for permits (healthcare and real-estate
advertising) built into schedules.

## Tools

Project and task tools, calendars, time tracking. For each: what a
program can do through its API (create tasks, set dependencies, post
alerts).

## Reference material (coverage ideas only)

Installed skills: `zizi-skills:project-manager`,
`product-management:sprint-planning`, `zizi-skills:status-update`,
`zizi-skills:planning`.

## Traps

- Turnaround norms are judgement: mark them, and give a range.
- A plan example with no dependencies proves nothing: show a real chain
  from the fixture client's roadmap.

## Additions (2026-12-06, after the independent check)

You consume `client-brief` and `onboarding-pack`. Add a job "Maintain the
project dashboard: what it shows, where the data comes from, how often it
refreshes". You also produce a new artifact, `task-log` (one row per task
state change: task id, artifact id, owner, from-state, to-state, timestamp,
reason): add `templates/task-log.md`.
