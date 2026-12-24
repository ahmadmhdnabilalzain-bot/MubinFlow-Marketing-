# Agency practice against our design, and the gaps (AO1, part 2)

Verified: 2026-12-11. Part 1 is
[operating-model.md](operating-model.md); source ids S1 to S18 are
defined there. Our side was read from `protocol/operating-protocol.md`
(sections 4, 5, 9), `org/org.json`, `org/artifacts.json`,
`org/lifecycle/*.json` and the project-manager, operations-manager,
account-manager and creative-director packs. Meetings (MT1) and
consult (CN1) were checked against the brief's design, not code.

One difference shapes every row. A real agency's meetings carry
people's time. Ours carry runs, and the client sees an inbox, not a
room. So "we have it" means the record, the tool or the cadence
exists, not that people sit together.

## Practice by practice

The statuses and gaps below are as of 2026-12-11. Built since: the
effort record, rounds-used meter, capacity view, daily hot list, the
quarterly review in `account-plan`, the "changed without an order" rows
in `ops-review`, and the meeting playbooks. Past the free round no
further round is taken and no change order buys one.

Format: practice (source), then our status.

1. **Start-up meeting after the brief is approved** (S3, S13).
   Part. We have the onboarding sequence in `org/org.json` (stage
   `onboarding`: account manager collects, strategist and analyst
   review, project manager sets the timeline, operations manager
   confirms resources) and the artifacts `client-brief`,
   `onboarding-pack`, `resource-confirmation`. Missing: one forum
   where the delivery team reads the brief together and agrees the
   first 30 days. MT1 `kickoff` is that forum.
2. **Estimate approved before work starts** (S3). Have. `proposal`,
   `agency-recommendation` (client chooses a tier), `work-request`
   and `change-order` (`org/lifecycle/planning.json`) and the rule
   that nothing starts before signature (operations pack,
   `playbooks/scope-and-new-orders.md`).
3. **Job number, time booked to it** (excerpt; S11 for the figures).
   Lack. The operations and project-manager packs refer to "time
   entries" and an "overrun ratio" (`capacity-planning.md`,
   `scope-and-new-orders.md`), but no host record of effort
   exists: the only mentions of time entries in code are in two test
   fixtures. The packs rest on data nobody writes.
4. **Daily hot list** (S3) and weekly hot sheet (S4). Lack as a view.
   The host queue holds the tasks, but nobody gets one ordered page.
