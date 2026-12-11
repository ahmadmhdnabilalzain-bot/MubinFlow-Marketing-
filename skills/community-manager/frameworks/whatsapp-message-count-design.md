# Design for message count: fast first reply, Arabic and English, low cost

Rates here come from [WhatsApp economics](whatsapp-economics-and-policy.md),
checked on Meta's pages on 2026-12-10 [S18][S19].

## When to use

Use when writing the WhatsApp rules in `community-rules`, when a client
asks for "an instant reply in both languages", and when a monthly bill
is above the plan. Do not cut messages to the point a customer must ask
twice: a saved message that costs a second conversation is no saving.

## The rule

Cost is the number of messages the business sends past 1,000 per number
a month, times the service rate; the customer's messages are free.
[S18] So design for the fewest business messages that still
answer, never for the fewest words. [judgment]

## Six moves, in order

1. One bilingual first reply. Write Arabic and English in one message,
   Arabic first for an Arabic opener, with the person's language leading
   ([Arabic, English, mixed](arabic-english-mixed.md)). Done when a
   first reply holds both languages and one message is sent.
2. The first reply carries the answer or a named person and a time, not
   "thanks for writing". An acknowledgement alone is a wasted message and
   does not stop the clock for a complaint
   ([windows](response-windows.md)).
3. Ask for everything in one message: name, date, area, and the choice
   as a list or buttons. Done when a booking needs at most two business
   messages.
4. Do not send closing pleasantries. Let the customer end the chat.
   Exception: a complaint, where the last line names the next step.
5. Batch status news: one message per order stage that matters, not per
   scan. Reminders go in one utility template, sent once. [judgment]
6. Move a long answer to a link or a PDF page the client owns; one link
   message replaces three text messages.

## Worked month: Daleel Home Care (fictional)

Daleel handles 450 WhatsApp chats a month. Rate: AED 0.0576 a service
message. [S19]

Before the design:
- 6 business messages a chat: 450 x 6 = 2,700.
- Billable: 2,700 - 1,000 = 1,700; 1,700 x 0.0576 = AED 97.92.
- Reminders in templates are priced in the cost model; left out here.
  Service total AED 97.92.

After moves 1 to 5, 4.5 messages a chat:
- 450 x 4.5 = 2,025; billable 1,025; 1,025 x 0.0576 = AED 59.04.
- Service total AED 59.04, a saving of AED 38.88 a month.

Add-on, priced apart:
- If Meta's agent wrote the 2,025 replies at AED 0.15 to 0.18: AED 298 to
  373 on top. [S18]

Reading for the client: the first 1,000 messages are free, so a client
below about 220 chats a month at 4.5 messages pays nothing for service
replies; the design matters from there up. [judgment]

## Check it

- Count business messages per chat in the log weekly
  ([engagement log](../templates/engagement-log.md)). Alert at 4.5 over
  two weeks.
- A pass line for any new flow: a test chat in both languages sends at
  most two business messages to book. Record the count in the test
  sheet; the result is "to measure in the first real job".

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
