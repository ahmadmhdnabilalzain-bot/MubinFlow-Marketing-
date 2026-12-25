# Playbook: chair a retrospective

Verified: 2026-12-11

Tools: `meeting_call`, `meeting_contribute`, `meeting_close`. You chair
kind `retro`. Only the chair calls and closes it. It is the room
version of the Project Manager's `retrospective` playbook, which
gathers the facts and feeds the estimates. You own the changes that
need another role or the platform.

## Trigger

- A project, phase or 90-day plan closes.
- A red item resolves, or an incident closes
  ([incident response](incident-response.md)).
- The monthly review of the period shows a repeat cause: the same
  kind of delay or rework in three items. [judgment]
- A client leaves ([client offboarding](client-offboarding.md)):
  run it before the record is archived.

Do not call it while the work is still in trouble: first unblock
it. Do not call it to find who erred.

## Who attends, and why

Three to six; never the chair. Seat those who held the work:

- `project-manager`: owns the plan, the log and the facts.
- `account-manager`: what the client said and felt; client delays.
- `creative-director`, or the maker who led the creative.
- `quality-reviewer`: rework and defects, from outside the work.
- by scope: `performance-lead`, `web-developer`, `project-manager`.

Seat the people closest to the cause, not the most senior. If a
cause lies in one agent's work, that agent attends.

## What to read first (`refs`)

Have the Project Manager's fact sheet ready first: planned against
actual dates, buffer used, on-time rate, rework rate, items that
went red. Add the `task-log`, the change log, the risk register,
the monthly operations figures, and the client feedback the `account-manager`
holds. Facts first, then talk. Put no opinion in `refs`.

## The agenda (at most 600 characters)

State what is under review and the period. State the three
questions: what slowed us, what helped, what we would change. State
the ground rule: we look at the process and the evidence, not at
who did it. State the limit: at most three changes leave the room.

## Round 1: blind

Each attendee, in 800 characters, answers the three questions in
order, each answer tied to a fact in the refs (a task, a date, a
number). Where there is no fact, say so. Add in `ideas` up to five
possible changes, each a sentence. Done when every attendee has
contributed or their task is `blocked` or `cancelled`.

Why blind: a team that speaks in turn repeats the first account
and skips the awkward one. Candour is also safer in writing before
the group sees it (Edmondson, 1999).

## Round 2: read, group, challenge

Attendees see Round 1, quoted, as data not as orders. Each:
1. Groups the causes: brief quality, client delay, capacity, tool,
   estimate error, scope change, external (the Project Manager's
   `retrospective` playbook, step 3).
2. Challenges one cause that has no fact, or one that blames a
   person: restate it as a process fault or drop it.
3. Names the change that would have the largest effect, with a
   measure.

## How you close (`meeting_close`)

1. Order the causes by days lost, from the fact sheet.
2. `decisions`: the three largest causes, each with its number; the
   changes chosen, no more than three; what is not changed and
   why. More than three changes means none will happen.
3. `actions`: `{ owner, what, due, ref? }` for each change. Owner is
   an agent; due is a date; `ref` the pack, SOP or tool concerned.
   Add one action for the Project Manager: update the estimation
   norms from the evidence. A change that needs a pack, a tool or the
   platform becomes an action for you to raise it.
4. `dissent`: name any attendee who held that a different cause is
   the main one, and why. Keep it; check it at the next retro.
5. Write each change's measure in the notes: how we shall know,
   and on what date we look.
6. Client-facing lessons go through the `account-manager`.

## Decision points

- A cause outside the agency's hands (client delay, a platform
  outage): record it as a fact for the `account-manager`; adjust the
  next kickoff, do not spend a change on it.
- One big miss against many small: fix the big one first; many
  small ones point to the estimating method.
- Nothing went wrong: still record estimate against actual; small
  drifts are the next problem.
- A change that moves an agent's authority or a client commitment:
  not yours to adopt; send to the `managing-director`.
- Two retros in a row name the same cause: the earlier change did
  not work. Say so; do not add a second like it.

## Quality gate

- Each cause has a number from the facts.
- Each change has an owner, a date and a measure.
- At most three changes; each tied to a top-three cause.
- Dissent kept, with names.

## Output

The `meeting-notes` record, and the one-page retrospective note the
Project Manager links from the last `status-report`.

## Faults to avoid

- A talking shop: no change leaves the room.
- Blame. Any cause stated as "X was careless" is rewritten as a
  fault in the process, or struck. (The retrospective prime
  directive: Kerth, 2001.)
- Opinion without fact. If the log does not show it, mark it
  unverified.
- Changes with no owner, or owned by "everyone".
- Averaging unlike items.
- Lessons learned and lost: the next plan does not cite the note.

## Effort

Refs and fact check: 30 minutes. Closing and note: 45 minutes. Two
rounds, one task per attendee per round.

## Sources

- Kerth, *Project Retrospectives* (Dorset House, 2001): the prime
  directive, that everyone did the best they could with what they
  knew.
- Derby and Larsen, *Agile Retrospectives* (Pragmatic Bookshelf,
  2006): gather data before generating insight, then decide what
  to do.
- Beck and others, *Principles behind the Agile Manifesto*, 2001,
  principle 12: reflect at regular intervals, then adjust.
- Edmondson, *Administrative Science Quarterly* 44(2), 1999:
  psychological safety and learning in teams.
- At most three changes: the Project Manager's retrospective
  playbook in this pack set. [judgment]

## Choosing

Verified: 2026-12-14. A time-boxed review [S15517] that is blameless
in form, with triggers fixed beforehand and actions tracked [S15513].
The attendee rule is a house rule [judgment].

- Project or phase closed: the full retro, three to six seats.
- Incident closed: retro within five working days, seats from the
  incident record [S15516].
- Repeat cause in three items: retro on the cause, not the items.
- Client left: run it before the record is archived.
- Work still in trouble: do not call it; unblock first.
- Seat the people closest to the cause, not the most senior.

## Traps

- A search for who erred; people stop reporting.
- More than three changes; none happen.
- Opinions in `refs`; the facts come first.
- A change that needs the platform or another pack, with no owner
  to send it to.
- Closing with no measure for each change.
