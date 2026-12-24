# Playbook: direct messages: care and selling in the inbox

## Trigger

A new DM, a private reply to a comment, a WhatsApp message, or an ad
that sends people to a chat. Output: `engagement-log` entries and
hand-offs to the client's booking or sales system.

Owner rule (4uo): comment and DM replies belong to the ads management
service, which has its own order form and workflow; the content
creation and scheduling service does not reply. For an ads management
client the agency answers comments and DMs on the client's social
accounts, within the reply sheet the client confirmed; WhatsApp stays
out and goes to the client's own number.
Escalations (complaints, refunds, health, legal, anything angry, a
price or offer not on the sheet) go to the client and the account
manager. A general comment ("great video") needs no reply. On the
content service, or without a reply sheet, the agency sends none:
people are directed to the client's booking link and the steps below
are for the client's own team to follow.

## Inputs

`community-rules`, FAQ, price and slot rules, booking system access,
the client's service hours.

## Facts that shape the work

- Instagram: a business can message only after the user has; the
  standard window is 24 hours from the last user message; a human-agent
  tag allows human replies for 7 days; private replies to comments
  must go within 7 days and allow one message until the person
  replies. [S55][S56]
- Meta advises telling people when they are talking to an automated
  assistant and giving a handover to a person. [S55]
- WhatsApp Business Platform: outside 24 hours only approved
  templates; opt-in required; pricing is per delivered message. [S74]
  [S75]
- TikTok automatic messages are limited to qualifying business accounts
  and keyword replies are exact match. [S92]

## Steps

1. Triage at once: type (question, price, booking, complaint, spam),
   language, urgency. The ads management service answers within 15
   minutes, any hour, from the reply sheet.
2. Machine may send a first reply for types the matrix allows: a
   greeting, hours, a form or booking link, "a person will reply by
   [time]". It does not quote prices unless the price is public and
   dated. Done when each auto-reply has a human handover line.
3. Qualify with at most three questions: need, area, timing (service
   clients); skin concern only up to "we will arrange a doctor's
   consultation" for clinics.
4. Hand off: move to phone or the booking system within the matrix
   window; the person who takes it replies in the same thread to
   close the loop.
5. Log in the `engagement-log`; store personal details in the client's
   system, not in the log.
6. The client's own team may follow up once if a quote went unanswered
   after 24 hours, never twice in a week; we send no chaser.

## Decision points

- Emergency (water leak, no cooling in extreme heat for an elderly
  person): tell them to call the emergency number if a person is in
  danger; the client's named person gets an app alert and an e-mail at
  once, again every 15 minutes until answered; the machine does not triage.
- Medical question: no advice; offer a consultation; record for the
  doctor.
- Price haggling: offer the published price and the next step; no
  discount that the client's reply sheet does not give.
- A message outside the 24-hour window: use an approved template.

## Quality gate

Every thread has an owner and a next step; no personal data in logs.

## Failure modes

- Machine answers a distressed customer cheerfully: add a sentiment
  trigger that routes negative messages to a person.
- Lost leads at hand-off: measure messages started against bookings.

## Effort

Five to ten minutes per active thread; staff to the busiest hour.
