# Sign-off gates

**Trigger:** the project manager submits a `project-plan`; the web
developer submits a `landing-page-build` or `qa-report`.

**Inputs:** the artifact, `landing-page-spec`, `measurement-plan`,
capacity table, prior sign-off notes.

**Output:** a sign-off note: accepted or declined, failed checks by
number, required fixes, who fixes them, resubmission date.

## project-plan

Use the [project-plan checklist](../checklists/signoff-project-plan.md).

1. Check scope, owners and dates against the proposal and the
   `roadmap-90d`. Done when each deliverable maps to a task.
2. Check load: apply the capacity method (see
   [capacity planning](capacity-planning.md)). Any person above 80
   per cent without a stated decision: decline.
3. Check dependencies and the critical path, UAE calendar (Ramadan,
   Eid, weekends of the client), client approval time (two working
   days default) and float of at least 15 per cent on the critical
   path [judgment].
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
Arabic is shown; no staging links; backups and rollback ready.

## qa-report

Use the [qa-report checklist](../checklists/signoff-qa-report.md). A
`qa-report` is accepted when it shows evidence, not assertions:
screenshots or logs, test devices and browsers, test data, each
event fired in a real test, the tester not being the builder
[judgment]. A report that says "all passed" with no evidence is
declined.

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
