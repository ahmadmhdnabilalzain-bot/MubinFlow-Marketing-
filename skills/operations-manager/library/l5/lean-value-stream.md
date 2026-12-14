# Value-stream mapping for agency work

Verified: 2026-12-14

Read when work reaches the client late and nobody can say where the
days go: a campaign that takes 19 days from brief to live, a report
that waits for a sign-off. A value-stream map draws every step from
order to delivery with the time each step works and the time the work
waits [S9405].

## Rule

Map the stream as it runs, not as the SOP says. Count two clocks per
step: process time (hands or agent on the work) and wait time (sitting
in a queue). Lead time is the sum of both for one item, start to
finish [S9405]. In agency work the wait is usually 80 to 95 percent of
the lead time [judgment, from the first maps; check yours].

## The method (six steps)

1. Pick one stream and one item type: "monthly social calendar for a
   retainer client", never "all work".
2. Walk it backwards from the client's receipt to the order. Write
   each step on a card: who or which agent, tool, input, output.
3. Pull 10 real items from the work log and read their timestamps.
   Do not ask people how long it takes: read the log.
4. For each step write process time (median of the 10), wait time
   before it (median), and percent complete and accurate: the share
   that arrives with no rework.
5. Draw the information flow: who tells each step what to start and
   when (a ticket, a message, a calendar). Pull rules beat push.
6. Mark each wait over one working day and each rework loop. These
   are the only places to improve first.

Current-state map first, then a future-state map for one change at a
time [S9405]. A future map is a hypothesis with a date to check.

## The wastes to look for (Toyota tradition) [judgment]

Muda is the Toyota word for wasteful practice [S9406]. The categories
below are the usual list, adapted to agency work:

- Waiting: brief sits unread; approval sits in an inbox.
- Rework: a draft returned for a missing fact the intake should hold.
- Over-processing: five rounds of polish on an internal draft.
- Overproduction: ten variants where the test uses three.
- Motion: switching tools to copy the same data twice.
- Transport: file handed through email and chat.
- Inventory: finished work waiting for the client's slot.
- Unused talent: an agent or person kept on copy-paste checks.

## Reading the map

- Flow efficiency = total process time / lead time. A stream at 10
  percent is normal; below 5 percent, queues dominate: attack the
  waits, not the skill.
- Little's law ties the numbers: items in progress = arrival rate x
  lead time [S9413]. If 6 items arrive per week and lead time is 3
  weeks, 18 items are open. Cutting open items cuts lead time.
- The step with the longest wait and the one with the highest
  rework are the targets. If they are one step, that step is the
  constraint (see
  [theory of constraints](../../frameworks/theory-of-constraints.md)).

## When to depart

- A stream with fewer than 10 items a quarter: map it once on a
  whiteboard from the log and skip the percent-complete column.
- Creative steps: do not time the thinking; time the wait before and
  after it.

## Traps

- Mapping the SOP, not the log: the map shows the plan.
- Averages: one 30-day item hides in a mean. Use the median and note
  the worst item.
- Mapping every stream at once and improving none.
- A future map with six changes: change one, measure two weeks.

## Choosing

Fits: a stream with a clear start and end, repeated work, and a
complaint about time ("slow", "late"). Does not fit: a one-off
project (use a plan and risk list), a quality complaint with fast
delivery (use the [cause analysis](rca.md)), or a stream so unstable
that output swings week to week (look at it on a
[control chart](spc.md) first).

Near alternative: a kanban board with ageing. Why not: the board
shows where items sit today, not the whole path or the rework; use
both, the map once a quarter and the board daily
([flow metrics](../../frameworks/flow-metrics.md)).
Why not a time-and-motion study: it times effort, not waiting, and
waiting is where the days are.
