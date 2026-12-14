# Ticketing and routing: Zendesk, Freshdesk and the free options

Use when enquiries from several channels (inbox, email, WhatsApp, web
form) need an owner, a clock and a record. Not for a client with
under 40 contacts a week; a shared sheet is enough.

Decision rule: a ticket system earns its cost when two or more people
answer and a missed reply has a price; below that, use a sheet
[S8112].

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
3. By level: level 3 or 4 skips the queue and pages the lead.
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
- Zendesk, Freshdesk: paid with free or low tiers; plan names and
  prices change, so read them on the day [S8112]; needs the owner.
  Not run here: no account was opened.
- Meta Business Suite inbox covers Facebook and Instagram only, with no
  clock or routing; fits one person [S8112].

Failure modes: tickets per message; no owner on a matter; clocks never
reported; personal data pasted into notes.
