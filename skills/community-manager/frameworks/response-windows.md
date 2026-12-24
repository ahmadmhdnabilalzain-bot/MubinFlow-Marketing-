# Response windows: how fast, and the promise behind the number

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use when writing `community-rules`, when a window keeps being missed,
and when a client asks for "instant replies". Do not copy a window from
another client: it depends on what a customer loses by waiting.

## The rule

A window is a promise to the audience, set by what the person loses by
waiting and by what the client can staff. Start from the audience
floor: customers expect a first reply within an hour on social media,
and leading brands aim at 15 to 60 minutes. [S16] Then tighten for
harm, loosen for low stakes, and write the hours in Gulf Standard
Time. Thresholds below are starting points [judgment].

## Starting windows

- emergency: 15 minutes, any hour (app alert and e-mail to the client's
  named person at once, again every 15 minutes until answered).
- every comment and DM on a channel we answer (ads management
  service): first reply 15 minutes, any hour, from the client's reply
  sheet. The longer times below are for the fix, not the reply.
- complaint: first reply 15 minutes; a date or a fix inside 24 hours.
- buying intent, price or fact question, praise: first reply 15
  minutes.
- spam and abuse: hide by rule within 15 minutes.
- law, medical, money: public line 15 minutes; hand-up inside the same 15
  minutes; the client's own person answers, aim 4 hours.
- WhatsApp is not answered by us: we send the person to the client's
  WhatsApp or booking link.

## What "first response" means

The clock starts when the platform shows the item and stops at the
first reply that answers or names a person and a time. An automatic
"thanks for your message" does not stop the clock for a complaint or
an emergency; it does for praise. Count the item missed if the window
passed, however good the reply. Log both times.

## Staffing arithmetic

For the client's own people, where the client handles replies or does the
fixes; the agents' first reply is 15 minutes at any hour.

- Handling minutes per item [judgment]: spam 0.5; praise 1; fact
  question 2; buying intent 6; complaint 12; law or medical hand-up 8.
- Shift load = items per shift x minutes. A client with 90 items a
  week of the Daleel mix needs about 6 hours of handling a week, plus
  15 minutes of reading per shift.
- Count the hours that have a named person against 168 first, then
  design the part-time cover and write one headline figure: see
  [Which hours count](contact-hours-matrix-and-cover-gap.md) and
  [cover budget](cover-budget-and-honest-figure.md) sections 6 and 7.
- If the share inside window is below 90% for two weeks, find the
  class that misses before adding hours: usually one class (complaints
  at night) or one hour (the 21:00 to 23:00 evening peak).

## Peak-hour check (computed here, 2026-12-14)

Weekly averages hide the evening peak. A queueing check with the Erlang
C formula (random arrivals, one common queue, handling time as above),
run in Python here, gives the share of items first answered inside 15
minutes:

- 6 items an hour, 6 minutes each: one person 78%, two people about
  100%.
- 12 items an hour, 6 minutes each: one person 0% (the load of 1.2
  people means the queue only grows), two people 94%, three about 100%.
- 20 items an hour, 6 minutes each: two people 0%, three 96%.

Rules: (1) size cover on the busiest hour's arrivals, not the weekly
mean; (2) a load above 0.8 of one person's hour misses the window
within days, so add a second named person before it; (3) real arrivals
come in bursts (a viral post, an advert starting), so add one person's
margin for launch weeks. The arrivals and handling minutes are
invented working numbers [judgment]; replace them with the client's
log. The formula is standard queueing theory, not a platform figure.

## Out of hours

- A holding line is allowed only inside the platform's window: 24 hours
  on Instagram and WhatsApp after the person's message. [S2][S5] It
  states when the client's own person replies, never an answer.
- An emergency class has no out-of-hours: it raises the alert at any
  hour or it is not offered. Do not publish "we reply 24/7" unless it is true.
- Ramadan moves demand to the evening and shortens the client's office
  hours; our 15 minutes do not change. Set the client's Ramadan hours before the
  month starts (see the [UAE note](../uae.md)).

## When the standard move is wrong

- Instant replies to everything: fast machine answers to complaints
  read as contempt; speed is for facts and acknowledgement.
- A tight window the client cannot staff: it is missed in week two and
  the log shows it; set the window the client can keep.
- One window for all hours: an evening peak with a morning-only team
  fails every day.

## Worked mini-example

Daleel Home Care: a comment at 22:40, "AC stopped, my mother is
alone, 38 degrees". Emergency class, 15 minutes, any hour: Mariam gets
an app alert and an e-mail at 22:44; the public line asks them to call the
emergency number, as a person may be in danger, and for a private message.
Logged: first response 4 minutes, window 15.

## Choosing

- Cover choices below are for the client's own people alone; our agents
  answer in 15 minutes at any hour.
- A client with one named person and under 6 items an hour at peak: one
  person plus a holding line out of hours. Not a second hire.
- A client with 12 or more items an hour at peak: two named people or
  a tool for the fact questions. Not "reply faster".
- A launch or paid push: extra cover for the week. Not the normal rota.
- A client asking for instant replies: instant acknowledgement for
  facts, the human window for complaints. Not a bot answer to a
  complaint.
- A window missed twice: find the class or hour that misses. Not more
  hours across the board.
