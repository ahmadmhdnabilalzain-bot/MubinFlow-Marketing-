# Comment coding at volume

Use when a month brings more than about 300 comments or messages and
the client wants to know what people say, not just that they said it.
Not for a single crisis hour; use the
[run sheet](../../frameworks/incident-run-sheet.md).

Decision rule: code against a written code book, two coders on a
50-item sample, kappa of 0.6 or more before the full set is coded;
below it, fix the code book, not the coders [judgment].

Map: code book from "Code book"; sample from "Sample"; check from
"Agreement"; method choice from "Choosing".

## Code book

One page. Per code: name, one-line meaning, two examples (Arabic and
English), one near-miss. Starting codes: question, complaint, praise,
purchase intent, suggestion, spam, abuse, other. Add a second layer for
topic (price, staff, delivery, product) and one for language. A comment
can have one intent and several topics. Re-use the
[intent classes](../../frameworks/intent-classes.md); do not invent a
second list.

## Sample

Take 50 items at random, not the latest 50, across channels. Two
coders code them blind. Sample size smaller than 50 proves little.

## Agreement

Run `node scripts/coding-agreement.mjs sample.json`. It gives percent
agreement and Cohen's kappa and names the label pairs that confuse.
Own run on 2026-12-14: 60 items half-disagreeing returned kappa below
0.6 and named complaint/question as the confusion; see the test.
Fix the pair in the code book with a new near-miss, recode that pair.

## Reading the result

Report shares with counts, per topic and per week, and the three
quotes that best show each top code (anonymised, per
[personal data](../../frameworks/personal-data-in-a-crisis.md)).
Spot-check automated coding: draw 30 items per code and count wrong;
if over 10 percent [judgment], stop automating that code.

## Choosing

- Manual coding fits under 500 items a month.
- Model-assisted coding fits more, with the spot-check above.
- Sentiment scores alone fit nothing: sarcasm and mixed Arabic and
  English defeat them; see
  [value narrative](value-narrative-and-spot-checks.md).

Trap: coding the loudest 20 comments. Failure modes: no code book;
one coder; a kappa never computed; shares without counts.
