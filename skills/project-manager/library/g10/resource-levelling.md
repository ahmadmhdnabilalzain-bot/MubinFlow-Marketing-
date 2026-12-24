# Resource levelling, portfolio choice and schedule diagrams

Verified: 2026-12-13

Read when the same designer, editor, approver or agent is wanted by
more than one project in the same week, when two projects ask for the
same slot, or when someone asks for a Gantt chart or a network
diagram. The critical path assumes people are free; levelling tests
that assumption ([critical path](../../frameworks/critical-path-and-buffers.md),
[capacity](../../frameworks/capacity-and-flow.md)).

## Why levelling comes first

A public-sector schedule guide (method source only) says resources
must be allocated properly before activities become critical, and that
a risk run may show the path most likely to delay the finish is not
the longest path of the static plan [S6505]. A plan that ignores
shared people is optimistic in the same way each time [judgment].

## The method

1. Fix capacity per person per week: working days in the week, minus
   holidays and leave, times a focus factor. Start at 0.8 for a
   client's or supplier's person; 1.0 for an agent that only takes
   queued tasks [judgment].
2. Put every task on the week or day it would start if unlimited,
   with its effort in days.
3. Add up demand per person per week. Mark every week above capacity.
4. Move work in this order, stopping when no week is over:
   a. delay a task that has float, by no more than its float;
   b. split a task that can be split into two parts with a gap;
   c. swap the agent or reorder its queue;
   d. add capacity (a second agent run; new paid help needs the owner);
   e. move the date, and tell the client why (last resort).
5. Recompute the critical path. Levelling can create a new one.
6. Write the result back as dates on the plan, with the line
   "levelled on <date>, capacity <figure>".

Departing from it: skip step 4a when the person's float is already
spent on a buffer; use d, not a.

Trap: levelling by moving the task with the most float without asking
what each one waits for. A task with float that feeds a client
approval slot is not free.

## Worked example (invented clients)

One designer, capacity 4 productive days a week (5 days times 0.8).

| Task | Effort | Window | Float |
|-|-|-|-|
| Sahaab brochure | 3 days | week 1 | 0 |
| Tamar logo round 2 | 2 days | weeks 1 to 2 | 5 days |
| Rimal gift-box art | 3 days | weeks 1 to 2 | 7 days |

Unlimited demand in week 1: 3 + 2 + 3 = 8 days against 4. Level:
Sahaab stays (float 0). Tamar takes 1 day in week 1 and 1 in week 2.
Rimal moves wholly to week 2. Week 1: 3 + 1 = 4. Week 2: 1 + 3 = 4. No
week is over. In working days from day 1 (week 2 starts on day 6):
Tamar now ends on day 6, not day 2 (4 of 5 float days used); Rimal
runs days 7 to 9, not days 1 to 3 (6 of 7 used). Rimal has 1 day left
and is the first task to watch.

## Many projects: which first

When the shared person cannot serve all, rank projects with a score:

score = (value x urgency) / effort, each of value and urgency from 1
to 5, effort in days [judgment].

Use it to propose, never to decide: the managing director decides
between clients. State the score and the one fact that would change it.
Trap: counting urgency that the client invented. Urgency is a
date that costs money to miss (a stock date, a permit expiry).

## Diagrams and tools

- Gantt bar chart: shows dates and overlaps; best for the client and
  for week-by-week talk. Weakness: logic is hidden.
- Network diagram (boxes and arrows): shows what waits for what; best
  for the critical path. Weakness: dates are hard to read.
- Convention [judgment]: milestones as diamonds, buffer as its own
  bar, critical tasks in one colour, the holiday bands shaded, every
  bar labelled with its owner.
- OpenProject (community edition, open source named on its site) draws a
  Gantt chart from work packages; dates can be changed by dragging
  and dependencies added in the chart [S6507]. Its team planner, which
  shows people against weeks, is an Enterprise add-on [S6507]: it
  needs the owner. Not run here (it needs a server); the licence of
  the community edition was not read: check before installing.
- Spreadsheet fallback: one row per task, columns for owner, start,
  effort, end; a weekly sum per person with a conditional colour
  when the sum is above capacity.

## Choosing

- One scarce person, a few projects: the weekly table above.
- Many agents, short tasks: queue limits instead
  ([task state machine](../../frameworks/task-state-machine.md)).
- Client review of dates: Gantt.
- Arguing about sequence: network diagram.
- Choosing which client first: score, then the managing director.

Why not the others: a Gantt chart alone hides the logic that levelling
changes; a score replaces judgment only where the facts are equal; a
queue limit does not help a person who is double-booked on one day.

Guidance for planning, not legal advice; leave and contract hours are
confirmed with the client's adviser.
