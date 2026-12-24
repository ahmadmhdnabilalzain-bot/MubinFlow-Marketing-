# Set objectives for the seats you lead and coach them

Verified: 2026-12-10

**Trigger:** a quarter starts; a direct report's numbers slip; an agent seat is
added, changed or retired; a review is due; the Managing Director
asks "who covers this?".

**Scope.** The Operations Manager leads the project manager and the web
developer, both agents (see the router in `SKILL.md`). We have no staff and hire
nobody: there is no warning, pay, leave or
dismissal here. The agent coaches, measures, writes expectations and
plans cover.

**Inputs:** `ops-review` metrics for each report's work, `task-log`,
`status-report`, QA and review outcomes, capacity table, SOP set, the
last objectives, notes of the last one-to-one.

**Output:** objectives, a one-to-one record, a coaching note, an
improvement plan when needed, a skills and cover map, a review note.

## What a senior does, in order

1. Looks at the system before the seat: load above 80 per cent,
   unclear priorities, a missing SOP, a broken tool, a constraint
   upstream. Most "performance" faults are system faults (see
   [theory of constraints](../frameworks/theory-of-constraints.md)).
2. Sets objectives people can read in one minute and measure from the
   log.
3. Gives feedback early, specific and in writing when it matters.
4. Writes expectations down before any formal step.
5. Plans cover so the team runs without the manager.

## Set objectives

Use objectives and key results [S84]: an objective says where to go; 2
to 4 key results are measured numbers that show it. Agree them with the
report; do not hand them down. Score each 0 to 1.0 at quarter end; a
score of 0.6 to 0.7 on a stretch objective is healthy, and 1.0 every
quarter means the objective was too easy [S84]. Mark commitments
(must reach 1.0, such as a safeguard or a launch date) apart from
stretch goals.

Draw key results from numbers the log already holds (starting
targets are [judgment]; set them from the report's own baseline):

- Project manager: plans signed off first time (target above 80 per
  cent); share of critical-path float at or above 15 per cent; estimate
  accuracy (hours planned against logged, ratio within 0.9 to 1.15);
  email reminders sent every 24 hours; client dates met.
- Web developer: first-pass yield on `landing-page-build` and `qa-report`
  against the gates; page speed within budget; rollback tested before
  each release; defects found after release (target zero for tracking
  and consent). The web gates stay untested in the product until the
  website service is live (see [sign-off gates](sign-off-gates.md)).
- Both: no work started above the 80 per cent line without an
  exception named; SOPs owned and reviewed by their date.

Keep three or fewer objectives a quarter; more is a list, not a focus.

## Cadence

- **Weekly one-to-one**, 30 minutes: what is blocked, what is next, one
  thing to learn, one thing the manager must change. The report sets
  the agenda. Notes go in one shared file the report can read.
- **Monthly performance conversation** from the `ops-review` numbers for
  their own work: lead time, yield, estimate accuracy, rework causes.
  Numbers first, then the cause, then the next step.
- **Quarterly**: score objectives, set the next set, check skills and
  cover (below).
- For an AI-agent report the weekly step is a sample of five runs read in
  full plus the cost and drift view (see
  [AI-agent operations](../frameworks/ai-agent-operations.md)); the
  coaching is a change to its instructions, scenarios or limits, made
  one at a time and tested.

## Coach: how, not what

1. Pick one behaviour, not a trait. Say it as situation, behaviour,
   impact: "In Tuesday's plan the launch task had no float (situation),
   the plan carried 0.0 on the critical path (behaviour), so one
   late approval moved the date (impact)" [judgment]. Then ask what the
   report saw, and what they would do next time.
2. Agree one thing to try, with a date to look again.
3. Sample the work: three items a week from the log, read in full.
   Praise what meets the standard and say why, as precisely as the fault.
4. Teach the method, not the answer: give the formula, show the log, let
   them compute (for example the overrun ratio in
   [capacity planning](capacity-planning.md)).
5. Watch for the reverse: the report who is right and the manager wrong.
   Change the SOP, record it.

## When a seat's work slips

1. **Name the gap** with numbers over at least four weeks: "yield 55 per
   cent against 80; four of nine plans slipped".
2. **Check the system**: load, priorities, SOP, tools, access, unclear
   approver. Fix what is yours to fix and log it. Done when each cause is
   closed or listed as not the seat's.
3. **Change one thing** in the seat's instructions, scenarios or limits
   and test it on a fixed set. A skill no agreed maker or model has is
   not a coaching matter: name the gap to the Managing Director.
4. **Written expectations**: what, by when, measured how. A 30-day check
   is the normal starting length [judgment].
5. **Outcome**: met (record it), partly met (extend once with new dates),
   not met (lower the release level and hand the file to the Managing
   Director).

## Succession and cover

1. **Skills and cover map**, a table kept in agency storage: each
   workflow, owner, named backup, last time the backup did it, and
   whether an SOP is current. Done when no workflow has a single
   person or agent and no backup untested for 90 days.
2. **Cover test each quarter**: the backup runs one real task from the
   SOP with the owner silent. Failures fix the SOP, not the person.
3. **Manager's own file**: the change log, open decisions, access
   inventory, renewal calendar, the ops-review history and who to call.
   A new manager should run a month from it.
4. **Grow a deputy**: one named person or agent who attends the monthly
   review and runs one section. Their promotion path is a decision for
   the Managing Director.

## Load

Plan below the 80 per cent knee of a run cap. Signals in the log: redos
rising with load, skipped checks. Treat them as capacity problems and
report them to the Managing Director.

## Worked example (the project manager, Q4)

Data: of 9 `project-plan` sign-offs in October and November, 6 slipped
a due date by more than 2 days; estimate ratio logged / planned 1.34;
float on critical paths 4 per cent; the project manager's load 94 per
cent.

- System first: load above 80 and no overrun ratio in the plans. Operations
  adds a work-in-progress cap of 3 (the Managing Director settles it) and shares
  the measured ratio from [capacity planning](capacity-planning.md).
- Coaching: one behaviour, "plans use the proposal hours, not the ratio".
  Feedback in the SBI form; a worked plan redone together.
- Objective for Q1: estimate ratio within 0.9 to 1.15; float at or
  above 15 per cent; 8 of 10 plans signed first time. Commitment: no
  launch on the first day of Eid. Check weekly; sample three plans.
- At day 30: ratio 1.18, float 12 per cent, 3 of 4 signed first time:
  partly met, one extension, no formal step.

## Failure modes

- Feedback saved for the review: say it the week it happens.
- Scores from impressions: use the log, then add judgement.
- A plan with no support offered: it is a paper trail, not coaching.
- Cover that exists on paper: run the cover test.
- Promising a person an outcome that is the Managing Director's.

**Effort:** thirty minutes a week per report; two hours a quarter for
objectives and the cover map.
