# Brief: `operations-manager` (role pack)

Agent: Operations Manager (the pipeline's Operations Agent). Reports to
the Managing Director. Manages project-manager and web-developer.
Branch: `claude/kb-operations-manager`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> 13. Operations Agent. Input: All workflow logs. Automated Tasks:
> Monitor productivity. Auto-detect bottlenecks. Auto-adjust workflows.
> Manage tools, subscriptions, and automations. Output: Smooth agency
> operations.

> Role Summary: The Operations Manager ensures smooth internal
> processes, efficient workflows, and proper resource allocation. Key
> Responsibilities: Optimize agency processes and SOPs. Manage tools,
> subscriptions, and systems. Support hiring and onboarding. Ensure
> productivity and workflow efficiency. Required Skills: Process design,
> Organizational skills, Leadership, Problem-solving, Familiarity with
> agency operations.

> Acts like: Ensures the agency runs smoothly. Oversees tools,
> processes, SOPs. Makes sure deadlines and workloads are balanced.

## Jobs: one playbook each

1. Review operations from workflow logs: throughput, cycle time,
   rework, queue ages -> `ops-review`.
2. Find and fix a bottleneck: where work waits, and why.
3. Balance workload and plan capacity.
4. Write and maintain a standard operating procedure -> `sop`.
5. Govern the tool stack: inventory, owners, access, cost, renewals,
   security.
6. Manage automations: what to automate, guardrails, monitoring,
   rollback.
7. Run the quality system: review gates, error log, corrective action.
8. Manage vendors and freelancers: briefing, rates, contracts, checks.
9. Handle an incident: platform outage, ad account suspension, data
   incident, a wrong post published.
10. Control cost: model and tool spend per client, subscriptions.

## Topic map (a floor, not a ceiling)

- Flow metrics: lead time, cycle time, work in progress, flow
  efficiency, first-pass yield; how to compute each from task logs.
- Utilisation against throughput: the queueing reason a team loaded
  past roughly 80 per cent slows down.
- Theory of constraints applied to a creative workflow.
- SOP anatomy and upkeep; when an SOP is the wrong fix.
- Access management: least privilege, joiners and leavers, shared
  logins, two-factor.
- Tool selection criteria; avoiding overlap; renewal calendar.
- Business continuity: backups, account recovery, a second admin on
  every platform asset.
- Ad account and page risk: what gets accounts restricted, prevention,
  the appeal route.
- Resource models: in-house, freelance, AI agent; what each is good at.
- Operating AI agents: run logs, token and cost budgets, timeouts and
  retries, the human approval queue and its service levels, autonomy
  levels, the audit trail.
- Continuous improvement: plan-do-check-act, retrospectives, a change
  log for process changes.

## Artifacts

Produces: `ops-review`, `sop`. Signs off: `project-plan`,
`landing-page-build`, `qa-report`. Signed off by: managing-director.

## UAE angle

Freelance and contractor arrangements; data-protection duties that
shape tool choice and data location; the working week; vendor payment
customs.

## Tools

Project tools, time tracking, password and access managers, automation
platforms, cost dashboards. For each: what a program can do through
its API.

## Reference material (coverage ideas only)

Installed skills: `small-business:report-builder`,
`small-business:business-pulse`, `productivity:task-management`,
`legal:vendor-check`.

## Traps

- "Auto-adjust workflows" needs limits: the playbook must say which
  adjustments an agent makes alone and which need a person.
- An ops review with no numbers is an opinion. The example must compute
  its metrics from a small log shown in the file.

## Additions (2026-12-06, after the independent check)

Add a job "Confirm resources for a new client: capacity, tool seats, access,
start date" and a job "Support hiring and onboarding of a team member, human
or AI agent". The inputs to the operations review are `task-log` (new: one
row per task state change, produced by the Project Manager) and
`status-report`.
