# Design for message count: fast first reply, Arabic and English, low cost

> Advice only: not a service we sell. We do not answer WhatsApp
> chats; we direct people to the client's WhatsApp or booking link.

> Part of the ads management service (LEDGER 4uo), not content creation.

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

Daleel handles 450 WhatsApp chats a month. Rate: `s` dirhams a service
message (rate read that day). [S19]

Before the design:
- 6 business messages a chat: 450 x 6 = 2,700.
- Billable: 2,700 - 1,000 = 1,700; 1,700 x s.
- Reminders in templates are priced in the cost model; left out here.
  Service total 1,700 s.

After moves 1 to 5, 4.5 messages a chat:
- 450 x 4.5 = 2,025; billable 1,025; 1,025 x s.
- Service total 1,025 s, a saving of 675 s a month.

Add-on, priced apart:
- If Meta's agent wrote the 2,025 replies at the agent's per-reply
  rate read that day: 2,025 x that rate, on top. [S18]

Reading for the client: the first 1,000 messages are free, so a client
below about 220 chats a month at 4.5 messages pays nothing for service
replies; the design matters from there up. [judgment]

## Costing two numbers, current flow against redesigned

Method, one table per business number, each line stated:

1. Conversations started by customers in the month, per number.
2. Subtract ad-origin conversations (free entry window), shown apart.
3. Business messages per conversation: count them from the flow, not
   from a vendor's slide. Two languages sent as two messages double it.
4. Messages = conversations x messages per conversation.
5. Chargeable = messages less 1,000 for that number (never below zero).
6. Cost = chargeable x `s` (rate card read that day
   [S19]; AED 0.0576 on 14 Dec 2026, see
   [economics](whatsapp-economics-and-policy.md)).
7. Total the numbers; the saving is current less redesigned.

The 1,000 is per number: two numbers earn 2,000, not 1,000, and one
client with three numbers earns 3,000. Convert to dirhams on the day,
to the fils.

Worked, Bayt Lights (fictional): Number A, online, 20,000 conversations,
25% from ads; Number B, showroom, 4,000, none from ads. Current flow 5
business messages a conversation, redesigned 3.

| | Conv. | Ads | Msgs | Chargeable | Cost |
|---|---|---|---|---|---|
| A now | 15,000 | 5,000 free | 75,000 | 74,000 | 74,000 s |
| B now | 4,000 | 0 | 20,000 | 19,000 | 19,000 s |
| Total now | | | | | 93,000 s |
| A new | 15,000 | 5,000 free | 45,000 | 44,000 | 44,000 s |
| B new | 4,000 | 0 | 12,000 | 11,000 | 11,000 s |
| Total new | | | | | 55,000 s |

Saving 38,000 s a month. Assumption: the ad-origin conversations do
not use up Number A's 1,000. At AED 0.0576 the saving is 38,000 x
0.0576 = AED 2,188.80 a month; the table was 0 only under the old
free-service rule, which ended on 1 October 2026 [S16900][S16901].
Re-check on the first of the next quarter.

Redesigned flow, three messages: (1) one bilingual first message that
answers or names a person and a time, Arabic and English in two
paragraphs; (2) one message that gathers every detail at once or gives
the link; (3) one confirming the step and who follows. The closing line
is dropped; a complaint keeps its closing line with the next step.

## Check it

- Count business messages per chat in the log weekly
  ([engagement log](../templates/engagement-log.md)). Alert at 4.5 over
  two weeks.
- A pass line for any new flow: a test chat in both languages sends at
  most two business messages to book. Record the count in the test
  sheet; the result is "to measure in the first real job".

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Re-read on 2026-12-14

Meta's pricing page still charges by category and only for messages
from businesses; non-template replies only inside an open 24-hour
window; rate cards effective 1 October 2026; free entry-point
windows and a free monthly service tier exist [S15054]. The rates are
read on the day of each quote; none is printed here.

## Advanced method: the conversation trace

For one month take 30 real conversations and count business messages
sent per resolved conversation, split by class (booking, price,
complaint). A class with more than three business messages per
conversation has a design problem (the first reply did not ask for
everything, or the answer sat in a link not sent). Fix the class with
the six moves, then trace again next month.

## Traps

- A saved message that costs a second conversation.
- Marketing templates sent to people with no opt-in [S4].
- Reminders sent per scan, not per stage.
- An acknowledgement alone as the first reply.
- Assuming the free allowance carries over: it does not.

## Choosing

- A client under the free monthly tier: design for speed and clarity.
  Not cost.
- A client above it: the six moves, then a trace. Not shorter
  answers.
- A long answer: a link the client owns. Not three text messages.
- A booking: one message with a list or buttons. Not four questions.
