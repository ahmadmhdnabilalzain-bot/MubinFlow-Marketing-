# Playbook: DM funnels, keyword triggers and shop questions

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A post or ad says "comment WORD and we send the link", a person asks a
shop question ("price?", "size?", "is it in stock?", "كم السعر؟") in a
comment or message, or the client asks for a funnel on Instagram,
Facebook or WhatsApp. Tools such as ManyChat or a WhatsApp platform run
the flow; this pack writes the spec, a person builds it in the tool,
and the connector sends only what the rules release. The CRM and Email
Specialist owns the flow build and the lead system.

## Live replies come first

A person who writes to the account is answered when the message
arrives, not through a funnel. Read the thread, answer inside the
reply window ([operating principles](../SKILL.md#operating-principles))
from the client-confirmed reply sheet in the language used (formal
Arabic or English), and log it ([live flow](triage-the-shift.md)).
A complaint, refund, health or legal question, a price or offer the
client did not confirm, anger or abuse is not answered: it goes to the
client and the Account Manager. WhatsApp is not answered here. The
funnel below is only for the keyword route.

## Inputs

`community-rules`, the price list and stock facts (client contact), the
platform windows ([reply rules](../frameworks/platform-reply-rules.md)),
[message count design](../frameworks/whatsapp-message-count-design.md),
[WhatsApp economics](../frameworks/whatsapp-economics-and-policy.md),
the compliance pack on electronic marketing and data protection.

## Steps

1. Choose the trigger: a comment keyword, an ad click to a chat, an
   ice-breaker question, a QR code. Done when one trigger is named per
   post and it is printed in the post. [S26]
2. Spec the keyword list: the word in Arabic, English and the
   transliterated form (for example "سعر", "price", "se3r"), spelling
   variants, and what is not a trigger (a question, a complaint). A
   complaint never enters the funnel; it goes to
   [complaints](handle-complaints.md). Done when the list is dated.
3. First step in public: one line under the comment, "sent to your
   messages", so the thread shows an answer. Never put a price or link
   not on the public list in the public line.
4. Private reply, once, inside 7 days of the comment; it must say what
   it is ("automated message") and give a person route. If the person
   does not answer, the funnel stops: the window rule is one message.
   [S3][S24][S25]
5. Link in the DM: one link, the product or booking page, a plain
   price and delivery fact, no urgency claim not on the client's list.
   The page, not the chat, carries terms. Arabic page where consumer
   law needs Arabic. See compliance consumer-protection. [S11]
6. Consent and limits: no message to someone who did not write or
   comment first; opt-out word honoured at once ("stop", "وقف");
   no second message outside the window except on WhatsApp with an
   approved template and recorded opt-in. [S4][S22]
7. Shop questions: answer from the client's dated stock and price
   sheet, only for a price the client confirmed; stock unknown means
   "we are checking, a person replies by [time]"; never guess size,
   ingredient or delivery date. Done when each answer cites a field in
   the sheet.
8. Hand-off: a buying person goes to the booking or checkout route in
   60 minutes in duty hours ([messages to leads](turn-messages-into-leads.md)).
   Fields passed: handle, post, keyword, language, question, time. No
   personal data in the log.
9. Cost cap: on WhatsApp count messages per chat; two business
   messages for a first answer is the target. Done when the funnel's
   cost per chat is computed. [S18][S19]
10. Test before live: an automated run tests every keyword, spelling and the
    opt-out, in both languages, on a test account, and signs the
    spec. Safe stop is written in the spec.

## Decision points

- A keyword is typed by a bot farm: report, pause that post's funnel.
- The offer needs a promotion permit: stop; see compliance
  promotions-and-competitions.
- A health, tax or money question arrives in a shop chat: no answer;
  [matters of law](../frameworks/matters-of-law.md).
- A price, offer or stock the sheet lacks: no answer; hand up.
- A comment-to-DM flow reused for "offers" to the same people: refuse.
- Two comments with the keyword from one person: one funnel only.
- A comment holds the keyword and a complaint ("BEANS arrived stale,
  where is my refund?"): stop the funnel for that thread. Complaint
  words (refund, stale, late, wrong) are excluded from the trigger in
  Arabic, English and transliteration; a match of both goes to a
  person. Public line: "We are sorry about your order; <role> will
  write by <time>", never "sorry it was stale". No refund is promised;
  log it.

## Quality gate

Keyword list in three scripts, one private message, automation stated,
route to a person, opt-out tested, public line without data, cost per
chat known.

## Failure modes

- Funnel fires on a complaint that contains the keyword.
- Link sent after the window closed: the platform refuses it.
- Price in the DM that differs from the page.

## Worked example

Rimal Roastery, reel: "Comment BEANS for the price list". Spec: BEANS,
"بينز", "بيانز"; public line "Sent to your messages"; one private
reply: "This is an automated message from Rimal. Price list: [link].
Reply HELP for a person." Layla approves; the CRM and Email Specialist builds
it; a person tests four spellings and "stop".

## Effort

Spec ninety minutes; weekly funnel review fifteen.
