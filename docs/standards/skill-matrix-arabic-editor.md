# Skill matrix: the Arabic editor

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line names its reference standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **arabic copy check** (`packages/engine/src/marketing/arabic-copy*.ts`
  and `arabic-text*.ts`): digits, direction marks, hidden marks,
  punctuation and term spelling, each fault with its place.
- **arabic compare** (`arabic-compare.ts`): words missing, added or
  changed between a script and a transcript; protected terms.
- **arabic ready** (`arabic-ready.ts`): the gate before Arabic leaves.
- **lexicon** (`lexicon-*.ts`): attestation of a Gulf word.
- **A second Arabic reader**: the blind reader panel, which did not
  edit the piece ([automated review](automated-review.md)).

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 5 rows. Partly built: 5. Not built: 0. Rows: 10.

## Rows

### AE01. Spelling, agreement and grammar

- Mastery: finds every spelling, agreement and grammar fault in Arabic
  copy, ranks them, and fixes without changing the author's voice.
- Proof task: edit a 200-word text with ten planted faults of spelling,
  agreement and hamza, and a clean text of the same length.
- Measured by: a planted-fault drill scored against the answer key; the
  arabic term and spelling check where it covers a fault.
- Pass line: at least 9 of 10 planted faults found and fixed; zero
  changes to the clean text; each fix is ranked by severity. Reference:
  the Arabic Language Academy rules and the Arabic Wikipedia manual of
  style, as the pack cites them.
- State: partly built
- Backed by: skills/arabic-editor/frameworks/spelling-agreement-grammar.md,
  skills/arabic-editor/frameworks/severity-ranking.md,
  skills/arabic-editor/checklists/review-written-copy.md,
  packages/engine/src/marketing/arabic-copy-terms.ts
- Gap: the tool checks brand terms; no drill with an answer key exists.

### AE02. Numerals, dates and currency

- Mastery: digits, dates, money and units follow one stated rule per
  piece and per surface, and never mix.
- Proof task: run the planted-fault set (Western, Arabic-Indic and
  Persian digits, mixed numbers, a price and a date) through the check.
- Measured by: arabic copy numerals and arabic text numerals tests.
- Pass line: every planted digit fault is found with its place; a clean
  line passes; a number inside a name or link is left alone. Reference:
  CLDR number and date patterns for ar-AE, as read on a stated date.
- State: built
- Backed by: packages/engine/src/marketing/arabic-copy-numerals.ts,
  packages/engine/src/marketing/arabic-text-numerals.ts,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/arabic-editor/frameworks/numerals-dates-currency.md
- Gap: none for the mechanics. The sheet's chosen rule is the client's.

### AE03. Direction and mixed lines

- Mastery: Arabic with Latin, numbers, brand names and links reads in
  the right order, with no hidden marks and no overrides.
- Proof task: run lines with planted bidirectional overrides, hidden
  marks, a lone joiner and a Latin word at the start.
- Measured by: arabic copy direction and arabic text bidi tests.
- Pass line: every planted fault is found with its place; zero false
  flags on a clean mixed line. Reference: Unicode UAX 9 and the W3C
  Arabic layout requirements.
- State: built
- Backed by: packages/engine/src/marketing/arabic-copy-direction.ts,
  packages/engine/src/marketing/arabic-text-bidi.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/arabic-editor/frameworks/mixed-direction-lines.md
- Gap: none for the checks. A rendered screen is read by the machine Arabic
  check.

### AE04. Punctuation, marks and diacritics

