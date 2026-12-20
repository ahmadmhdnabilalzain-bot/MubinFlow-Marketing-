# Scope control and change orders (the operations side)

Verified: 2026-12-10

**Trigger:** logged hours pass hours sold; a request arrives outside the
signed scope; revision rounds pass the count; a client asks for a date
earlier than planned; margin on a client falls under the test line
(a measure, not a price).

Price is the owner's fixed price (4ml). Hours are a delivery plan and a burn
measure only; they never set or discount a price.

**Who owns what.** The account manager owns the client conversation and
the `change-order` artifact (method: the account-manager pack's
scope-change playbook and negotiation-scope framework; the Managing
Director signs). Operations owns the evidence: hours, approvals, load
and the cost of the change. This playbook is that evidence and the
rule that work does not start before the signature.

**Inputs:** `proposal` (scope, exclusions, rounds, change control),
`resource-confirmation`, `task-log`, the effort record (one host row
for each finished task: `kind`, `jobRef`, `runs`, `cost`), approvals trail,
`project-plan`, cost sheet, capacity table.

**Output:** a creep finding with numbers, a priced change, and a hold
or release for the work. Never contact the client; hand to the account
manager.

## What a senior does, in order

1. Reads the scope line first, then the hours. The signed words decide
   whether something is creep; the hours show it early.
2. Detects creep from the log, not from feeling (below).
3. Prices the change in hours, money, calendar and load.
4. Holds the out-of-scope work until the change order is signed, and says
   so to the project manager in writing the same day.
5. Reports the leak to the Managing Director with its cost, not as a
   complaint about the client.

## Detect from hours and approvals

Weekly, per client, from the log and the effort record (read with
`artifact_read`, `ops-review`, part `effort`):

- **Burn**: hours logged to date / hours sold to date (pro rata by
  working days). Amber at 1.10, red at 1.20 [judgment]. Hours are a
  burn measure only; they never set or discount a price (4ch).
- **Rounds**: count review-to-rework returns per deliverable from the
  approvals trail. Over the proposal's round count is a change, whatever
  the reason; under it with rising hours is a quality problem, not
  scope (see [quality system](quality-system.md)).
- **Request type**: tag each new task as in scope, in scope but over
  volume, or out of scope, quoting the scope line [S82]. Log every
  request the day it lands, including the ones declined [S82].
- **Unplanned channel**: a task for a channel, market or language not in
  the proposal is out of scope on sight.
- **Date pressure**: an earlier date than the plan is a change if it
  needs overtime, a freelancer or a skipped gate. Overtime is a cost
  (see [uae](../uae.md)); a skipped gate is refused.

On a fixed fee the extra hours come straight out of margin and nothing
forces the decision, so fixed-fee creep is the costliest [S82]. A
change at any of the moments (kick-off, a request, a round, a date)
would have stopped it [S82].

## Price the change

1. Hours by role from the specialist and the project manager. Done
   when each role has hours, with the measured overrun ratio from
   [capacity planning](capacity-planning.md), not the optimistic
   estimate.
2. Cost = hours x loaded rate (see
   [agency financials](../frameworks/agency-financials.md)) plus tools,
   model spend and freelancers. Price is the owner's fixed price (4ml); the
   account manager carries it to the client.
3. Capacity: does the added load keep every person, agent and
   releaser at or under 80 per cent in each affected week? If not,
   state the fix (later start, freelancer, agent) and its approver.
4. Calendar: new dates with Ramadan, Eid and client approval windows
   (see [uae-market](../../uae-market/SKILL.md)); never promise a date
   operations has not placed in the plan.
5. Margin: client delivery margin with and without the change. A change
   is priced by a new cost sheet; the Managing Director gets the
   margin number.

6. **State the price of the out-of-scope hours as a figure,** not only
   a share.
   1. Split the logged hours line by line against the signed scope: in
      scope, in scope but over volume, out of scope. Done when each
      hour has one label and the scope line it rests on.
   2. Out-of-scope hours x the loaded hourly cost, plus model and
      freelancer cost, is the cost sheet; the price is the owner's,
      in AED (4ml). Done when an AED figure stands next to the
      hours. Show the margin lost at cost only as contrast.
   3. Hours in scope but over a volume cap are priced the same way;
      say which part is which.
   4. Run `node skills/operations-manager/scripts/change-price.mjs
      --rate AED --in H --over H --out H --extras AED`. Never
      discount (4ch).

   Worked example: [Sharjah retail](../examples/change-price-sharjah.md).

