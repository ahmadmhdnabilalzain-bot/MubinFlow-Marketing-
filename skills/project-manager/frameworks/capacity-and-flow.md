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
sprint backlog [S14]. Choose:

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
