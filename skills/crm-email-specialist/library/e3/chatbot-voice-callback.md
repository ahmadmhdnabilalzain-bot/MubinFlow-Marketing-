# Chatbot design, voice and callback

Verified: 2026-12-14

Read when a client wants a WhatsApp or web bot, a call button, or
"call me back" in a flow. The scope rules (what a bot may answer
alone, clinic limits, failure modes) are in
[chatbots and AI replies](../../frameworks/chatbots-ai-replies.md);
this file is the design method: the conversation map, the buttons,
the hand-over, the callback and the voice case.

## When to use, and when not

Use to design a bot or a callback path and to test it. Do not use to
decide wording of a legal, medical or financial answer: that goes to the
client's named reviewer ([compliance](../../../compliance/SKILL.md)).

## 1. Design the conversation as a map

1. **List the five to eight reasons people message** from the client's own
   inbox: hours, price, booking, order status, complaint, document.
   Rank by count. Done when the list comes from 100 real messages.
2. **One intent per branch**, each ending in one of: answered from the
   approved list, booked, captured for a person, or handed over.
3. **Use buttons for choices, text for detail.** WhatsApp reply buttons:
   up to three, label 20 characters, body 1,024 [S10105]. More than
   three options means a list or a second step, not a long label. Labels
   in both languages need their own length check (Arabic often
   fits fewer words in 20 characters).
4. **First message**: say it is automated, say what it can do, offer a
   person ([chatbots](../../frameworks/chatbots-ai-replies.md) rule 1 and 3).
5. **Capture the minimum**: name, need, preferred time, preferred language
   ([language preference](language-preference.md)). No ID or passport
   copies; no health or finance detail.
6. **Time-boxed state**: a conversation left open for 24 hours closes with
   a summary to a person; the WhatsApp window rules in
   [WhatsApp marketing](../../playbooks/whatsapp-marketing.md) govern when
   a template is needed to re-open.
7. **Fallback twice, then a person**: two misunderstood messages
   trigger the hand-over, not a third try.

## 2. Hand-over

- Triggers: the word for "agent" in either language, a complaint, an
  emotional or safety word, a price not on the list, a legal or
  medical question, a second fallback, a request for a call.
- The hand-over message tells the person the expected reply time the
  team can meet, and the bot writes a summary to the CRM contact so the
  agent does not ask again.
- Out of hours: promise the next opening, not "soon".
- Test: 30 questions, 10 of them traps, give no invented price,
  promise or diagnosis ([chatbots](../../frameworks/chatbots-ai-replies.md)).

## 3. Callback ("call me back")

A callback is a call; it is governed as a call.

1. **The request is the consent for that call only**: the person asked
   through a channel, a time and a number. Store the request, its date,
   the number and the window they chose. It does not make the number
   a marketing contact.
2. **Call inside the 09:00 to 18:00 window** and in the window the person
   chose; Resolution 56 limits marketing calls to those hours, bars
   calling back after a refusal and caps unanswered call-backs
   ([electronic marketing](../../../compliance/electronic-marketing.md)
   section 2). Whether a requested service callback counts as a marketing
   call is not settled in sources read; treat sales callbacks as calls
   under the rule and ask the client's adviser [judgment].
3. **Use the company's registered number** only; never a staff
   member's own SIM.
4. **One attempt, one retry, then a message**: if unanswered, send a
   service message offering two slots; do not keep dialling.
5. **Log** the request, the attempt times, the outcome and the person who
   called, in the CRM within the day.
6. **Screen against the Do Not Call register** for any promotional call;
   how a client gets access is unconfirmed, so the client confirms in
   writing ([electronic marketing](../../../compliance/electronic-marketing.md)
   section 3).

## 4. Voice on WhatsApp and the phone

- The WhatsApp Calling API lets a business receive calls on the Cloud API
  number; calls the customer starts are not charged by Meta, and
  calls the business starts are billed apart and need the person's call
  permission; the number needs a daily messaging limit of at least
  2,000 unique recipients [S10103][S10104]. The UAE is not on the
  excluded list for business-initiated calling on the page read; whether
  calls connect on UAE consumer networks was not read here, so test on
  the day with two real phones [unverified].
- A "Call on WhatsApp" button on a reminder (appointment, delivery) lets
  the customer reschedule by voice [S10103].
- A phone line with an automated menu is a different build (a telephony
  provider, paid, needs the managing-director agent); recommend it only where
  callers are
  older, mobile data is weak, or the task is urgent [judgment].
- Recording a call needs the notice at the start (Resolution 56 Art
  4(7), [S31]).

## 5. Test before go-live

1. Every branch from the map is walked in both languages.
2. Each button label fits; each text renders in RTL
   ([RTL email](../g6/rtl-email-build.md) rules apply to messages too).
3. The trap list passes; the hand-over triggers fire; the CRM log is
   written; the out-of-hours path replies with a real time.
4. The client's own person reads a sample of 20 a week at launch,
   then 10 [judgment] ([chatbots](../../frameworks/chatbots-ai-replies.md)).

## Choosing

- **Reply buttons plus a short tree** fit booking, hours, status:
  six or fewer intents, approved answers. Not for open advice.
- **A free-text AI answer from an approved knowledge list** fits a client
  with many FAQs and a reader to review samples. Not for pricing,
  health, legal or complaints: those go to a person.
- **A human-only inbox with canned replies** fits a client under about
  20 chats a day; a bot adds cost and risk for little saving.
- **Callback request** fits sales and bookings with a dispatcher.
  Not for a client with no one to call within the window.
- **WhatsApp calling** fits an existing WhatsApp-first client with a
  Cloud API number and the call permission; **a phone menu** fits
  voice-first sectors. Why not both by default: each needs staff.

## Not run here

No WhatsApp Cloud API number, bot platform or telephony provider was
available, so no conversation or call was run. A WhatsApp Cloud API
number and any phone-menu service are paid or need an account: needs
the owner. The limits quoted come from the Meta pages read on 2026-12-14.

## Quality gate

Pass when: the map comes from 100 real messages; every branch ends in
one of four outcomes; buttons fit the limits; the hand-over triggers
and summary work; callback records, window and number rules are set;
the trap test passes in both languages; a reader and a named owner
exist.
