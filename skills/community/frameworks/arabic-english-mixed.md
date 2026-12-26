# Arabic, English and mixed writing in replies

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use when choosing the language of a reply, when a comment mixes scripts,
and when a draft in Arabic needs a second reader. The Arabic Editor
owns Arabic quality; this file says what you decide before asking.

## Choosing the language

1. Reply in the language the person led with. A comment that starts in
   Arabic and quotes an English product name is an Arabic comment.
2. Arabic in Latin letters (Arabizi: "shukran", "kam el se3r", "wallah
   shame on u"): class first, then language. Script only picks the
   language of a reply the class allows.
   - Criticism or sarcasm in Latin letters is left with no reply, as in
     any script.
   - Routine (a greeting, hours, price, place, thanks) with an approved
     Arabic line for it: reply in Arabic script from that line if the
     brand sheet allows, otherwise in English.
   - Sensitive and needing an answer (a complaint, health, safety,
     money, law, a question about religion) or the meaning unclear:
     reply in Arabic script with the editor-approved holding line for
     the class from [holding lines](holding-lines.md), with a phone
     offer. The full reply follows the Arabic Editor's read. Never an
     English-only line as the default for the unknown, and no Arabic
     drafted from the comment, because the spelling hides the words.
     Never copy their spelling back.
   [religion and our own error](religion-and-our-own-error.md) applies
   this rule. Worked case:
   [a refund complaint](../examples/arabizi-refund-complaint.md).
3. Both languages in one sentence: answer in the person's first
   language and keep brand and product names in their own script.
4. A language outside the rules (Urdu, Hindi, Tagalog, Russian,
   Mandarin): reply once in English with a line that offers a phone
   call, and mark the item for the machine Arabic check and the Arabic gate
   (4me). Do
   not machine-translate a complaint, and do not guess the meaning.
5. Where the client's rules cover both, a public question many will
   read may get both: put
   Arabic and English in two paragraphs, never one line, so punctuation
   and direction do not break.

## Writing rules for the line

- One language per paragraph. A number or a Latin name inside Arabic
  text keeps its place; check how it renders on a phone before you send.
- Names: write a person's name the way they wrote it; do not
  re-transliterate. Address by "أستاذ/ة" or first name as the brand
  sheet sets.
- Form of address, a rule in order:
  1. Evidence in the person's own words (an adjective, a verb ending,
     a self-reference): reply in that form.
  2. Nothing shows it: the neutral plural ("شكراً لتواصلكم").
  3. A handle, an avatar or a name never counts; when it disagrees
     with the words, the words win.
  The person has told you; ignoring it reads as not having read the
  comment.

| Signal in their words | Reply form |
|---|---|
| "أنا سعيدة" (I am happy, f.) | "شكراً لكِ" (thank you, f.) |
| "أنا منزعج" (I am upset, m.) | "نعتذر منك" (we apologise to you) |
| "وصلني الطلب" (no marker) | "شكراً لتواصلكم" (neutral plural) |

Written by this rule [judgment]; run the automated Arabic check
(the gate runs `skills/arabic-editor/scripts/text-hygiene.mjs`
and `dialect-markers.mjs`; steps in
`skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
; no
native check is claimed.
- Numbers, dates, money: follow the brand sheet (Western or Eastern
  digits; "AED 120" or "١٢٠ درهماً"); one style per reply.
- Religious phrases: reply to "رمضان كريم" with "الله أكرم"; to "جزاك
  الله خيراً" with "وإياكم". Do not use a religious phrase to soften a
  refusal or a complaint answer.
- Dialect: a Gulf phrase from the customer is welcome to read, but
  reply in the brand register; mirror warmth, not dialect words.
- Sarcasm, irony and a religious joke: read as the automated check;
  never reply with a joke.

## Who reads the Arabic

When the client asks who reads the Arabic, say it plainly: the Arabic
gate (4me) reads it. No person does, and none
is claimed. Do not claim a native reader, and do not invite the client
to add a reader or make a named person's release a language gate.
The client's authorised user still releases the content that needs
release (a complaint reply, a health line); that is a release, not a
language check.

1. Name the two readers: the Arabic Editor agent, then the automated
   check. Done when the answer says "no person" in so many words.
2. Say what follows: Arabic marked unreviewed is a draft, never a post;
   an unreviewed complaint reply is never sent; the approved holding
   line goes in the meantime.
3. If the client wants a person to read, say that this is the client's
   own choice outside the agency's claim; nothing here depends on it.

## Machine and translated Arabic

A reply that went through a translator is unsafe for a complaint, a
medical line or a promise. Draft it in Arabic from the meaning; if you
cannot, hold the Arabic and send an English holding line with a phone
route. The Arabic Editor's `arabic-brand-sheet` sets the register and
the words to avoid.

## When the automated check is not enough

The Arabic Editor works at any hour, so nothing waits for a duty start;
a reply that needs release waits only for the client. Keep, in
`community-rules`, holding lines in Arabic and English that the Arabic
Editor has already approved (the harm named in a slot, a person, a time).
Send one inside the window while the full reply waits for release; log
both times. Never send an unreviewed Arabic complaint reply to save the
clock. The same holds for a statement: Arabic marked unreviewed is a
draft, never a post (see the incident run sheet, rule 10).

## When the standard move is wrong

- "Reply in English, everyone reads it": a large share of UAE nationals
  and Arab residents read Arabic first; an English-only reply to an
  Arabic complaint signals that the page does not listen.
- Mirroring dialect: a corporate page that answers in slang reads as
  mockery to some and as desperate to others.

## Worked mini-example

Comment (Rimal): "السلام عليكم، وصلني الطلب ناقص كيس." Reply: "وعليكم
السلام ورحمة الله. نعتذر عن ذلك. سيتواصل معكم عمر من فريق التوصيل اليوم
لمتابعة موضوع الكيس الناقص." Gloss: peace be upon you; we apologise;
Omar from the delivery team will contact you today to follow up the
missing bag. Names the harm, a person and a time; offers no refund or
replacement the client has not released.

## Failure modes

- Wrong gender or address in an Arabic reply: it is noticed and quoted.
- An English template under an Arabic complaint.
- A line of both languages: direction marks break the punctuation.
