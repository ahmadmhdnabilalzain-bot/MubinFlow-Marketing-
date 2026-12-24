# Playbook: command a peak day when a signal breaks

Verified: 2026-12-14 (budget limits re-read [S18208], [S18200]; the
command method is the agency's own judgment)

**Trigger.** In the middle of a sale or launch day, platform numbers
move away from the till (a ratio jump, a return that doubles, bids
rising with no change in orders), and someone asks to spend more.
**Inputs.** Spend by hour, platform purchases, store or CRM orders by
hour, break-even, refusal and cash-on-delivery rates, the day's
budget, the time of the last site or tag change, who can fix it.
**Output.** A decision to the client, a pacing and stop-loss table,
instructions per owner, a reply to any platform representative, and
the end-of-day reconciliation. Prepared for the Account Manager; the
agent does not send to the client.

## Principles

1. The till decides, not the dashboard. Money moves only on store or
   CRM orders.
2. Isolate the broken signal before any money moves. Raise nothing on
   a number you cannot tie out.
3. Contain automation, do not switch it off. Cap its pace; do not edit
   its targets.
4. Every move has a number, a trigger and an owner.
5. Spend above the envelope is the client's decision, released by the
   client's authorised user; it goes to the Managing Director first.

## Choosing

- A number cannot be tied to the till: hold every raise.
- Spend runs hot: contain by pacing, within the platform's own limits
  (Google up to twice the daily budget on a day [S18208]; Meta up to
  175 per cent of the daily budget [S18200]); do not edit targets.
- An automated campaign in learning: leave it; budget edits alone do
  not reset Google's learning status [S18203].
- Stock or the WhatsApp desk is short: cut spend before quality drops.

## Steps

1. **Take the ratio.** Platform purchases over store orders, for the
   morning and for the window since the change. A normal day sits at a
   known ratio (1.25 in the example); a window at about twice that,
   right after a tag change, is a doubled event, not demand. Check:
   twice the normal ratio times store orders should land near the
   platform count.
2. **Convert to delivered return.** Store order value x (1 - refusal
   rate on all orders) / spend. Refusal on all orders = cash share x
   refused share of cash. Compare each period and the day to date with
   break-even. Done when you can say which window lost money.
3. **Check the pace.** Spend per hour in the window against plan. A bid
   strategy learning on doubled signals raises bids, so pace runs
   above plan while the true return falls.
4. **Decide the ask.** The raise is refused when the window's delivered
   return is under break-even: show the sum (extra spend, bought at
   that return, and the contribution it loses).
5. **Reset the pace.** The ceiling is the lower of two numbers: the
   remaining day budget divided by hours left, and the morning pace,
   the last pace at which the signal was clean. Hold at or under it
   (about 75 to 90 per cent of plan, often less) until the signal is
   clean. Use daily budget caps, not edits to targets on automated
   campaigns (a target edit restarts learning).
6. **Write the stop-loss as a rolling rule.** Two tiers, both on the
   rolling 3-hour delivered return. Tier 1: under break-even cuts pace
   to 70 per cent of plan. Tier 2: under 90 per cent of break-even
   (2.61 where break-even is 2.9) cuts to half of plan and orders the
   owner to stop the worst two campaigns. Tier 2 must sit well apart
   from tier 1 and from the clean-signal pace, or it adds no step. A
   campaign is never stopped by the lead: the channel owner stops its
   own, and you order it (`order-safe-stop` first, then one urgent
   `stop-rule` escalation to the Managing Director; the client
   is told in plain words, and only money or law reaches the owner),
   again if it has not acted in 1 hour
   ([risk controls](../frameworks/risk-controls.md)).
7. **Instruct each owner.** Web team: restore one purchase event with a
   transaction identifier, confirm on test orders. Analyst: mark the
   change window as corrupted in every report, confirm on test orders.
   Campaign owners: hold targets, change nothing else, log each
   change. Expect a recalibration; do not raise or lower targets
   repeatedly.
8. **Answer the representative.** Decline a new automated format on a
   broken signal today: it learns the wrong thing at peak prices, and a
   credit is a discount, not profit. Offer to revisit after two clean
   days [judgment].
9. **Reconcile at the end of the day.** Delivered orders by hour from the
   store, refusals and cash-on-delivery adjustment, platform number
   beside the store number, never alone. Give the client one line of
   decision and three numbers in dirhams.

## Days 2 to 5

Daily cap = 75 per cent of the day's plan until the re-opening test
below passes, then plan. Hourly ceiling = cap / trading hours. Any
raise above the plan is the client's release, on clean store numbers
only. Method: plan x 0.75, divide by hours, write the line per day.

## Re-opening

Days after the day: return to plan pace only after two consecutive
hours where the ratio sits within 15 per cent of normal on test orders
and on real orders; if not, hold the capped pace and say why.

## Worked example

[Layali Fashion](../examples/layali-fashion-peak-day.md): invented
sale day, with the sum, the table and the messages.

## Failure modes

- Raising the budget on a doubled ratio.
- Pausing everything, which loses the hours that still pay and resets
  learning.
- Editing targets every hour.
- Reporting platform return to the client with no store number.

## Effort

Fifteen minutes in the hour; thirty at the end of the day.
