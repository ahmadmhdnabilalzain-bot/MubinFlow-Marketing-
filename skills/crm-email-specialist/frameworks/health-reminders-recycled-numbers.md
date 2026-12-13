# Health reminders on WhatsApp and SMS, and recycled numbers

Verified: 2026-12-13

Use when a clinic or health business sends appointment reminders or
health-check nudges, a stranger says they got a message meant for
someone else, or a number on file may now belong to another person.

## What the platform requires

- Before messaging, a business must have opt-in from the person who
  gave the number: the opt-in must say the person agrees to hear from
  that business and must name it [S4201].
- Meta advises separate opt-in by message category and clear opt-out
  instructions for each, to lower the chance of blocks [S4201].
- People can block or report a business; sustained low quality leads
  to rate limiting, and repeat violations bring warnings, then
  timed blocks on sending, then an account lock [S4201][S4202].
- Neither page deals with reassigned numbers. The rules below are
  the agency's own [judgment].

## Two message kinds, two opt-ins

- Appointment reminder: tied to a booking the person made, names no
  condition or treatment; utility template.
- Health-check nudge or recall ("your yearly check is due"): a
  promotion of a service; marketing template and a marketing opt-in.
- Record opt-in per kind, with wording, date, source and the number
  as given. Done when a contact row shows both kinds separately.
- Health detail stays out of the message and out of the marketing
  tool: "your appointment is on Sunday at 10:00, manage it here" with
  a secure link, not the clinic department or reason
  ([data protection](../../compliance/data-protection.md),
  [healthcare advertising](../../compliance/healthcare-advertising.md)).

## Recycled numbers: the rules

A number is a poor identifier: a person may give it up and the network
may issue it again. Treat any number as possibly changed hands when:
- the last confirmed use is older than 12 months [judgment];
- a message was marked undelivered or the number is not on WhatsApp;
- a reply says "wrong number", "not me", or the person never booked;
- the record came from a list, a form with no verification, or a
  family member's number.

Controls:
1. Confirm at booking: show the number back and ask the person to
   confirm in the next message ("Reply 1 to confirm this is you").
   Until confirmed, send only a first message with no health or
   booking detail.
2. Re-confirm every 12 months at the next visit, or at the next
   reminder, whichever comes first [judgment].
3. A "wrong number" reply: suppress the number for all marketing and
   reminders at once, sync it to every tool, log the date, and tell the
   clinic's front desk to correct the booking by another route.
4. A complaint from a stranger is an incident: pause sends to that
   number, keep the send log and the consent proof, tell the client
   the same hour, and let the client decide any reply to the person
   ([incident playbook](../playbooks/incident-misend-deliverability.md)).
5. Add "Reply WRONG if this is not for you" to the reminder
   template; treat the reply as an opt-out of everything.
6. Watch the block and report signals in WhatsApp's quality view; a
   rise after a list import points to unconfirmed numbers [S4201].
7. Pair the reminder with a second route (the clinic's app or a call)
   for appointments where a miss is costly.

## Frequency and timing

Reminders follow the booking: one at 48 hours and one at 3 hours is
common [judgment]. Recall nudges are marketing: keep to the
WhatsApp marketing cap in [frequency and sunset](frequency-sunset.md).
Send marketing inside the SMS and calling windows in the
[SMS playbook](../playbooks/sms-marketing.md).

## Worked case: Sahaab Skin Clinic (fictional)

A stranger replies "who is this?" to a reminder. The number was
entered by the patient's cousin at the front desk. Actions: pause
the number, keep the log, notify the clinic manager, suppress, and
change the front-desk form so the patient types the number and
confirms it by a reply. Review all numbers added by staff on
behalf of someone else in the last 12 months.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
