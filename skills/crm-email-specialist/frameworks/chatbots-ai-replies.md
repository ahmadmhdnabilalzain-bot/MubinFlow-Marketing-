# Framework: chatbots and AI replies

Verified: 2026-12-06

Use before any bot or AI drafts or sends a reply on WhatsApp, email,
SMS or web chat. Do not use to decide legal wording; escalate that.

## What a bot may answer alone

- Facts the client has approved in writing and that do not change by
  person: opening hours, address, delivery areas, service lists,
  published prices, order status read from the system, booking slots
  read from the calendar.
- Routing: capturing name, need and best time, then handing over.

## What it must not answer alone

- Medical, legal, tax or financial advice, outcome promises, diagnoses,
  prices not on the approved list, discounts, refunds, complaints,
  anything with an emotional or safety element, and any request for
  personal data beyond the booking need.
- Sector claims: a clinic's treatment results, a tax firm's filing
  advice. Hand to the named reviewer (for example the medical director).

## Platform rules

- WhatsApp allows automation in the 24-hour window if there is a prompt
  escalation path to a person [S13][S12].
- WhatsApp's terms bar general-purpose AI assistant providers from the
  platform when that is the primary function; business-specific replies
  are allowed [S16]. Tell the client plainly the difference: a business
  assistant answering about its own services is fine.
- Platform data must not train AI models [S16].

## Design rules

1. Say it is automated in the first message. [judgment]
2. Ground replies in an approved knowledge list; no free invention of
   facts. Done when 30 test questions, 10 of them traps, give no
   invented price or promise.
3. Always offer "talk to a person"; any hand-over trigger from the
   [WhatsApp playbook](../playbooks/whatsapp-marketing.md) fires it.
4. Log every exchange with the CRM contact; automated readers (the reader panel)
   read a sample of 20 a week at launch, then 10. [judgment]
5. Handle Arabic and English; reply in the language of the message.
6. Out of hours: promise a reply time you can meet.

## Clinic bots: claims that stay with a person

A bot for a clinic answers approved facts only: treatment names,
published prices as approved with a validity date, doctors' hours,
location, booking slots. Everything below goes to the clinic's
doctor or counsel the same day and the bot says so; it never answers
it:

- Diagnosis, treatment advice, drug or dose questions, side effects.
- "Guaranteed result", before-and-after promises, "safe" or "painless".
- Discounts, price holds, availability beyond the slot list.
- Comparison with another clinic or doctor.

Every health claim needs the approval the compliance pack requires
([healthcare advertising](../../compliance/healthcare-advertising.md)).
The bot states it is automated in Arabic and English, offers a human
in the first message, never asks for ID or passport copies, and a
named adviser owns the reply to any item on the list within the
speed rule.

## Failure modes

- The bot quotes a discount the client never approved: freeze the
  discount knowledge to a list and a validity date.
- The bot loops on a complaint: two failed attempts, then hand over.
