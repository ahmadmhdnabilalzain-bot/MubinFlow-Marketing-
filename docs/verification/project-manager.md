# Verification note: project-manager pack

## What was built

The role pack `skills/project-manager/`: a router, nineteen playbooks,
fourteen frameworks, six templates, seven worked examples, six
checklists, UAE scheduling notes, a tools file and 28 sources. Evals
are in `evals/project-manager/`: fourteen scenarios and a rubric
(the bar files hold a second question set).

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

## Alignment pass (2026-12-06)

- Acting alone rewritten with the four columns; words checked against
  the hand-offs standard.
- Templates carry the shared header and the Open items and Hand-off
  sections; the three examples carry filled headers.
- Budget allocation now precedes the paid media plan in the chains and
  in the Daleel example (schedule recomputed by script).
- Holiday dates and rules point to the UAE market pack; the pack keeps
  its scheduling rules only.
- Inputs name the artifacts the role consumes; the `task-log` is
  written in the cadence, brief and unblock playbooks.

## Final round (2026-12-06)

- Templates hold their whole structure in one fenced block, one line
  per field with its kind; the examples carry the same headings.
- A task-log example (Daleel) was written; the Sahaab permit chain is a
  worked example, not an artifact.
- The project-plan playbook plans only from a signed-off, client
  approved strategy with the roadmap and content pillars.
- The Account Manager is the client's only voice; the pack holds no
  standing release.

## Mastery build (2026-12-10)

Unit: small closes (creator advertiser permit as a hard step before
publishing). Branch `claude/mb-small-closes`.

- Permit gate: `uae.md` (creator permit and its lead time, in the
  permits section); `frameworks/marketing-dependency-chains.md`
  section 6 (creator posts: the permit gate); and the starred creator
  item in `checklists/pre-delivery-gate.md`.
- Evals: scenarios 11 to 13 in `evals/project-manager/scenarios.md`,
  with rubric entries in `evals/project-manager/rubric.md`.
- Lead time: the regulator's page was not opened. The figures in
  `uae.md` are from secondary guides and are tagged `[unverified]`.
- Still to measure: read the regulator's permit page and replace the
  tagged figures with the published ones; confirm the start date of the
  regulator's functions (the compliance pack cites 1 January 2026).

Update 2026-12-10 (V-research): NMA advertiser permit and visitor permit
pages read. Visitor service time (3 working days, AED 500) and permit
durations confirmed; resident service time and the 15-day refusal
rule were on no page opened, so they stay [unverified].

## Finishing pass (round 58)

- Checked by automated readers: every file under the pack is linked
  from the router in `SKILL.md`; no link is dead; all 28 sources are
  cited by a file and every cited tag is defined.
- Skill matrix rewritten with a "Taught in" field per row.
- No file removed; no judgement content changed.
- Round 60: the PM08 cross-document read is worded as an automated
  read (engine figure log plus a weekday table); the `uae.md` and
  `supplier-booking.md` person lines are reworded as the client's
  approval, the owner's decision on money, and the signatory's
  signature.
- Lines that said a person acts (round 58): `uae.md` line 139 (the
  client's owner
  often approves personally) and `playbooks/supplier-booking.md` line
  11 (a limit holder approves a booking). Both describe the client or
  a booking limit, not a person checking the agency's work, so they
  are left as they are. The matrix gap for PM08 says a person checks
  the cross-document read; round 46 meant to remove such lines, so it
  is reported here and left.
