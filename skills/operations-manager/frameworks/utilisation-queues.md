# Utilisation and queues

Verified: 2026-12-06

Use to explain, with numbers, why a team that looks fully busy is
slow, and to justify planned spare capacity to a manager or client.
Do not use it for a stage with no variability in arrivals or work
size: a fixed-schedule batch job can run near 100 per cent.

## The reason a loaded team slows

Waiting time in a single queue grows with the ratio of utilisation to
free capacity, `rho / (1 - rho)`, times a variability factor and the
average task time [S2]. The ratio is 4 at 80 per cent utilisation, 9
at 90 per cent and 19 at 95 per cent (arithmetic from the formula).
So moving from 80 to 90 per cent more than doubles the wait, and from
90 to 95 per cent doubles it again. The approximation is most accurate
near saturation [S2].

Variability multiplies the effect [S2]. Creative work has high
variability in size and in arrival (client requests cluster after
meetings and before holidays), so use the formula as a direction,
not a forecast.

## Rules for the agency

- Plan every person, agent and stage at no more than 80 per cent of
  available hours [judgment]. For a stage with high variability or
  frequent urgent requests, 70 per cent [judgment].
- Protect the constraint (see theory-of-constraints) the most: it
  gets the lowest planned load and the first call on urgent work.
- Count utilisation honestly: planned hands-on hours divided by
  contracted hours after meetings, leave and admin. A person at 100
  per cent of "billable" time is often at 120 per cent of real time.
- Spare capacity is not idle. It absorbs variability and is the
  reason a Tuesday urgent request does not slip Friday's launch.
- A single shared resource (one designer, one releaser, the founder)
  is a queue for every client at once. Measure its queue age weekly.

## Applying it

1. Measure each stage's load: hours planned divided by hours
   available, for the next four weeks. Done when every named person
   and agent has a number.
2. Mark any stage above 80 per cent. Done when each has an action:
   move work, add capacity, cut scope, or accept and say why.
3. Compare with the queue age at that stage (flow-metrics). A stage
   above 80 per cent with a growing queue confirms the cause.
4. Present both numbers together to the client or manager: load and
   wait. Done when the decision (hire, reroute, defer) is named.

## Worked mini-example

A designer has 30 working hours a week for client work and 27 hours
planned: 90 per cent. Average task 3 hours. The ratio `rho/(1-rho)` is
9, against 4 at 80 per cent: expect queue waits roughly twice as long
as at 24 planned hours. Moving two 3-hour tasks to a freelancer takes
the load to 21 hours, 70 per cent, and the queue shrinks accordingly.

## When the standard move is wrong

- Cutting load to 80 per cent does nothing if the queue is caused by
  an approver who reviews once a week. Fix the batching, not the load.
- Agents are not people: an AI agent can run near full utilisation
  with elastic capacity. The limit is the human queue behind it.
- Do not report "capacity left" from a calendar without a measured
  queue; low load with long waits means a policy or hand-off problem.