5. **Weekly status meeting on client status reports** (S3, S4).
   Part. Documents exist: `task-log` and `status-report` weekly
   (`planning.json`), `client-update` weekly (`reporting.json`),
   `account-manager/playbooks/weekly-meeting.md` (it says plainly
   there is no meeting; an update goes to the client's inbox). No
   internal forum. MT1 `wip` is that forum.
6. **Account-team meeting and weekly one to one** (S4). Lack, and not
   needed as such [judgment]: an agent has no development to talk
   about; the manager line is `escalate` (protocol section 9).
7. **Weekly client sync or written update with one decision** (S16,
   S18). Have. `client-update` weekly, which the account-manager pack
   says to open with the decisions needed.
8. **Internal creative review before the client sees work** (S3, S5,
   S17). Have. Reviewers and signers per artifact
   (`org/artifacts.json`), the creative director's `review-decision`,
   protocol section 5 with its grounds for blocking, rounds and the
   third return going upward. Missing only the live forum; MT1
   `creative-review` adds it and must not replace the written
   decision (see check below).
9. **Commenting separate from approving; approval timestamped and
   by name** (S8, S17). Have. Reviewers record points, signers
   decide, the client's yes is a screen gesture the host records
   (section 5), no agent records it.
10. **Revision rounds written into scope and counted** (S6, S14,
    S17). Part. Rounds are written into the `proposal` (the
    operations pack says so) and the host keeps a ledger of returns
    per document. Missing: a count of rounds used against rounds
    sold, per client and deliverable, that reaches the account
    manager before the limit is passed.
11. **Change process: out of scope, estimate, written approval,
    schedule, update scope** (S9). Have. `change-order` signed by
    the managing director, with the operations evidence playbook.
    It matches S9 step for step.
12. **Utilisation and capacity planning** (S7, S11). Part. Strong
    method (`frameworks/utilisation-queues.md`, 80 per cent ceiling;
    `playbooks/capacity-planning.md`) but no data feed (see 3). The
    run bound per period exists in the host and all meeting tasks
    will count in it (MT1).
13. **Monthly promise review and burn review** (S18, vendor). Part.
    `ops-review` monthly and `agency-scorecard` monthly
    (`operations.json`), `account-health.md` playbook. Missing: the
    short "what did we sell, what changed without a paper trail"
    check as its own step.
14. **Monthly client report review** (S13). Have. `client-report`
    monthly, reviewed by the managing director and the Arabic editor.
15. **Quarterly business review** (S15). Part. `account-plan` and
    `effectiveness-case` are quarterly (`reporting.json`),
    `roadmap-90d` quarterly. Missing: one quarterly review document
    that sets last quarter's objectives against results, as S15 asks.
16. **Annual or 360 relationship evaluation** (S2). Lack, low value
    [judgment]: a client buys one month at a time (`LEDGER.md` 4bs),
    so the yearly review has no contract moment to sit on.
17. **Ideas session** (S10). Lack. MT1 `ideas`.
18. **Retrospective or post-mortem with triggers set beforehand**
    (S12). Part. `project-manager/playbooks/retrospective.md` exists
    with a trigger (a project closes, a red item resolves, monthly
    cycle review) but no record, no owner who must act on it and no
    automatic start. MT1 `retro` adds the forum and the record.
19. **Handover packet from sale to delivery** (S18). Have.
    `account-manager/playbooks/production-handover.md`,
    `onboarding-pack`.
20. **Quick question to a colleague** (S3: creative "on call"). Part.
    CN1 `consult` is that.

## Meetings (MT1) and consult (CN1) against practice

Where practice agrees with the design:

- Chairs by kind match practice: project manager on kick-off and
  status (S3, S4), the account manager standing in on status (S3:
  account executives bring the status reports), creative director on
  creative matters (S3). Operations manager on retro is the agency
  practice of a management review of delivery [judgment].
- Blind first round is what the brainstorming evidence supports for
  ideas (S10).
- Every action becomes a task with an owner and a date; practice
  ends meetings in written tasks (S11).
- Refusals (non-chair, chair as attendee, late contribution) mirror
  the rule that only an authorised person decides (S9, S17).

Where practice differs, so the design should say so in its text:

1. **Status meetings are for sharing, not for thinking.** Real WIP
   meetings review one status report per client and take detail
   offline (S3, S4). Two rounds with blind round 1 suit `ideas` and
   `creative-review`; for `wip` a second round buys little. Say in
   the protocol that `wip` normally runs one round (`rounds` is 1 or
   2, so no code change), and that its agenda is the weekly
   `status-report` and `task-log`, not new ideas.
2. **The creative review is not the decision.** Practice keeps the
   internal review, then a named person approves (S3, S8, S17). The
   meeting-notes record has no sign-off by design, so the protocol
   must say a meeting never replaces `review_record`,
   `signoff_decide` or `review-decision`, and that a `decision` in
   meeting notes binds nobody until the signer records it.
3. **Kick-off in practice includes the client** (S13). Ours cannot:
   the client sees an inbox. So `kickoff` is the internal start-up
   meeting (S3) only, and the client-facing part is the account
   manager's `client-update`. Say so.
4. **Retro chair clash.** The project-manager pack makes the project
   manager hold the retrospective (`retrospective.md`); MT1 makes the
   operations manager the chair. Practice splits it: a project review
   by the project manager, an agency-wide review by operations
   (S12: senior reviewers, shared store). Needs one line in the
   protocol: the project manager's retro is held with the operations
   manager chairing, and the project manager's playbook should be
   updated to call `meeting_call` (MT2 touches only the new
   playbooks).
5. **Triggers.** Practice fixes triggers beforehand (S12), but
   `meeting_call` is a chair's own act. Nothing makes a chair call a
   retro. Gap 3 below.
6. **Consult** (CN1). Practice: a quick word with the creative on
   call, unrecorded (S3). Ours is recorded as a task, which is
   better for audit. Practice still gives it a job reference so the
   time lands on the client; ours should carry the `client` and the
   `ref` it is about. Facts a consult returns are advice, not a
   review: it must not count as a reviewer's point.
7. **Attendees 2 to 6.** Practice meetings are bigger but the
   vendor guidance keeps check-ins short, 15 to 60 minutes (S16,
   S18). The limit of 6 is sound for runs; no change.
8. **Cost.** Agencies count meeting hours as cost against the
   retainer (S18 burn review). The brief already counts all meeting
   tasks in the run bound; good. Add them to the effort record
   (gap 1) so the cost of meetings is visible per client.

## Ranked gaps, with designs

Ranking: first what the existing packs already assume, then what
stops money or time leaking, then what clients can see. Each design
names the record, who runs it and how it is checked.

### 1. Effort record (job reference and time booked)

- Record: a host-written row per finished task, never typed by an
  agent: `client`, `task`, `agent`, `artifact`, `kind` (work, review,
  meeting, consult), `jobRef` (the `project-plan` line or the
  `work-request`), runs used and the cost the host already knows,
  start and end. A plain host table, read by `artifact_read`-style
  view for the operations manager, the project manager and the
  account manager.
- Who: the host writes it on `task_update` `done`; the operations
  manager reads it monthly for the `ops-review`.
- Cadence: continuous; summarised weekly in `task-log`.
- Check: a test that every finished task leaves one row; a test that
  the `ops-review` total equals the sum of rows; a pack check that
  every pack mention of "time entries" names this record.

### 2. Rounds-used meter and scope alarm

- Record: per client and deliverable kind, rounds sold (from the
  signed `proposal`, a field) against rounds used (the host counts
  returns in the envelope ledger it already keeps).
- Who: the host raises it as an alarm to the account manager, who
  already answers alarms within a business day (`alarm_answer`).
- Cadence: on each return; at 80 per cent of rounds sold and at the
  limit.
- Check: a test with a scope of two rounds: an alarm at the second
  return and a refusal of the next maker task past the limit.

### 3. Meeting triggers and a retro due list

- Record: a host rule list "a retro is due when": a `change-order`
  is signed, a document passes its third return, a lifecycle stage
  closes, a campaign ends, or the month ends. Each creates a task
  for the chair (operations manager) to call `meeting_call` with
  kind `retro`. Same for `kickoff`, due when `resource-confirmation`
  is signed.
- Who: the host creates the task; the chair runs the meeting.
- Cadence: on event, plus monthly.
- Check: a test per trigger that exactly one task is created and a
  second event the same day does not duplicate it; the retro's
  actions appear in the next `ops-review` (S12: reviewed and stored).

### 4. Capacity view from the queue

- Record: a weekly host view of queued and running tasks per agent
  against the period's run bound, as a percentage; amber at 70,
  red at 80 [judgment, from our own 70 and 80 rule].
- Who: the operations manager reads it and moves work or tells the
  managing director; the project manager sees it when planning.
- Cadence: weekly, in the `ops-review` capacity table.
- Check: a test that the view agrees with the run counter; the
  `capacity-planning.md` playbook updated to read it instead of
  "hours". Needs gap 1.

### 5. Quarterly business review document

- Record: a section in `account-plan` (it is already quarterly)
  that lists last quarter's objectives from `roadmap-90d` and
  `measurement-plan` with results, then what changes next quarter.
  No new artifact: avoids a new schema [judgment].
- Who: the account manager writes it; `effectiveness-case` supplies
  the evidence; the managing director signs high-value accounts.
- Cadence: quarterly, with the `account-plan` (S15).
- Check: the shape file requires an objective-against-result row for
  every objective of the last signed `roadmap-90d`; a fixture test.

### 6. Promise review in the monthly cycle

- Record: three lines in the `ops-review`: what was sold, what the
  client now measures, what changed without a signed order (S18).
- Who: the operations manager, with the account manager's answer.
- Cadence: monthly. Check: the `ops-review` shape refuses it empty;
  each "changed without an order" row has an owner and a
  `change-order` or a reason.

### 7. Daily hot list

- Record: a host view, not an artifact: open tasks ordered by due
  date, then client risk, then age, one page for the project
  manager at the start of each period (S3, S4).
- Who: the project manager reads it; no one writes it.
- Cadence: each day the host runs agents. Check: a test on ordering
  with three clients and mixed due dates.

### 8. Consult carries a job reference

- Record: add `client` and optional `ref` (already in the consult
  design) and have the effort record (gap 1) file it under the
  artifact's job.
- Who: the host. Check: a consult task leaves an effort row with the
  `ref`; it never appears as a review point.

Not proposed: weekly one to ones (S4) and the annual 360 review (S2),
for the reasons under items 6 and 16 above.

## What is not done

- The 4A's relationship guidance, the IPA account-management report
  itself and trade-body creative-review material were not read; the
  trade-body support is thin and the rest is vendor and practitioner
  writing. A later round should read the IPA and 4A's members'
  material.
- No agency-wide figure for time lost to meetings was found.
- Code was not read for MT1 or CN1; the check above is against the
  brief's text.
