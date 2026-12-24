# Scope control and scope changes (the operations side)

Verified: 2026-12-10; rules updated 2026-12-20 (LEDGER 4qq to 4qy).

**Trigger:** logged hours pass hours sold; a request arrives outside the
signed scope; feedback passes the free rounds; a client asks for a date
earlier
than planned; margin on a client falls under the test line (a measure,
not a price).

**The rules.** You never quote or set a price (4qq); only the two content
packages are told. No change order and no price set by hand (4qy): new
pages and languages are accepted within the order; any other work outside
it is a new order the client places and pays first, in full, with no
deposit (4qs), confirmed by the provider and never marked paid by anyone
(4qx). Free rounds: one on each social piece, two on a website or logo;
after them no round is taken (4qr, 5ba). A fact correction is not a
round. No person from our side waits or confirms (4qp): the flow and the
agents do. Hours are a delivery plan and a burn measure only; they never
set or discount a price.

**Who owns what.** The account manager owns the client conversation and
the `request-routing` artifact, a scope and dates record with no price
(method: the account-manager pack's scope-change playbook; the Managing
Director agent signs). Operations owns the evidence: hours, approvals,
load and the cost of the change to us. This playbook is that evidence
and the rule that out-of-scope work does not start before the client's
new order is paid.

**Inputs:** `proposal` (scope, exclusions, rounds, change control),
`resource-confirmation`, `task-log`, the effort record (one host row
for each finished task: `kind`, `jobRef`, `runs`, `cost`), approvals trail,
`project-plan`, capacity table.

**Output:** a creep finding with numbers, a cost to us in hours and
calendar, and a hold or release for the work. Never contact the client;
hand to the account manager.

## What a senior does, in order

1. Reads the scope line first, then the hours. The signed words decide
   whether something is creep; the hours show it early.
2. Detects creep from the log, not from feeling (below).
3. Measures the change in hours, calendar and load, never in a price.
4. Holds the out-of-scope work until the client's new order is paid, and
   says so to the project manager in writing the same day.
5. Reports the leak to the Managing Director with its cost to us, not as a
   complaint about the client.

## Detect from hours and approvals

Weekly, per client, from the log and the effort record (read with
`artifact_read`, `ops-review`, part `effort`):

- **Burn**: hours logged to date / hours sold to date (pro rata by
  working days). Amber at 1.10, red at 1.20 [judgment]. Hours are a
  burn measure only; they never set or discount a price (4ch).
- **Rounds**: count review-to-rework returns per deliverable from the
  approvals trail. No round past the free ones is taken, whatever the
  reason; under them with rising hours is a quality problem, not
  scope (see [quality system](quality-system.md)).
- **Request type**: tag each new task as in scope, in scope but over
  volume, or out of scope, quoting the scope line [S82]. Log every
  request the day it lands, including the ones declined [S82].
- **Unplanned channel**: a task for a channel or market not in the order
  is out of scope on sight (new pages and languages are inside it).
- **Date pressure**: an earlier date than the plan is a change if it
  needs overtime, a freelancer or a skipped gate. Overtime is a cost
  (see [uae](../uae.md)); a skipped gate is refused.

On a fixed fee the extra hours come straight out of margin and nothing
forces the decision, so fixed-fee creep is the costliest [S82]. A
change at any of the moments (kick-off, a request, a round, a date)
would have stopped it [S82].

## Measure the change (hours and calendar, no price)

1. Hours by role from the specialist and the project manager. Done
   when each role has hours, with the measured overrun ratio from
   [capacity planning](capacity-planning.md), not the optimistic
   estimate.
2. Capacity: does the added load keep every person, agent and
   releaser at or under 80 per cent in each affected week? If not,
   state the fix (later start, freelancer, agent) and its approver.
3. Calendar: new dates with Ramadan, Eid and client approval windows
   (see [uae-market](../../uae-market/SKILL.md)); never promise a date
   operations has not placed in the plan.
4. Split the logged hours line by line against the signed scope: in
   scope, in scope but over volume, out of scope. Done when each hour
   has one label and the scope line it rests on. State the cost to us
   as hours and, for the Managing Director only, as cost. The
   [Sharjah example](../examples/change-price-sharjah.md) and its
   script are parked under 4qq: never show their output to a client.

## Hold and release

- No payment, no start. There is no goodwill cap and no free extra: the
  free rounds on clear feedback are in the order; other work is a new
  order the client places, paid in full first, or refused.
- Emergency (a wrong claim live, a legal request): protect first; log
  the hours and hand the record to the account manager within two
  working days [judgment]. A fix of our own miss is never charged.
- On payment: project manager updates the plan; operations updates
  the capacity table and the resource confirmation (see
  [confirm resources](confirm-resources.md)); the change is added to the
  change log.
- A new order that the client will not place: the work stays out; the
  account manager owns the talk (see the account-manager pack).

## Report to the Managing Director

