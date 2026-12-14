# Sign-off dates across closures, and swap rights on a fixed slot

Verified: 2026-12-13

## When to use it

Use it when a film or print asset must go live on a date that is
fixed by a seller (a TV or screen slot, a press insertion, a launch
event) and the client's sign-off must fit before it, with public
holidays or office closures in between. For the sellers' terms in
full, read the negotiation checklist and buying procedure in
[uae-media-buying](../../uae-media-buying/SKILL.md).

## Map

- Counting back from the live date, lines 19-66.
- Asking the seller for swap rights, lines 67-97.

## Counting back: one calendar, the brief's

1. **Use the calendar the brief supplies** for closures and
   holidays: the planner, the client's list, the seller's list. Do
   not add dates from memory, and do not drop one because it looks
   odd. If a closure in it looks wrong for this client, ask the
   account manager and keep the date until they answer. Done when
   every closure used names the calendar and its version.
2. **A moving date is a range.** An estimated holiday (Eid, Ramadan
   start) carries a flexible slot of three days either side
   ([2027 planner](../../uae-market/planner-2027.md)); count the
   worst case of the range.
3. **List three working patterns:** the client approver's, the
   seller's and your own producer's. A private firm picks its own
   week, so ask the approver, never assume
   ([working week](../../uae-market/working-week.md)).
4. **Walk back from the live date** with each step on its owner's
   calendar: live date, seller's material deadline (in working days
   before, as the seller states it), end of the approver's sign-off
   window (N working days as the approver states it), the day the
   cut reaches them. A closure counts on the calendar of the party
   who owns that step: a client closure shortens the sign-off window,
   not the seller's count; the hand-over of the cut falls on a day
   both are open. Done when each step shows a date and a weekday.
5. **Add one working day** of slack before the approver's window
   [judgment], and a second where the window falls in Ramadan: ask
   the approver for N during that month, since private hours are cut
   there ([working week](../../uae-market/working-week.md)).
6. **Write the date on the schedule with its basis:** "Cut due Mon
   10 May: calendar v2, closure 17 to 19 May". Rerun when the
   calendar changes.

Worked case (Wadi Home, fictional; the calendar is the brief's and
its Eid dates are estimates; here the closure binds all parties): live
Tue 25 May 2027. The seller wants material 5 working days before. The
approver signs off in 3 working days. The brief's calendar shows a
closure Mon 17 to Wed 19 May for all parties.
- Material deadline: working days back from Tue 25 are Mon 24, Fri
  21, Thu 20, Fri 14 and Thu 13 (17 to 19 May closed), so the
  deadline is Thu 13 May.
- Sign-off must end by Thu 13: Tue 11, Wed 12, Thu 13. The cut
  reaches the approver by close of Mon 10 May.
- Without the closure the deadline is Tue 18 May and the cut is due
  Thu 13 May: the closure costs three working days. Take the earlier
  date to the client in writing and ask them to confirm the approver
  is reachable on 11 to 13 May.
Add the slack day: ask for the cut ready on Fri 7 May.

## Asking the seller for swap rights on a fixed slot

A fixed slot (a named programme break, a homepage takeover, an
insertion date) is priced for the position, so its terms are cheapest
to agree before the order, not after you slip. Ask in writing, at
the quote, for each of these, and keep the reply with the order
[judgment]:

1. **Material deadline and spec**, and the last day for a late file.
2. **Hold:** is the slot held if material is late, and for how long?
3. **Creative swap:** the right to replace the film with another
   version up to a stated day, and its cost.
4. **Date move:** the right to move to a named alternative slot or
   take a credit, the notice needed and any penalty
   ([negotiation checklist](../../uae-media-buying/negotiation-checklist.md),
   cancellation and change).
5. **Make-good:** what the seller gives if the spot runs wrong, late
   or not at all: equal or better, in the same period.
6. **Pre-emption:** whether the seller may bump you for a higher
   bidder, and what you receive.

Decision rule: a seller who refuses every swap and date-move right on
a slot your own schedule cannot hold gets a lower priority in the
plan; price the risk (a missed slot costs the whole fee) before you
accept the position. A slot with no written swap term is treated as
non-swappable [judgment].

Asking for terms never commits the client; the order and its payment
stay with the client's release
([buying procedure](../../uae-media-buying/buying-procedure.md)).

## Scheduling inside stated hours

When a client or vendor states the hours it works ("Sunday to Thursday,
10 to 14"), the schedule is built from those windows, not from days.
Run `node skills/creative-director/scripts/hours-fit.mjs <plan.json>`
for the earliest finish or the fail.

1. **List each party's windows:** day, open, close.
2. **Place every step,** QC and export included, only inside a
   window; sum the hours needed against the hours open. Done when the
   table shows each step in a window.
3. **If it does not fit,** name the honest date or the overtime, with
   its cost on the cost sheet.
4. **The message to the client must match the table line for line.**

Worked case (invented, Najm Pools): the approver is open Mon 1 March
10:00 to 12:00 and Tue 2 March 10:00 to 14:00. The edit takes 3
hours, QC and export 1. Hours open from Mon 09:00: 6; needed: 4. Edit
Mon 10:00 to 12:00 (2 hours), the last edit hour and QC and export
Tue 10:00 to 12:00. Finish Tue 2 March 12:00. A 7-hour job would be
1 hour short: say so, with the next window or the overtime price.

## Failure modes

- A holiday from memory that the brief's calendar does not show.
- Counting calendar days when the approver counts working days.
- Asking for swap rights after the file is already late.

## Choosing

- Count back from the on-air date on one calendar (the brief's): fits
  any timeline. Near alternative, count forward from the brief: why not,
  a fixed slot does not move.
- Ask the seller for swap rights on a fixed slot: fits OOH, cinema and
  broadcast slots; get the swap in writing before booking.
- Stated hours inside a day (prayer, school, iftar): fits any
  schedule that touches an on-site shoot or a launch moment.
- Two versions staged for a date set by announcement (Ramadan start,
  Eid): fits all seasonal work; release on the announcement.
- Add a review lap per approver: fits government and regulated work.

## What the sources add, read 14 Dec 2026

- The month and Eid dates are announced by the authorities, so dates are
  estimates until then [S34]; vendors advise setting up at least a month
  ahead [S51].

## More traps

- Two calendars (client and agency) with different weekends; count on
  the brief's.
- A fixed slot booked without a swap right.
- A sign-off that arrives after the slot's material deadline.
