# Chatbots and hand-off to a person

> Advice for the client's own bot: we do not build chatbots and we do not
> answer WhatsApp chats.

Use when a client wants an automated first answer on WhatsApp,
Instagram or the web chat, or when a bot already answers and people
complain. Not for a client with under 30 enquiries a day; a person and
the [answer bank](answer-bank.md) cost less.

Decision rule: a bot may answer only questions whose answer is in the
answer bank and never ends a conversation without a route to a person
the same day [S8110].

Map: scope from "What a bot may do"; hand-off from "Hand-off"; windows
from "Windows"; method choice from "Choosing".

## What a bot may do

Allowed: opening hours, location, booking link, order status read from
the shop, price from a published list, collecting name and reason.
Never: judge a complaint, promise a refund, discuss health, money or
law, or give a medical or legal answer. Those go to
[intent classes](../../frameworks/intent-classes.md) levels that need
a person. Say it is automated in the first line, in the customer's
language [S8110].

## Hand-off

1. Triggers, any one: the word for agent or person in Arabic or
   English; two failed answers; a complaint, anger or a number longer
   than 6 digits (an order or card); any health or money word.
2. The bot passes the transcript, the language, the order or booking
   number and the reason code; the person must never ask again.
3. The bot says who will answer and by when; during closed hours it
   says the next opening time, not "soon". Starting point: a
   person within 15 minutes in hours [judgment]; see
   [response windows](../../frameworks/response-windows.md).
4. A person takes over by replying in the same thread; the bot stops
   for that thread for 24 hours.

## Windows

On WhatsApp a user message or call opens a 24-hour window that each new
message resets; outside it only approved templates go out [S8110].
A hand-off after the window closes needs a template, which is a
release to a real person. Read
[WhatsApp economics](../../frameworks/whatsapp-economics-and-policy.md).

## Choosing

- Rule-based menu: fits 5 to 8 stable questions; fails a vague one.
- Retrieval from the answer bank with a model: fits a wider range;
  needs a weekly review of 30 conversations [judgment].
- Person only: fits clinics, banks and complaints.
- The cost of a platform is the client's to approve. Not run here.

Trap: a bot that loops its menu three times. Failure modes: no
transcript passed; hand-off outside hours with no promise; the bot
answering a complaint.

## Platform rules read on 2026-12-14

- On Instagram, Meta no longer supports the old Handover Protocol:
  businesses were migrated to Conversation Routing, which designates
  which connected app responds to a message [S15055]. A bot plus a
  human inbox is therefore set up as two apps with routing, and the
  transfer back to a person is a routing action, not a flag in the
  bot.
- WhatsApp: free text only inside the 24-hour window, templates
  outside it [S5][S15054]; automation needs a route to a human [S4].
  So a hand-off at 23:00 to the client's person who starts at 09:00 is
  still inside the window; one that waits past 24 hours needs a template,
  written in advance.

## Advanced method: the transcript test

Pick twenty hand-offs. For each, can the person start without asking
anything the customer already said? Count the asked-again items. Any
hand-off with one is a fault in the pass-through fields, not in the
person. Fix fields until the count is zero for three weeks.

## Traps

- A bot that says it is a person.
- Routing configured for one app and a second app answers too.
- A closed-hours hand-off that says "soon".
- A reset of the bot's 24-hour pause on every message.
- A bot reading a health or money word and answering.

## Choosing (additional)

- A client under 30 enquiries a day: a person and an answer bank. Not
  a bot.
- A client with a human inbox and a bot app: Conversation Routing on
  Instagram. Not a flag in the bot [S15055].
- A WhatsApp flow after hours: an approved template. Not free text.
