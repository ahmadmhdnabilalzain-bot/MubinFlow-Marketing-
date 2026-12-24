# Playbook: answer questions

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A comment or message that asks for a fact: hours, place, delivery,
price from the public list, ingredients, how a service works.

## Inputs

The dated FAQ (every line has its date and its owner), the public price
list, `brand-guidelines` and `arabic-brand-sheet`, `community-rules`.

## Steps

1. Classify: fact question, price question, or something harder in
   disguise (health, law, a quote). Done when the class is logged.
2. Find the answer in the FAQ. If the line is missing or older than
   90 days [judgment], hold with a line and pass it up; do not answer from
   memory. Done when you hold a dated line or the item is logged.
3. Check the person's real need: "do you deliver to Al Ain?" may mean
   "by Friday". Answer both parts. Done when the reply covers the
   follow-up they are likely to ask.
4. Write the reply: answer first, then one useful next step (a link,
   a time, a number), then stop. Done when the reply is under 40 words
   in each language [judgment].
5. Public or private: facts anyone may read go public; prices that are
   not on the public list, personal details and anything about their
   case go private. Done when no private detail is in the thread.
6. Send or release by the rules; log with the FAQ line used. Done when
   the log row names it.
7. If three people ask the same thing in a week, add the line to the
   FAQ or the post caption. Done when the idea is on the weekly list.

## Decision points

- Price on a service that is quoted: "from AED" only if the public
  list says it; otherwise "the price depends on the visit; Mariam can
  quote you today", moving to private.
- Competitor comparison: answer facts about the client only; never
  claim better; see the compliance pack on comparative claims.
- Product suitability (pregnancy, allergies, medication): not a fact
  question; refer to [matters of law](../frameworks/matters-of-law.md).
- Question in a language the rules do not cover: English line, give the
  client's phone number, mark for the automated check.

## Quality gate

The reply is true on the day, in the person's language, names one thing
from their message and carries no private detail.

## Output

Reply in the thread, a log row, and a FAQ change request when needed.

## Failure modes

- A stale hour or price quoted by the machine; it is quoted back.
- A link to a page that is not mobile friendly or not in Arabic.
- Over-answering: three paragraphs under a one-line question.

## Effort

Two minutes a question; ten minutes to add a FAQ line with the client.

## Where the answer may live (read 2026-12-14)

- Public answers to facts go in the thread. We do not answer
  WhatsApp chats: give the client's WhatsApp or booking link, and do
  not promise "we will message you".
- A private reply to a comment is allowed once, to the commenter, and
  only within the platform's window [S3]; use it for price and case
  detail, not for facts anyone may read.
- The business profile on Google answers location and hours
  questions; if the FAQ and the profile differ, fix the profile first.

## Advanced method: answer-first, FAQ-feed

Every answer is logged with its FAQ line id. At the weekly review rank
FAQ ids by use; the top five become a pinned comment, a highlight or a
caption line, which removes the question at source. A line used 10
times in a week with no pinned answer is a content gap, sent to the
social manager.

## Traps

- The FAQ date is fresh but the client changed the price yesterday.
- Answering in a language the person did not use.
- A "yes" to delivery without the emirate.
- An answer longer than the question.

## Choosing

- A fact the FAQ holds: answer in public, one next step. Not a DM.
- A price not in the public list: move to private, with a named person.
  Not "from AED" from memory.
- A fact the FAQ lacks: hold with a line that the business will confirm, and
  pass it up as an item. Not guess.
- A question that hides a health or legal matter: the matters-of-law
  route. Not a fact reply.
