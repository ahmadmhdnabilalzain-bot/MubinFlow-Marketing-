# Review replies and community text

## Trigger

`community-rules` carries Arabic (reply templates, house rules, a
pinned comment, a welcome message) or the social media manager
drafts Arabic replies to comments, messages or reviews.

## Inputs

- `community-rules`: tone, what the agency may answer alone, what it
  must hold or answer with a holding line.
- The customer's message, in Arabic or English, and the draft reply.
- The Arabic brand sheet (`arabic-brand-sheet`).

## Steps

1. **Read the customer first.** Say in one line what the customer
   wrote and means: the language, the register, the mood. Done when
   the line is written; where a dialect word, sarcasm or a religious
   phrase makes it unclear, mark it "automated check".
2. **Check the match**: the reply answers in the customer's language and in the
   register the brand sheet gives for that channel, and mirrors the customer's
   meaning and warmth, not their dialect words (no Gulf line that has not passed
   the attested-usage check, see the registers framework). It offers the other
   language in one line. Done when language and register match the sheet and the
   warmth matches the customer.
3. **Check the reply** as written copy (names, numbers, spelling,
   address). Done when the written-copy steps pass for it.
4. **Check the limits**: a complaint, a medical, legal, tax or
   financial question, or an accusation is not answered alone; the
   reply is a holding line or a hold for the client's own channel.
   Done when each such message is flagged.
5. **Check the tone**: no sacred phrase used as filler, no joke in
   reply to anger, no blame. Done when the reply could be shown to
   the customer without blaming them.
6. **Mark each template**: send as is, edit, or hold.

## Decisions

- Customer writes in a variety the reviewer cannot place: do not
  guess; reply in standard Arabic or hold the reply.
- A message that mentions faith, politics or a person's family: hold.
- A template that works in English and is wrong in Arabic (for
  example a gendered thank-you): rewrite the template, not one reply.

## Quality gate

Every reply and template has a decision, and every held item names why.

## Output

A list: item, decision, findings in the severity shape, and the
person to hand to.

## Failure modes

- Replying in standard Arabic to a short Gulf message: it reads cold.
- Answering a complaint in Arabic because the template was approved.
- Reading sarcasm literally.

## Effort

Five minutes per template; one minute per reply; a batch of 20 replies
inside half an hour.
