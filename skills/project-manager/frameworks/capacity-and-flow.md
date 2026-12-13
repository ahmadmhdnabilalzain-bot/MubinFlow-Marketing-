# Capacity and flow

## When to use it

Use when loading agents, setting work-in-progress (WIP) limits or
choosing between a sprint and a continuous flow. It decides how much
you start, not how fast people work.

## Why a fully loaded team is late

Queues grow sharply as utilisation approaches 100 per cent: at 90 per
cent a variable-arrival queue waits several times longer than at 70
per cent (queueing theory, the standard result for a single server)
[judgment as applied]. Marketing work arrives unevenly, so a fully
booked agent has no room for a rework, an urgent client request or an
approval that lands late.

Rules:

- Plan agents at 70 to 80 per cent of production hours; the rest is
  for rework, hand-offs and interruptions [judgment].
- Treat any agent planned above 90 per cent in a week as a bottleneck
  and act that day: defer, split or reassign.
- Count the signers as a resource. The Creative Director, Account
  Manager and Operations Manager review many items; their review time
  is a resource, not a free step.

## Capacity table

For each agent keep: production hours per week, planned hours,
percent loaded, queue length, oldest item age. Done when every
assigned task has hours and the sum per week is shown against the
limit. Ask the Operations Manager to confirm availability when the
plan starts ([run the cadence](../playbooks/run-cadence.md)).

## WIP limits and flow

A flow system defines the workflow, controls WIP, uses a service level
expectation and tracks four metrics: WIP, throughput, work item age and
cycle time [S4]. Starting work only when there is capacity is a
pull system [S4].

Suggested starting limits [judgment]:

- In progress per agent: 3 items.
- In review per signer: 5 items; a sixth waits in queue.
- Per client in progress: no more than 12 items.
- Blocked items count against WIP; a blocked item still occupies a
  slot, so blocking creates a signal to fix it.

When a limit is hit, do not raise it. Finish or unblock the oldest
item, then pull a new one.

## Sprints or flow

A sprint is a fixed-length event of one month or less with a planned
sprint backlog [S15]. Choose:

- **Sprints** for campaign builds with a fixed scope and date (a
  launch, a site build): the two-week rhythm gives a plan, a review
  and a stop.
- **Flow** for recurring work (weekly content, ad optimisation,
  reporting) where items arrive daily and sizes vary.
- **Mixed** (default for an agency client): run a flow board with a
  sprint-style weekly plan: Monday commitment, Friday review.

Sprint failure: commitments padded to look full, then half-finished
work carried over. Detect: more than 25 per cent of sprint items
carry over for two sprints [judgment]. Switch that stream to flow.

## Flow time with rework and blocked items

Little's law: the average number of items in a system equals the
average arrival rate times the average time an item spends in it, for
any queue discipline, and without needing a steady arrival pattern
[S34]. Divide average WIP by average throughput and you get the
average time in the system over that period [S34]. It is a check on
the numbers, not a promise to a client. Limits:

- It gives an average. Clients live in the tail. Quote lead time from
  the 85th percentile of finished cycle times, by class [S4], and say
  how many items it rests on.
- The two sides must use one period and one definition of "in the
  system". Items in flight at the start or end of the window pull the
  figures apart; use a window longer than the longest item.
- Blocked items stay in WIP and in their own time. Start the clock at
  first start and stop it at accepted done; never restart it when an
  item bounces back. Show blocked days as their own number.
- A bounced item counted as finished twice inflates throughput and makes
  the average look shorter. Count it once, at final acceptance.
- If WIP / throughput is 3 weeks and clients wait 5 to 6, look for items
  not in the count (hidden or blocked work), rework counted twice, or
  an average read as a promise.

Worked case (invented): 24 items in progress, 8 finished a week, so
the average is 3 weeks. Last 20 finished: median 2.5 weeks, 85th
percentile 5 weeks, 3 of the 20 blocked more than 7 days, 4 bounced
back once. Quote 5 weeks; the Project Manager clears the 3 blocked
items by Thursday and recomputes in four weeks.

## A part-time shared resource the tool cannot see

A person who works for us on fixed days, and for someone else on the
rest, appears free all week in the task tool. Plan on her real days:

1. Ask her for her days, hours and reviews or pieces per day, in
   writing. Done when the numbers are in the capacity table, not the
   tool's calendar. Set her working days in the tool where it allows,
   and add a note where it does not.
2. Count slots, not days: usable days before the date x items per
   day x 70 per cent [judgment]. A day the date itself falls on may
   not count.
3. Turnaround is calendar time between her days. An item returned on
   her Tuesday that needs a fix waits for her next day.
4. If the slots fall short, say so the day you see it, with options and
   owners: a second reviewer (booking lead time from the Operations
   Manager), a smaller first batch, or a later date (the client date
   is the Account Manager's).
5. Hand her one complete batch per visit; never edit a file she is
   reviewing.

Worked case (invented): a reviewer works Mondays and Wednesdays,
about 4 reviews a day. Twelve reviews are due Friday week. Usable days
this side of Friday: two in the first week, two in the second, the
second Wednesday the last. Slots: 4 days x 4 x 0.7 = about 11.
Twelve do not fit; the Project Manager tells the Operations Manager
today and asks for a second reviewer from the second Monday.

## Worked mini-example

Creative Director has 22 production hours a week. Monday load: 11
items at 2.5 hours (review plus rework) = 27.5 hours, 125 per cent.
Action: move 2 Ramadan posts to next week (-5 hours, 22.5, 102 per
cent); cut 4 low-risk posts to a 30-minute checklist review (-8 hours,
14.5, 66 per cent). Then agree with the Operations Manager whether
the checklist review stays.

## Failure modes

- Hidden work: the agent holds items outside the tracker. Detect:
  agents report busy with an empty in-progress column.
- Raising limits during a crisis. The crisis then becomes permanent.
- Averaging: the team is at 70 per cent but one agent is at 130.
  Always read capacity per agent.