## Hold and release

- No signature, no start. There is no goodwill cap and no free extra:
  one free revision on clear feedback is in the price; anything more is
  a change order at the owner's price, paid first.
- Emergency (a wrong claim live, a legal request): protect first, price
  after; log the hours and send the change order within two working
  days [judgment].
- On signature: project manager updates the plan; operations updates
  the capacity table and the resource confirmation (see
  [confirm resources](confirm-resources.md)); the change is added to the
  change log.
- A change order that the client will not sign: the work stays out;
  the account manager owns the talk (see the account-manager pack).

## Report to the Managing Director

One block in the `ops-review`: hours sold, logged, ratio, changes
priced and signed, changes declined, hours worked unsigned (must be
zero), margin effect. Repeat clients with creep two months in a row are
named, with a recommendation (price at renewal, a volume cap, a rounds
cap, a different delivery model).

## Worked example (Daleel Home Care, one month)

- Scope: 8 blog articles, one free revision each, 30 hours, fee AED 7,500.
- By day 15 of 20: logged 21 hours against 22.5 pro rata (0.93, fine).
  By day 20: 41 hours; ratio 41 / 30 = 1.37.
- Approvals trail: 5 of 8 articles had 3 or 4 review rounds; the client's
  dispatcher and the owner reviewed in turn. Rounds, not volume, caused
  the leak: 9 extra rounds at about 1.2 hours = 10.8 of the 11 hours.
- Price: the extra work gets a new cost sheet (the 11 hours at AED 130
  loaded = AED 1,430 of cost, plus any tool or model spend); the client
  price is the owner's fixed price (4ml), AED 7,150 for this change. The
  hours table is the delivery plan, not the price. Margin on the line,
  measured only, fell from 48.0 to 28.9 per cent (cost 3,900 then 5,330
  against AED 7,500).
- Action: a request for Urdu versions arrived in week 4; operations
  tells the project manager to hold it. The account manager gets the
  rounds table and a draft `change-order` for the Urdu versions and a
  rounds cap (one consolidated review from one named approver). The
  Managing Director signs. Owner and date go in the change log; review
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
3. **Effect:** extra hours and AED (cost of the hours, and the price a
   signed order would have carried, the owner's fixed price).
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
   creator network or one shooter, the day it fails, and the
   fall-back with its cost.
9. **One change-order trigger.** A stated, measurable condition (for
   example burn at amber, a third pass on one piece) that opens a
   change order without a meeting.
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
rounds against 1 free revision sold; approvals trail from three reviewers. Memo:
finding, margin 46 per cent down to 31 per cent (n = 6 deliverables, one month);
cause, the third and fourth rounds were taken on a verbal yes with no order
(every round after the free revision is a change order); effect, 12 hours, AED
1,560 cost, and AED 7,800 of work a signed order would have priced; prevention,
from 1 next month one consolidated round from one named approver, no third round
starts without an order, owner the project manager; check row, rounds per
deliverable, baseline 4, target 1, read after four weeks; not doing, no discount
and no free round. One change, one check.

## Failure modes

- Apology after the work: the hours are sunk and the client now expects
  them free. Catch with the weekly burn.
- Counting hours without rounds: the cause is lost. Always split.
- A change priced at cost: the margin on the extra work is zero. Price
  by the owner's fixed price (4ml). No discount.
- Starting work "to keep the client happy" on a verbal yes: a verbal yes
  is not a signature (see the account-manager pack on approvals).

**Effort:** one hour a week across all clients; two hours per change.

## Choosing

Pick the handling by what the extra work is [judgment].

- **Inside the package's counts**: Do it, record it. Why not the others: A
  change order for a counted item insults the client.
- **Over the count, small, first time**: A written change order at the owner's
  price, paid first. Why not the others: Free work sets the price at nothing.
- **A new direction on approved work**: New sheet and a re-baseline. Why not
  the others: Rework inside the old price spends the buffer.
- **Repeating over-count**: Re-price the package on a new sheet. Why not
  the others: Order after order tires the client.

- Hold and release fits work waiting on payment. It does not fit an
  urgent safety or legal correction: do that and invoice after.
- Never grant a discount to settle it; trade scope or term by a new
  sheet (4ch).
- Trap: finding out at month end. Detect from hours and approvals
  weekly, not from the invoice.
