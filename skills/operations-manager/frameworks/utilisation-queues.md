# Load and queues

Verified: 2026-12-06

Use to explain, with numbers, why a seat or a maker's queue that looks
fully busy is slow, and to justify planned spare run capacity. Load is
the runs wanted over the runs the cap allows. Do not use it for a stage
with no variability in arrivals or work size.

## The reason a loaded queue slows

Waiting time in a single queue grows with the ratio of load to free capacity,
`rho / (1 - rho)`, times a variability factor and the
average task time [S2]. The ratio is 4 at 80 per cent utilisation, 9
at 90 per cent and 19 at 95 per cent (arithmetic from the formula).
So moving from 80 to 90 per cent more than doubles the wait, and from
90 to 95 per cent doubles it again. The approximation is most accurate
near saturation [S2].

Above 100 per cent the queue is not stable: the backlog grows every
period and the wait has no limit, so `rho / (1 - rho)` must not be
quoted there (it turns negative or infinite). Use the backlog method in
[capacity planning](../playbooks/capacity-planning.md), "Demand above
capacity".

Variability multiplies the effect [S2]. Creative work has high
variability in size and in arrival (client requests cluster after
meetings and before holidays), so use the formula as a direction,
not a forecast.

## Rules for the agency

- Plan every seat, maker queue and stage at no more than 80 per cent of
  its cap [judgment]. For a stage with high variability or frequent
  urgent requests, 70 per cent [judgment].
- Protect the constraint (see theory-of-constraints) the most: it
  gets the lowest planned load and the first call on urgent work.
- Count load honestly: planned runs plus expected redos, over the cap
  left after what other orders already hold.
- Spare capacity is not idle. It absorbs variability and is the
  reason a Tuesday urgent request does not slip Friday's launch.
- A single shared resource (one maker's queue, one releaser, the owner)
  is a queue for every client at once. Measure its queue age weekly.

## Which cap is the percentage of?

A percentage is a ratio, and the ratio has two counts. When the bottom
count is a shared cap (package runs plus project runs, one seat on two
accounts), two bases are usually possible. State the base beside the
figure. Rule: when two bases are possible, print both, say which one you
use and why, and never recompute silently. Reason: a reader who sees 92
per cent and later sees 106 per cent for the same queue will trust
neither.

Bases to name: the whole cap; the cap left after runs already held; one
account's allowance only. Use the cap left for load (it is what can be
run), and say so.

Worked case (invented numbers). A maker's queue has a cap of 30 runs a
week, shared between account A (an allowance of 12) and account B
(projects). Planned runs: 27.6, of which 10 on A and 17.6 on B. Runs
already held for redos: 4.

- Base 1, whole cap: `27.6 / 30 = 92%`.
- Base 2, cap left: `27.6 / 26 = 106%`.
- Base 3, account A alone: `10 / 12 = 83%` (a share of its own
  allowance; it says nothing about the queue).

The answer prints 92 and 106 per cent, says it uses 106 per cent
because only 26 runs are left, and so reads the queue as over full
load, not at the edge of 80 to 90. Next step: capacity planning,
"Demand above capacity".

## Applying it

1. Measure each stage's load: runs planned divided by runs the cap
   allows, for the next four weeks. Done when every seat and maker
   queue has a number.
2. Mark any stage above 80 per cent. Done when each has an action:
   move work, widen the queue, cut scope, or accept and say why.
3. Compare with the queue age at that stage (flow-metrics). A stage
   above 80 per cent with a growing queue confirms the cause.
4. Present both numbers together: load and wait. Done when the decision
   (add runs, reroute, defer) is named.

## Worked mini-example

A film maker's queue allows 30 runs a week and 27 are planned: 90 per
cent. The ratio `rho/(1-rho)` is 9, against 4 at 80 per cent: expect
queue waits roughly twice as long as at 24 planned runs. Moving 6 runs
to a second agreed maker takes the load to 21, 70 per cent, and the
queue shrinks accordingly.

## When the standard move is wrong

- Cutting load to 80 per cent does nothing if the queue is caused by
  an approver who reviews once a week. Fix the batching, not the load.
- Text runs have elastic capacity and can run near full load; a maker
  with a rate limit cannot, and the client's review is a queue too.
- Do not report "capacity left" without a measured queue; low load with
  long waits means a policy or hand-off problem.

## Choosing

Pick the loading target by the kind of work [judgment].

- Plan 70 to 80 per cent of the cap for work that arrives unevenly, such
  as client requests and reviews. It does not fit a fixed batch with
  steady arrivals, which can run higher.
- Keep reviewing seats lower still: review time is the bottleneck.
- Near alternative: aim at 100 per cent to show full use. Why not:
  waiting time rises steeply as load nears 100 per cent; full use
  means late work.
- Trap: measuring load against the whole cap when part of it is already
  held; the method above fixes the denominator first.
