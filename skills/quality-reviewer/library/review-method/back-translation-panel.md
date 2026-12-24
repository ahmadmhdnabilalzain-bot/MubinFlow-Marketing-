# Back-translation and the reader panel

Read when a line, a script or a page exists in two languages and the
question is whether the Arabic says what the English says and reads like
Arabic. Two tests answer two questions: back-translation tests meaning,
the reader panel tests fluency and tone. Neither alone is enough.
Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [unverified] not read. Nothing
here needed a run; no translation tool was installed or claimed.

## What was read and not read

- The published translation practice for questionnaires (forward
  translation, reconciliation, blind back-translation, review, cognitive
  debriefing with target readers) was searched for; the ISPOR and WHO
  pages refused this reader and the search tool's credit ran out. The
  steps below follow that known pattern and are [judgment], not a copy of
  any source [unverified].
- The agency's own measurement of panels is in the shared measurement
  pack ([intervals](../../../measurement/intervals.md)).

## 1. What each test can and cannot see

- Back-translation catches meaning drift: an added claim, a dropped
  number, a changed condition, a wrong word that means something else.
- It cannot see a stiff or unnatural line. A word-for-word Arabic line
  back-translates perfectly into the English it copied, and still reads
  as a translation. This is the commonest false pass [judgment].
- A reader panel catches stiffness, a wrong register, an unclear line, a
  tone that reads as rude or cold. It cannot see a dropped legal condition
  the readers never saw in the English.
Use both; the second after the first.

## 2. The back-translation method

Rule: the back-translator never sees the original.

1. Take the signed English (or the signed Arabic, if that was the source)
   as the source text, with its brief line ids.
2. A forward version is made by one translator or system.
3. A second translator, or a system in a fresh context that holds only the
   forward text, translates it back into the source language. Done when
   the back-translator has not seen the source in any form (a model that
   made the forward version and sees it in context will repair the
   back version toward it).
4. Compare source and back-version line by line. Score each line (below).
5. Review each line scored shifted or wrong with the forward translator and
   a third reader; reconcile to one forward text; run the back-translation
   again on changed lines only.

Score per line [judgment]:
- 2 equal: same meaning, same number, same condition.
- 1 shifted: nuance, emphasis or scope moved (a "guarantee" became a
  "promise"; "from AED 58" lost "from").
- 0 wrong: a number, name, condition or claim is changed, dropped or
  added.
A single 0 on a price, a name, a date, a phone number, a legal or
regulator line, or a claim is a critical return; the rest follow the
tier rules ([severity](../../frameworks/severity-and-the-budget.md)).

Depart when: the line is a slogan or a transcreation; a faithful
back-translation is the wrong test. Compare against the transcreation
brief (what the line must do) and use the panel only
([brief traceability](brief-traceability.md)).

Trap: reading the back-translation as a fluency check. "The back-
translation reads well" says the English read well.

## 3. The reader panel

Who: the blind reader panel of
automated review (`docs/standards/automated-review.md`):
three model readers who read every word apart from each other and see
only the piece, its audience and channel. No person reads or checks
Arabic.

1. The Arabic editor reader: spelling, grammar, brand sheet.
2. The Gulf reader: register, dialect, address, sensitivity.
3. A back-translation reader that sees only the Arabic and writes the
   English meaning; a fourth call compares it with the brief's intent
   and marks drift.

Rule of reading:
- This read passes only when all three pass and there is no drift. It
  is an extra read: Arabic is served only after the Arabic gate with the
  Opus second check (4me, 4mn).
- Any `failed` or `unsure` goes back to the writer: at most 2 rewrite
  rounds, then the piece is refused with the findings.
- Readers' suggested rewrites are material for the writer, never the
  fix itself.

What the panel can say: three clean passes support "no common fault
found" and not "the line is fine for the market" [judgment]. The
readers are models: say so in the record.

## 4. The record

Write per line: source id, forward text, back text, score, panel marks,
decision (keep, change, reconcile) and the changed text with the score of
its re-test. Keep the readers' findings and the back-translation; they are
the evidence that the line was understood.

## 5. Choosing

- **Legal, price, health or regulator lines in two languages:**
  back-translation by an independent second translator, a full score of
  every line, and the panel. The cost of a 0 is high.
- **A campaign line or tagline:** panel first (tone and feel), then a
  back-translation of the idea in one sentence, not word for word.
- **A page of body copy:** a sample by the plan, back-translation on the
  numbers, names and claims in full, a panel read on the opening and the
  call to action.
- **A caption or a story with a one-day life:** the lint and the panel,
  which runs in minutes.
- **A line in one language only, with no source text:** no back-
  translation; a panel and a register read
  ([register rubric](gulf-register-rubric.md)).
- Rejected here: a bilingual colleague's "it sounds fine". It is one
  reader, who knows the source and reads what they expect to see.
