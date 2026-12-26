# Ticketing and routing: Zendesk, Freshdesk and the free options

Use when enquiries from several channels (inbox, email, WhatsApp, web
form) need an owner, a clock and a record. Not for a client with
under 40 contacts a week; a shared sheet is enough.

Decision rule: a ticket system earns its cost when two or more people answer
and a missed reply has a price; below that, use a sheet [S8112] [unverified].

Map: fields from "A ticket"; routing from "Routing"; clocks from
"Clocks"; method choice from "Choosing".

## A ticket

One row per matter, not per message: id, channel, language, intent
class, owner, opened, first reply, closed, level, reason code. The
public thread stays on the platform; the ticket holds the pointer
and the notes, not other people's personal data
([personal data](../../frameworks/personal-data-in-a-crisis.md)).

## Routing

1. By intent: complaint, question, order, press, legal, fraud.
2. By language: Arabic, English, mixed; a mixed one goes to a bilingual
   owner.
3. By level: level 3 or 4 skips the queue; the client's named person gets
   an app alert and an e-mail at once.
4. Round-robin inside a team; a named owner for any VIP or press.
Trap: routing by keyword alone sends "refund" in a compliment to
the complaints queue; add the intent class.

## Clocks

Set a first-reply clock per channel from
[response windows](../../frameworks/response-windows.md); warn at
75 percent of it. Report the median and the 90th percentile of first
reply, not the mean.

## Choosing

- Free route: a shared sheet or board with the fields above; fits
  most UAE small clients.
- Zendesk, Freshdesk: paid with free or low tiers; plan names and prices
  change, so read them on the day [S8112] [unverified]; needs the owner. Not
  run here: no account was opened.
- Meta Business Suite inbox covers Facebook and Instagram only, with no clock
  or routing; fits one person [S8112] [unverified].

Failure modes: tickets per message; no owner on a matter; clocks never
reported; personal data pasted into notes.

## Settings read from the vendor (2026-12-14)

Zendesk's SLA policies offer six measures (first reply, next reply,
periodic update, requester wait, agent work time, total resolution),
set per priority in calendar or business hours; the first-reply clock
runs from ticket creation to the first public agent comment or an
autoreply [S15056]. Two traps follow. An autoreply stops the first-
reply clock, so it hides a missing human answer: report first human
reply, not first reply. Business-hours clocks do not know UAE
holidays unless the schedule is set, so Eid and National Day are
added by hand.

## Advanced method: the clock audit

Each month take ten tickets that met their SLA and ten that did not.
Read the thread and ask who actually answered and when. If an
autoreply closed the clock on several, change the metric. A clock
that is green because of the autoreply is not a service.

## Traps

- Reporting the mean first reply: one night skews it.
- A ticket per message instead of per matter.
- Personal data pasted into ticket notes.
- Round-robin routing for press or a VIP.
- No holiday schedule for Eid.

## Choosing (additional)

- Two or more people answering and a missed reply has a price: a
  ticket system. Not a sheet.
- WhatsApp and Instagram both in play: one system with a language
  field. Not two inboxes.
- A client with 25 contacts a week: a shared sheet. Not a licence.
