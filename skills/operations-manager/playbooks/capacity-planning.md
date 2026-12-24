# Run capacity planning

**Trigger:** a client is proposed or expands; a maker or provider is down or
capped; a campaign peak (Ramadan, Eid, December gifting, summer peak); the
load report shows a seat or maker queue above 80 per cent.

**Inputs:** `project-plan` per client, `task-log`, `request-routing`, run logs,
the run caps and rate limits of each seat and maker, the rate card, UAE
calendar.

Price is the owner's fixed price (4ml). Runs are a delivery plan and a burn
measure only; they never set or discount a price.

**Output:** a capacity table for the next four to eight weeks in the
`ops-review`, and an allocation note to the project manager.

## Steps

1. List the runs each seat and maker queue can take a week: its cap
   or rate limit less runs already held. Public holidays move client
   review dates (see uae.md). Done when every queue has a number.
2. List demand: planned runs per task from the `project-plan`,
   scaled by the historic overrun ratio (actual divided by estimate,
   from the effort record; use 1.25 if no history [judgment]). Done when every
   task has runs and the ratio is stated.

   The effort record is the host's, one row for each finished task:
   `client`, `task`, `agent`, `artifact`, `kind` (work, review,
   sign-off, meeting, consult, escalation), `jobRef`, `runs`, `cost`,
   `startedAt` and `endedAt`. Read it with `artifact_read` on
   `ops-review`, part `effort`, for a `period`. It books runs and model
   cost, not time typed by anyone: say so where a figure stands for
   effort, and never type a row yourself.
   Two more views are the host's. Part `capacity` gives runs and model
   cost by agent for this period and the last, the open tasks by agent
   and a flag where open tasks pass twice the average finished in a
   period; part `hot-list` gives the open tasks in working order. A
   flag is a reason to look, not a verdict.
3. Compute load per queue: demand divided by runs available. Done
   when each queue has a weekly percentage. Target 80 per cent or
   less; 70 per cent where urgent requests are common [judgment]
   (see [load and queues](../frameworks/utilisation-queues.md)).
3a. **The estimating-bias check.** Run it before step 4, whenever the
   question is "can we take this client", a load plan or "is the team
   over". Done when each of the five items below is written.
   1. Overrun ratio per task type from finished work: actual runs
      over estimated runs. Take the mean and the 85th percentile.
      Done when both ratios and their n are written.
   2. Corrected demand = planned runs x each ratio. Show load three
      ways: as estimated, on the mean ratio, at the 85th percentile,
      with the gap in runs to the 80 per cent line at each. Apply by reading
      `skills/operations-manager/scripts/capacity-check.mjs
      --available N --planned N --pairs est:act,est:act`.
   3. Fix the bias, not only the dates: name the task types that
      overrun, re-estimate them from the log, and put a monthly
      check of estimate against actual in the change log. Done when
      one named type has a new standard estimate and a read date.
   4. Say the queue effect in one sentence: waiting grows steeply as
      load nears 100 per cent (for a settling queue the wait factor
      is rho / (1 - rho)); at or above 100 per cent the backlog
      grows without limit. So the plan target stays at 80 per cent.
   5. Worked example:
      [Najma Design](../examples/capacity-bias-abu-dhabi.md).
4. Mark every cell above 80 per cent. For each: move work, shift a
   date, widen the queue, or accept with the reason and
   who decides. Done when no red cell is silent.
5. Check skills fit: Arabic copy, video, development, medical
   review. Done when each task has a named seat or maker who can do it.
6. Check the constraint stage first (see
   [theory of constraints](../frameworks/theory-of-constraints.md));
   it gets the lowest load.
7. Test the plan against one shock: one maker down for a week, or
   one urgent request. Done when the plan survives with a stated
   slip.
8. Publish the table and the decisions. Done when the project manager
   confirms receipt.

## New client test (before the proposal is signed)

Ask the Managing Director for the scope; compute added runs by seat and
maker for months 1 to 3 (onboarding is heavier). If any queue would pass
80 per cent, the proposal must widen it or name a later, honest start
date. Do not accept the account and hope.

## Decision points

- Run capacity is elastic but its output waits for the client's release
  (release level, LEDGER 4a) and a check by automated readers: count
  the release window as demand.
- A queue's load looks low but the wait is long: investigate batching.
- A maker is capped or down: its runs move to an agreed second maker, or
  the date moves.
- Demand above capacity: see the next section. Over 100 per cent the
  queue does not settle.

## Demand above capacity

Trigger: corrected load (step 3, with the measured overrun ratio) is
over 100 per cent in any week or over the period. Words a client uses:
"everything is booked", "we are at full load". Do not use the
stable-queue estimate `rho / (1 - rho)` here: it is for a queue that
settles, and above 100 per cent none does. Every period the backlog
grows and the wait has no upper limit.

1. Backlog growth per week = weekly demand minus weekly capacity (in
   runs). Done when the figure is in runs and in items.
2. Date the last item now queued is touched = backlog divided by
   weekly capacity, counted from today in days. An item that arrives
   later waits longer: the date slips each week by growth divided by
   capacity. Done when the date is on the calendar (Eid and public
   holidays move client review).
3. Say the new date to the account manager the same day. The account
   manager tells the client; operations never does. Do not wait for
   the next review.
4. Then choose one option and cost it in days and AED: cut scope,
   move work, or widen the queue. Added work for a client is priced at
   the owner's fixed price (4ml); no discount. New paid spend is the
   owner's.
