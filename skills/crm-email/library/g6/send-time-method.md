# Send-time method: when to send, decided by evidence

Verified: 2026-12-13

"Best time to send" tables are averages across other people's lists.
A senior tests on the client's own list with the right signal and
accepts that a small list often cannot show a difference.

## When to use, and when not

Use for recurring campaigns and flows with a fixed send clock. Do not
use on a list too small to test (see
[small-list testing](../../frameworks/testing-small-lists.md)); there, pick a
sensible hour and keep it steady.

## The signal problem

Open time is a poor signal: Apple Mail Privacy Protection fetches
images for many iPhone users on delivery, so those opens say nothing
about when a person looked ([MPP](../../frameworks/metrics-after-mpp.md)).
Use clicks, replies, orders and, for WhatsApp, read receipts. Revenue
per recipient by send hour is the decision metric.

## Method

1. **Start from the audience's day.** UAE weekdays run Monday to
   Friday for most employers; Friday is a half day for many; weekend
   habits differ by sector. Prayer and Friday congregation hours
   suppress attention. Start with two or three slots: early morning,
   lunch, after 20:00. [judgment; no source read for hour data]
2. **Test one variable.** Randomly split a segment into slots, same
   content, same day. Trap: changing the subject as well.
3. **Run at least four sends per slot** before a decision; one send
   is a story, not a result. Judge on revenue or clicks per delivered
   message, with the interval, not the point value.
4. **Per-person send time.** Platforms offer it (Klaviyo, Braze,
   MoEngage); it needs history per person and is built on
   open or click data, so MPP and low volume weaken it. Not read here
   in vendor documentation; read the vendor page at set-up.
5. **Respect quiet hours and calendar.** Ramadan changes the hours
   people read and buy; see the
   [UAE calendar](../../../uae-market/calendar-moving.md) and `uae.md`.

## Rules: rule, start, depart, trap

1. **Fix the clock, then test.** A flow's first email goes when the
   trigger fires; test the delay to the second email, not the hour.
2. **Stagger large sends.** Send at a steady rate, not in bursts, and
   ramp new domains [S6100].
3. **Depart from the winner** when an event moves: a sale, a news
   moment, Eid.
4. **Trap:** reading a tiny difference in opens as a win.

## Choosing

- **A fixed, tested slot** fits most lists under about 50,000; not
  an audience spread across time zones.
- **Per-person send-time optimisation** fits a large list with long
  click history; not a new list or a list mostly on iPhone Mail
  where opens are prefetched.
- **Event-driven send** (on the action) fits transactional and
  cart flows; not a newsletter, which needs a rhythm readers expect.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

The signal named (not opens); one variable; at least four sends per
slot; interval stated; calendar checked.