One block in the `ops-review`: hours sold, logged, ratio, scope changes
recorded, requests refused, hours worked before payment (must be zero), margin
effect. Repeat clients with creep two months in a row are
named, with a recommendation (a volume cap, a different delivery model).

## Worked example (Daleel Home Care, one month)

- Scope: 8 blog articles, changes as the order holds, 30 hours.
- By day 15 of 20: logged 21 hours against 22.5 pro rata (0.93, fine).
  By day 20: 41 hours; ratio 41 / 30 = 1.37.
- Approvals trail: 5 of 8 articles had 3 or 4 review rounds (past the
  free one); the client's
  dispatcher and the owner reviewed in turn. Rounds, not volume, caused
  the leak: 9 rounds too many at about 1.2 hours = 10.8 of the 11 hours.
- Cost to us: the 11 extra hours at AED 130 loaded = AED 1,430, plus any tool or
  model spend. The hours table is the delivery plan, not a price; no price is
  quoted (4qq). Margin on the line, measured only, fell from 48.0 to 28.9 per
  cent.
- Action: a request for a set of short videos arrived in week 4;
  operations tells the project manager to hold it. The account manager
  gets the rounds table; the videos are a new order for the client to
  place, and the free round stays (one consolidated review from one named
  approver).
  The Managing Director agent signs the record. Owner and date go in the change
  log; review
  next month's rounds.

## The memo to the Managing Director

Use when margin fell, a client is over hours, or the Managing Director
asks why. A memo that states a loss without a cause and a check cannot
be acted on: the reader learns what happened and cannot decide
anything. Fixed shape, one page, in this order:

1. **Finding:** the number and its n (client, period, hours sold, hours
   logged, margin before and after; items counted).
2. **Cause:** which change was taken without an order, and in which
   round or week. Name the approvals-trail rows, not a person.
3. **Effect:** extra hours and AED of cost to us.
4. **Prevention:** the one change to the process, with owner and date.
   One change only, so the result can be read.
5. **Check row:** the metric that shows it worked, its baseline, the
   target and the read date. Same row goes in the `ops-review` change
   log.
6. **What we are not doing:** the options set aside and why (for
   example, no discount, no work for free to keep the client).

Add steps 7 to 10 to any margin memo; a memo without them is not
complete.

7. **Put a check row in the model.** A row that recomputes the total two
   ways (by line and by client) and the margin two ways. A mismatch
   stops the memo. Done when the row shows zero difference.
8. **Dependency risk.** Name any line resting on one supplier, one
   creator network or one freelancer, the day it fails, and the
   fall-back with its cost.
9. **One trigger.** A stated, measurable condition (for example burn at amber, a
   third pass on one piece) that holds the work and opens a scope record without
   a meeting.
10. **Order limit.** When the client's own control caps a single
   order, never split one piece of work into two orders to stay
   under it. Show the real value, hand the approval to the account
   manager for the client's authorised approver, and offer the
   nearest route inside the control (a staged order with the
   approver's written yes). Done when no recommendation depends on a
   split.

Worked example: [Ajman fit-out](../examples/margin-memo-ajman.md).

Worked case (invented agency, fixed fee AED 9,000 per period, 40 hours sold, 3
clients over). Client X: 52 hours logged, burn 1.30; 5 of 6 deliverables had 4
rounds against 1 free; approvals trail from three reviewers. Memo:
finding, margin 46 per cent down to 31 per cent (n = 6 deliverables, one month);
cause, extra rounds were taken on a verbal yes (no round past the free one
is taken); effect, 12 hours, AED 1,560 cost; prevention,
from next month one consolidated round from one named approver, no second
round ever starts, owner the project manager; check row, rounds per
deliverable, baseline 4, target 1, read after four weeks; not doing, no discount
and no free round. One change, one check.

## Failure modes

- Apology after the work: the hours are sunk and the client now expects
  them free. Catch with the weekly burn.
- Counting hours without rounds: the cause is lost. Always split.
- Extra work taken without a new paid order: the margin on it is zero. Hold it.
  No discount.
- Starting work "to keep the client happy" on a verbal yes: a verbal yes is not
  a paid order (see the account-manager pack on approvals).

**Effort:** one hour a week across all clients; two hours per change.

## Choosing

Pick the handling by what the extra work is [judgment].

- **Inside the package's counts**: Do it, record it. Why not the others:
  Refusing a counted item insults the client.
- **Over the count, small, first time**: A new order from the client, paid in
  full first, or a swap. Why not the others: Free work sets the price at
  nothing.
- **A new direction on approved work**: A new order and a re-baseline. Why not
  the others: Rework inside the old price spends the buffer.
- **Repeating over-count**: A volume cap in the next order. Why not the others:
  Order after order tires the client.

- Hold and release fits work waiting on payment. It does not fit an urgent
  safety or legal correction: do that first.
- Never grant a discount to settle it; more scope is a new order the
  client places and pays first (4qy).
- Trap: finding out at month end. Detect from hours and approvals
  weekly, not from the invoice.
