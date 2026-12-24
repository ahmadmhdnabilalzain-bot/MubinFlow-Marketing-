# Sign-off gates

**Trigger:** the project manager submits a `project-plan`; the web
developer submits a `landing-page-build` or `qa-report`; before the
Operations Manager sends an `ops-review` or `sop` for sign-off.

**Inputs:** the artifact; `landing-page-spec`, `measurement-plan`,
`request-routing` (scope, price or dates changed since the plan), capacity
table, `task-log`, prior sign-off notes.

**Output:** a sign-off note (own format): accepted or declined, failed
checks by number, required fixes, who fixes them, resubmission date.

## Who signs what (per `org/artifacts.json`)

- `project-plan`, `landing-page-build`, `qa-report`: the Operations
  Manager signs off.
- `ops-review`, `sop`: the Managing Director signs off; the Operations
  Manager runs the [pre-handoff checklist](../checklists/pre-handoff.md)
  first, as the gate below.
- Signing off is an agent's decision and needs no person. It is not a
  release. The client releases the page to the public (a live site
  changes: release level, LEDGER 4a); a maintenance mandate, a standing
  release the client signs once, covers the web developer's tier-one
  fixes inside its limits. Anything outside the mandate goes to the
  client's release.

## project-plan

Use the [project-plan checklist](../checklists/signoff-project-plan.md).

1. Check scope, owners and dates against the proposal and the
   `roadmap-90d`. Done when each deliverable maps to a task.
2. Check load: apply the capacity method (see
   [capacity planning](capacity-planning.md)). Any person above 80
   per cent without a stated decision: decline.
3. Check dependencies and the critical path, UAE calendar (Ramadan,
   Eid, weekends of the client), the client's approval rule
   (see [service levels](client-service-levels.md)) and float of at
   least 15 per cent on the critical path [judgment].
4. Check gates: reviews and sign-offs appear as tasks with owners.
5. Decide. Done when the note names every failed check.

## landing-page-build

Use the [landing-page checklist](../checklists/signoff-landing-page.md).
Verify against the `landing-page-spec`: content and claims match the
approved copy; mobile layout; form works and routes leads; tracking
events fire once and carry the right values (see
[measurement](../../measurement/SKILL.md)); consent notice present
where required; speed within the agreed budget; accessibility
basics; Arabic and English parity and right-to-left layout where
Arabic is shown; the machine Arabic check and the reader panel have
passed (`docs/standards/automated-review.md`); no staging links;
backups and rollback ready.

## qa-report

Use the [qa-report checklist](../checklists/signoff-qa-report.md). A
`qa-report` is accepted when it shows evidence, not assertions:
screenshots or logs, test devices and browsers, test data, each
event fired in a real test, the tester not being the builder
[judgment]. A report that says "all passed" with no evidence is
declined.

## ops-review and sop (before the Managing Director signs off)

Gate for the Operations Manager's own artifacts. Pass only when the
[pre-handoff checklist](../checklists/pre-handoff.md) passes: metrics
recomputable from the log, actions with owner, metric, baseline and
date, no more than three actions; for an `sop`, every step has a
done-condition and an agent followed it without help. A
failed item returns the draft to its author; the Managing Director
sees only a draft that passed. The `sop` also needs the test record.

## Decision points

- Deadline pressure: do not accept with a failed critical check
  (tracking, form, claims, consent). Offer a dated plan or a
  reduced launch.
- Minor findings: accept with a list and a date for fixes if none
  affects data, money, or claims.
- Disagreement with the web developer or project manager: show the
  evidence; escalate to the Managing Director only after one fix
  cycle.

## Quality gate

Every decline names a check and the evidence; every acceptance can be
traced to the checklist.

## Failure modes

- Rubber-stamping: detect by sign-off time under five minutes on a
  full page build.
- Perpetual declines: restate the minimum for acceptance in the
  first note.
- Checking the page and not the data: fire the events and look at
  the platform, not just the tag manager.

**Effort:** thirty to ninety minutes per sign-off.

## Choosing

Verified: 2026-12-14. Gates are decided before the work arrives, and
a failed gate gets a short blameless review [S15513]. Limits follow
[S15514]; thresholds are house rules [judgment].

- Plan with any person over 80% and no stated decision: decline.
- Plan that passes: sign; the project manager schedules from it.
- Page build: sign for quality; the client releases it to the public.
- Failed gate, small defect: decline with the fix list and the date.
- Same defect twice in a quarter: change the checklist, not the
  reminder.
- `ops-review` or `sop`: run the pre-handoff checklist, then send to
  the Managing Director.

## Traps

- Signing to save time; log how long each sign-off took.
- Fixing the artifact yourself; send it back with the list.
- A sign-off note with no resubmission date.
- Treating sign-off as release.
- Checking against the proposal and not the signed order.