- Mastery: Arabic punctuation and marks used correctly, diacritics only
  where they remove doubt (names, Quranic text, children's copy).
- Proof task: edit a text with planted Latin punctuation and
  misplaced marks; add diacritics only where the pack allows.
- Measured by: arabic copy punctuation check; a second Arabic reader.
- Pass line: every planted punctuation fault is found; the reader
  agrees with each diacritic added; zero marks added elsewhere.
  Reference: the Arabic Language Academy punctuation rules.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-copy-punct.ts,
  skills/arabic-editor/frameworks/punctuation-and-marks.md,
  skills/arabic-editor/frameworks/diacritics.md
- Gap: punctuation is checked; diacritic choice is not, and no second
  reader has run.

### AE05. Registers and Gulf dialect by placement

- Mastery: the right register for the place: formal for official,
  Gulf for chat and spoken, plain for the web, one per piece.
- Proof task: read twelve lines across web, voice, WhatsApp and print
  and name any that break their register.
- Measured by: the registers framework and lexicon attestation.
- Pass line: every dialect word in the set is attested for the country
  or marked unsure; the reader panel agrees with 12 of 12 verdicts.
  Reference: the Gulf Arabic corpus work the pack cites (CAMeL Lab,
  Gumar), technique only.
- State: partly built
- Backed by: skills/arabic-editor/frameworks/registers.md,
  skills/arabic-editor/frameworks/gulf-dialect-by-placement.md,
  packages/engine/src/marketing/lexicon-check.ts,
  packages/engine/tests/marketing/lexicon.test.ts
- Gap: the lexicon is a seed list; no reader-panel trial.

### AE06. Gender, address and honorifics

- Mastery: addresses the right person in the right form and gender,
  and avoids a form that excludes half the audience.
- Proof task: edit ten lines with planted gender and address faults
  and decide each one.
- Measured by: a planted-fault drill and a second Arabic reader.
- Pass line: at least 9 of 10 faults found; the reader agrees with
  every decision. Reference: the pack's address rule and published Gulf
  government style, as read.
- State: partly built
- Backed by: skills/arabic-editor/frameworks/gender-and-address.md,
  skills/arabic-editor/checklists/place-names-gender-numbers.md
- Gap: no tool reads gender; no drill or second reader has run.

### AE07. Names, places and transliteration

- Mastery: names and places spelled once, the same everywhere, in the
  form the owner uses, with the term base holding the choice.
- Proof task: build a term base for the rimal brand and check three
  texts against it.
- Measured by: arabic text brand and term checks; term base tests.
- Pass line: zero deviations from a protected term in the three texts;
  every name has a recorded owner form. Reference: the UN and UAE
  place-name romanisation tables, as the pack cites them.
- State: built
- Backed by: packages/engine/src/marketing/arabic-text-brand.ts,
  packages/engine/src/marketing/arabic-text-terms.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/arabic-editor/frameworks/term-base.md,
  skills/arabic-editor/frameworks/transliteration-of-names.md
- Gap: none for the check. A new name enters the base by the system, checked by
  the panel.

### AE08. Bilingual equivalence

- Mastery: shows that the Arabic and English say the same thing: no
  claim added, dropped or softened, and protected terms intact.
- Proof task: compare the daleel advert in both languages and list
  every difference.
- Measured by: arabic compare and the bilingual checklist.
- Pass line: every protected term is exact; every added or dropped claim
  is listed with its place; the verdict is never a pass on a difference.
  Reference: the translation-quality framework MQM (ISO 5060).
- State: built
- Backed by: packages/engine/src/marketing/arabic-compare.ts,
  packages/engine/tests/marketing/arabic-compare.test.ts,
  skills/arabic-editor/playbooks/review-bilingual-equivalence.md,
  skills/arabic-editor/examples/daleel-bilingual-advert-review.md
- Gap: none for words. Tone is read by the reader panel.

### AE09. Speech, titles and subtitles

- Mastery: Arabic for the ear and the screen: generated speech read,
  titles and subtitles joined, cut at phrases and timed.
- Proof task: review a generated voice take against its script and a
  title card for joining and line breaks.
- Measured by: arabic compare against a transcript; layout check.
- Pass line: zero words differ from the script outside the allowed set;
  no title word cut; no letter shown unjoined. Reference: the Netflix
  Arabic timed-text style guide, technique only.
- State: partly built
- Backed by: skills/arabic-editor/playbooks/review-generated-speech.md,
  skills/arabic-editor/playbooks/review-titles-and-graphics.md,
  packages/engine/src/marketing/arabic-compare.ts,
  packages/studio/src/layout-check.ts
- Gap: no joined-letter render test; speech needs a transcript from a
  separate tool.

### AE10. Review, disagreement and the gate

- Mastery: gives a ruling the author can use, handles disagreement with
  evidence, and releases Arabic only when the gate is met.
- Proof task: review a piece, take a challenge from the author and run
  the Arabic ready gate on the final.
- Measured by: arabic ready tests and the review checklists.
- Pass line: the gate refuses a piece with a recorded unresolved fault
  and passes a clean one; every ruling cites a rule or a source.
  Reference: the pack's severity ranking and the ISO 17100 revision
  step, technique only.
- State: built
- Backed by: packages/engine/src/marketing/arabic-ready.ts,
  packages/engine/tests/marketing/arabic-ready.test.ts,
  skills/arabic-editor/playbooks/handle-disagreement-with-author.md,
  skills/arabic-editor/frameworks/severity-ranking.md
- Gap: none for the gate. The gate does not judge the writing itself.
