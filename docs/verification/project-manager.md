# Verification note: project-manager pack

## What was built

The role pack `skills/project-manager/`: a router, eleven playbooks, ten
frameworks, three templates (`project-plan`, `status-report`, `task-log`), three
worked examples (Daleel Home Care, Rimal Roastery, Sahaab Skin
Clinic), three checklists, UAE scheduling notes, a tools file and 17
sources. Evals are in `evals/project-manager/`: nine scenarios and a
rubric.

## Coverage map

- Break the roadmap into deliverables and tasks: playbooks/project-plan,
  frameworks/work-breakdown.
- Estimate and schedule: playbooks/estimate-and-schedule,
  frameworks/estimation-norms, frameworks/critical-path-and-buffers.
- Assign and brief: playbooks/assign-and-brief (nine-field brief).
- Cadence and reporting: playbooks/run-cadence, templates/status-report,
  frameworks/status-and-alerts.
- Monitor, alert, unblock, escalation ladder: playbooks/monitor-and-unblock.
- Change control: playbooks/change-control, examples/sahaab-permit-chain.
- Pre-delivery gate: playbooks/pre-delivery-gate,
  checklists/pre-delivery-gate.
- Launch runbook: playbooks/launch-runbook, checklists/go-live.
- Retrospective: playbooks/retrospective, frameworks/delivery-metrics.
- Responsibility matrices, critical path: frameworks/work-breakdown,
  frameworks/critical-path-and-buffers.
- Turnaround ranges (marked judgement), revision cost, approval service
  levels: frameworks/estimation-norms.
- Dependency chains: frameworks/marketing-dependency-chains.
- Capacity, utilisation, flow against sprints: frameworks/capacity-and-flow.
- Risk register: frameworks/risk-register.
- Red, amber, green and alert design: frameworks/status-and-alerts.
- Blocked client inputs: playbooks/client-input-chasing.
- Documentation: frameworks/documentation-standards.
- Task state machine: frameworks/task-state-machine.
- Project dashboard: playbooks/project-dashboard.
- Acting alone: SKILL.md section.
- UAE angle: uae.md. Tools and APIs: tools.md.

## Checks

- `node tools/validate-pack.mjs skills/project-manager`: PASS.
- `node tools/check-lines.mjs`: PASS.

## What remains

- Fix pass (review at 432dcad): permit and holiday statements re-sourced
  to the Ministry, DHA and u.ae pages; 2027 dates tagged `[unverified]`.
- Two links to shared packs (`uae-market`, `compliance`) are deferred
  until those packs merge.
- Second pass: Asana, Jira, Trello, Google Calendar and Slack limits
  re-read on the vendor pages on 2026-12-06 and match the pack.
- The 2027 Ramadan and Eid dates come from two news sites that could
  not be opened in full; they are tagged `[unverified]`.
- Turnaround norms, buffer sizes and thresholds are judgement and are
  tagged; they should be replaced by the agency's own cycle times.
