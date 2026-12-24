# Lessons register, decision log and issue log

Verified: 2026-12-13

Read when a retrospective ends and its findings must outlive the
project, when a decision is made that someone will question later, or
when issues pile up with no owner. The retrospective produces the raw
notes ([retrospective](../../playbooks/retrospective.md)); this file
turns them into records that other projects can find.

## What a public example does

A space agency keeps a searchable system of official, reviewed lessons from its
programmes and projects [S6506]. An inspector general's review of it
describes the path: lessons are submitted by individuals and projects,
reviewed by lessons-learned committees at headquarters and centre
level, and a curator uploads the approved ones [S6506]. Two ideas carry
over: a lesson is reviewed before it is trusted, and one person owns
the library [judgment].

A public-sector project standard (method source only) asks that experience and
lessons are captured, shared and used to improve later performance [S6503]
[unverified]. A lesson that no later project reads has not been used.

## The lessons register

One row per lesson, stored as one searchable file or sheet for the
whole agency.

Fields: id; date; project type and client sector (no client names in
a public repository); what happened, in facts; cause; effect in days or
dirhams; what to do next time; the pack file the change goes to;
owner; status (proposed, reviewed, applied, retired).

Rules:

1. A lesson states a cause, not a feeling. "The client was slow" is
   not a lesson; "approvals went to a person who was away, with no
   delegate named in the charter" is.
2. Put a figure on it: days lost, cost, rework count. A lesson with
   no figure cannot be ranked.
3. Review within a week: a second agent (the quality reviewer or
   operations manager) checks the cause and the fix. Only reviewed
   lessons change a playbook.
4. Apply it: the owner edits the playbook, checklist or template the
   lesson belongs to, and writes the file in the "applied" field.
5. Retire a lesson when its fix is in the playbook; keep the row.
6. Read the register at kickoff: filter by project type, read the
   top five by cost, and add each to the risk register as a risk
   with an owner ([risk register](../../frameworks/risk-register.md)).

Starting point: no more than five lessons per project, ranked by cost;
a longer list is not read.

Depart from it when the project was under two weeks: one line in the
closure note is enough.

Trap: blame. Write the system cause, not the person. Psychological
safety is a precondition of honest lessons
([reporting culture](../../frameworks/reporting-culture.md)).

## The decision log

One row per decision that changes scope, money, date, supplier or
approach.

Fields: id; date; decision in one sentence; options considered; why
this one; who decided (one name); who was told; consequences and the
review date.

Rules:

- Log it the same day, from the written approval, not from memory.
- A decision that overrides an earlier one cites it by id.
- Review date: reopen only on new facts.
- Ageing: a decision "pending" for more than three working days is
  escalated to the decider
  ([status and alerts](../../frameworks/status-and-alerts.md)).

Trap: logging the conclusion without the options. In a dispute the
options show the choice was reasoned.

## The issue log

One row per problem that has already happened (a risk that arrived).

Fields: id; date raised; description; effect; owner; due; status
(open, in progress, blocked, resolved); linked risk id; linked
decision id.

Ageing rule [judgment]: an issue open more than five working days
with no movement goes to the weekly written review; more than ten to the
decider; one blocking the critical path goes to the decider the day it
is raised.

Trap: using the issue log as the task list. Issues that need work
become tasks with their own dates; the log keeps the link.

## Choosing

- Many projects, one agency: one register for all; filter by type.
- One large project: a section in the closure note plus the register.
- Client disputes likely: decision log with options, signed copies.
- Fast stream of small problems: flow board, issue log weekly.

Why not the others: a register per project is never read by the next
project; a decision log with no options is weak in a dispute; an
issue log used as tasks hides ownership.

Guidance for planning, not legal advice; records kept for a dispute are
reviewed by the client's or agency's adviser.