5. Re-run the table after the change. Done when corrected load is at or
   under 80 per cent, or the residual red has a named decider.

Worked case (invented numbers). A maker's queue takes 100 runs a week.
Estimates for the next four weeks sum to 96 runs a week; the last six
like jobs ran 312 runs against 240 estimated, a ratio of 1.30.
Corrected demand is `96 x 1.30 = 124.8`, about 125 runs: 125 per cent
of capacity. The estimate alone (96 per cent) hid it.

- Growth: `125 - 100 = 25` runs a week, about 4 more items of 6 runs
  each week.
- Backlog today 150 runs. The last item queued is touched in `150 /
  100 = 1.5` weeks; one arriving in week 4 sits behind 250 runs and
  waits 2.5 weeks. In week 8 the wait is 3.5 weeks.
- Same day: the account manager gets "the last queued item now starts
  about a week and a half out, and each week of delay moves it back
  about a day and a quarter".
- Option costed: move 25 runs a week of drafting to a second agreed
  maker, at its use cost only [judgment]; review adds about 4 runs a
  week (15 per cent). What no queue can take stays queued with its
  honest date. Cutting scope costs nothing in AED but needs the
  client's written agreement.

## Smoothing, worked weekly (never a period average)

A four-week average hides the weeks that break. Build the table by
queue by week, then test the plan against the 80 per cent line.

1. **Available runs** = the weekly cap, less runs held for redos, less
   any stated provider limit for that week. Example: weeks of 34, 34,
   25.5 and 15.3 runs (a lower limit in weeks 3 and 4) give 108.8.
2. **Demand** = estimate x measured ratio. Ratio = runs used over runs
   estimated on the last six like jobs (533 / 410 = 1.30). Weekly
   estimates 14, 22, 24, 18 become 18.2, 28.6, 31.2, 23.4 = 101.4.
3. **Load** = demand / available, by week: 53.5, 84.1, 122.4, 152.9
   per cent; the period is 101.4 / 108.8 = 93.2. The red cells are
   weeks 3 and 4, where the limit falls and the work does not.
4. **Show three views** so the cause is plain: estimate only 71.7 per
   cent (78 / 108.8); default ratio 1.25, 89.6; measured 1.30, 93.2.
   Sign on the measured view only.
5. **The line in runs.** 80 per cent of 108.8 is 87.0 runs. Gap =
   101.4 - 87.0 = 14.4 runs. Moving work earlier helps only where a
   week has headroom: week 1 holds 27.2 runs at 80 per cent, so 9.0
   runs can be pulled forward from weeks 3 and 4 (copy that does not
   wait for a brief), and the gap stays 14.4 because moving does not
   create runs.
6. **Close the gap.** Move about 15 runs to a second agreed seat or
   maker, at use cost only [judgment]. Add the review runs for that
   work: 15 per cent, about 2.3 back on this queue. Then 101.4 - 15 +
   2.3 = 88.7 runs against 87.0: still 1.6 runs, 81.5 per cent. Say the
   residual red, name who decides (the owner for new paid spend) and
   what is accepted.
7. **Second queue, same test.** A design queue with 76 estimated runs x
   1.2 = 91.2 against 119 available is 76.6 per cent: passes.
8. **Say the honest date.** What no queue can take is queued; the
   account manager gets its real date for the client.
9. A run cap is never raised past the owner's budget to save a date.

## When the client's releaser or approver is away

The review window is demand, and the releaser's absence is a closed
door.

- Count each review window on the client's side: if the plan needs more
  review than the windows offer, the date moves, not the window.
- If the approver is out in week N and has named no deputy, no
  deliverable that needs a release may be dated in week N. The condition
  to proceed is a named deputy approver, in writing, before the plan is
  signed. Without it, move the dated review to the week before or the
  week after, and show the new dates as forecasts.
- Review windows fall in the client's own working days and hours (a
  government-linked reviewer follows the government week); see
  [service levels](client-service-levels.md).
- A condition names its owner and date. The account manager gives the
  client the answer; operations does not.

## Quality gate

Runs reconcile to the run log; every red cell has an owner and a
decision; the ratio of overrun is shown.

## Failure modes

- Planning at 100 per cent: no room for variability, so every delay
  cascades.
- Estimates never compared to actuals: build the ratio from time
  entries.
- Counting the part-time or shared person in two plans.

**Effort:** one to two hours per cycle.

## Choosing

When demand exceeds capacity, pick the lever by what bends
[judgment].

- **A peak of a few weeks, work splits**: Level across weeks, start earlier.
  Why not the others: Hiring for a peak leaves idle cost.
- **A task one agent holds**: Re-sequence or move the date. Why not the
  others: Adding people to it adds hand-offs.
- **Steady demand over capacity**: Add capacity, by a person's decision. Why
  not the others: Squeezing raises rework and late items.
- **A new client with no room**: Decline the start date, name the next. Why
  not the others: Taking it breaks the clients you hold.

- Levelling fits work with float. It does not fit a fixed date such as
  Eid or a launch: there the date wins and scope bends.
- Watch work item age against the service level expectation (a stated
  time and a probability, for instance 85 per cent in eight days)
  rather than the average [S13640].
- Near alternative: working agents past 90 per cent. Why not: queues
  grow sharply near full load; one late approval then delays all.
- Trap: planning by a period average. Smooth by the week.
