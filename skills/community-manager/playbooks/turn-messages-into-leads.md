# Playbook: messages that become leads

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A comment or message shows intent to buy, book, ask for a quote or
visit: "أبغى أحجز", "how much for a deep clean", "do you ship to Sharjah".

## Inputs

`community-rules`, the booking route and slot rules, the public price
list, the client's service hours, `marketing-strategy` (who the target
customer is), the platform's window rules.

## Steps

1. Classify as buying intent and note the post it came from. Done when
   the source post is in the log.
2. Answer the first question in public in one line, then move private:
   "Please send us a message and we will help you book." Done when the
   public line carries no phone or price not on the public list.
3. Use the private reply once where the platform allows, within its
   window (Instagram: 7 days from the comment, one message). [S3]
   Done when the one message asks for one thing.
4. Qualify with at most three questions: what, where, when. A clinic
   asks only for a consultation time, never for symptoms. Done when you
   hold the three answers or the person has gone quiet.
5. Hand to the booking route inside 15 minutes, any hour: phone,
   form or the client contact's WhatsApp. Done when a named person has
   the lead with the details the person gave.
6. Close the loop: tell the person who will contact them and when;
   check with the client contact within 24 hours. Done when the log
   shows booked, quoted, lost or no reply.
7. A follow-up after a quote: one reminder at 24 hours, none more that
   week; never message a person who has opted out or not replied to a
   first message sent outside the window. [S4]
8. Tell the Account Manager the week's leads by source post and the
   share booked. Done when the weekly log has the row.

## Decision points

- Portal leads: the portal-lead speed rule is in industry-playbooks
  lead-platforms.md, through the
  [industry-playbooks](../../industry-playbooks/SKILL.md) pack.
- Outside the client's hours: we reply in 15 minutes from the sheet; the
  lead goes to the client contact, who follows at their duty start; do
  not quote.
- Price haggling: give the public price and the next step; discounts
  are the client's.
- The person is rude but wants to buy: hand over; manners are not a
  gate.
- A health question inside a booking message: book the consultation,
  never answer the question; see
  [matters of law](../frameworks/matters-of-law.md).
- Consent: personal details stay in the client's system, not in
  the log or the thread.
- Messaging by WhatsApp needs the person's opt-in; a person who
  messages first is in the 24-hour window. [S4][S5]

## Quality gate

One public line, one private message, a named owner and a time, no data in
the thread, and a recorded outcome.

## Failure modes

- Leaving the lead public for hours while it is answered by a rival.
- Three questions become eight and the lead drops out.
- A discount offered in a comment.

## Effort

Six minutes a lead; the client contact's call is theirs.
