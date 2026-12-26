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

Apply by reading `scripts/coding-agreement.mjs sample.json`. It gives percent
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

## Reading the agreement figure (method note)

Cohen's kappa is read on a standard scale: below 0.2 slight, 0.2 to
0.4 fair, 0.4 to 0.6 moderate, 0.6 to 0.8 substantial, above 0.8
near-perfect (Landis and Koch, 1977). The rule here (0.6 or more
before full coding) sits at the edge of substantial. For a code with
few examples in the sample, kappa can be low even when percent
agreement is high; look at the pair that confuses, not only the
figure.

## Advanced method: drift check

Re-code ten of last month's items blind each month. If your own
agreement with last month falls below 0.7, the code book has drifted;
fix the near-miss lines and re-run the sample. Never change codes in
the middle of a month's coding.

## Traps

- A latest-50 sample.
- Two coders who talk before coding.
- A second list of codes beside the intent classes.
- Reporting shares with no counts.
- Quoting a comment that identifies a person.

## Choosing (additional)

- Under 300 items a month: read them all, no kappa. Not a coding
  project.
- Over 300: code book, 50-item sample, kappa. Not a keyword count.
- Arabic and English mixed: one code book, two languages of
  examples. Not two books.
