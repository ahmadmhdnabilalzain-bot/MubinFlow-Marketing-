# Sentence length, word order and readability

Verified: 2026-12-14

Read when a line is correct word by word but heavy to read, when an
author's sentences follow English order, or when a client asks "is it
easy to read?". Gives a measure the agent can run, and says what the
published Arabic readability metric needs that an editor cannot
supply. Neutral address patterns are held in
[gender and address](../../frameworks/gender-and-address.md); this file
does not repeat them.

## Map

- Word order; sentence length; the construct chain; plain-Arabic edits;
  measuring readability; Choosing.

## Word order

Arabic main clauses begin with a verb (verbal sentence) or a noun
(nominal sentence); both are normal. English order (subject, verb,
object, then a long adverbial) carried into Arabic reads as translated.

- Rule: lead with the verb when the action is the news (`أطلقت الشركة
  خدمة جديدة`); lead with the noun when it is the topic (`الخدمة
  الجديدة متاحة الآن`).
- With a verb first, the verb is singular even for a plural subject:
  `حضر المهندسون`, not `حضروا المهندسون`. With the subject first the
  verb agrees: `المهندسون حضروا`. [judgment: standard grammar]
- Move a long adverbial ("after a review of all branches in the
  region") after the verb or into its own sentence.
- Starting point: read the line aloud once in the head; where the voice
  has to wait for the verb, the order is English.
- Depart when the news style of the Gulf press leads with the noun and
  the brand's sheet says so; subject-first headlines are attested and a
  level 5 note at most.
- Trap: moving words to make the line "more Arabic" and breaking the
  sense of a legal clause where the order carries scope.

## Sentence length

There is no published word limit for Arabic web copy that this pack
holds. The method is local, and the numbers below are a starting point
[judgment], not a rule:

1. Split the piece into sentences at `.` `؟` `!` and a line break.
2. Count words in each (spaces).
3. Report the median and the longest three.
4. A sentence over 35 words in web copy, or over 25 in a notice that
   people read on a phone, is a candidate for splitting. The count is
   a prompt to look, not a finding.

Why a measure and not a limit: a legal sentence that lists conditions
may need to stay one sentence; a caption that runs to 40 words rarely
does. Compare with the client's own best-performing published copy,
not with an outside figure. Run: `wc -w` on the file and the sentence
split above; the pack gives no script for this because the count is
trivial and the judgement is the work.

Trap: splitting at every `و`. A chain `...، و...، و...` is not the
length problem; the problem is subordination (`الذي`، `التي`) stacked
three deep.

## The construct chain

`خدمة تحليل بيانات عملاء الشركة` stacks four nouns. Each is correct; the
reader loses the head. Rule: a chain of three or more nouns in
construct is split with `ل`, `من`, `في` or a verb [judgment]:
`خدمة لتحليل بيانات عملاء الشركة`. Starting point: count nouns before
the first verb or preposition. Depart for fixed terms (`وزارة الاقتصاد
والسياحة`) and product names. Trap: a preposition that adds a meaning
the chain did not have; test the split against the English.

## Plain-Arabic edits

Edits that make text easier without making it casual [judgment]:

- Verb for noun: `يمكنك التسجيل` for `إمكانية التسجيل متاحة لكم`.
- One idea per sentence in a notice; the condition after the action.
- Concrete noun for abstract: `ادفع` for `القيام بعملية الدفع`; the
  frame `قم بـ` + masdar is the calque the machine file lists.
- Terms the reader knows; keep the English term only where the product
  shows it on the screen.
- Same word for the same thing through the piece; the term base rules.

Why not simply shorten: dropping the condition drops the meaning; a
shorter line that changes a legal or price statement is level 2.

## Measuring readability

The published Arabic metric, OSMAN, adapts Flesch and Fog to Arabic. It
counts short, long and stress syllables, so it needs a diacritised text;
its authors added marks with an open-source tool before scoring, and
tested it against 73,000 parallel sentences of English and Arabic UN
documents [S10008]. Consequences for the editor:

- The agent cannot score a client's page with OSMAN without a reliable
  diacritiser. Auto-diacritised text carries its own errors; scoring
  that text measures the tool as much as the page. Not run here.
- What the agent can do from the plain text: the median and longest
  sentence, the average word length in letters, and the share of words
  that open with a connector. Use these only to compare two versions
  of the same text, or the same client over time.
- Never state a reading grade for Arabic in a report. Say "median 19
  words, longest 52; the split version: median 14, longest 31".

Method: rule, compare before and after on the same text; starting
point, the three numbers above; depart when the text is verse, a legal
clause or a list; trap, reporting a number as a score of quality.

## Choosing: how to handle a heavy line

- A line that is correct but long: split, then re-read. Why not
  rewrite: the author's voice and the legal order stay.
- An English-order line: recast with the verb first. Why not leave: it
  reads translated; see
  [machine and translated](../../frameworks/machine-and-translated-arabic.md).
- A long list of conditions: keep as one sentence, add bullet breaks.
  Why not split into sentences: it detaches a condition from its rule.
- A client asking for a score: give the three counts with the method.
  Why not OSMAN: it needs diacritics the editor cannot supply
  reliably.

Fits: web copy, notices, apps, letters. Does not fit: poetry and
slogans, where length is chosen. Why not ask a few people instead: their
view passes nothing, and the Arabic gate (4me) decides; see
[samples and panels](../../frameworks/samples-and-panels.md).
