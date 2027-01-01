# Skill matrix: the Arabic editor

Version 3, 2026-12-11 (round 58: a Taught in field per row, from the
pack as it now stands; no state changed, since no tool run changed.
Version 2: re-marked in round 49).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The eight fields (the seven plus **Taught in**: the pack files that
teach the skill, read for judgement; teaching is never proof) and
the meaning of `built` are the same as in `skill-matrix-web.md`: a
row is `built` only if its proof could be run today, with the tool
named, and its pass line read from the output. Knowledge in a pack
alone is at most `partly built`. Each pass line names its reference
standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **arabic copy check** (`packages/engine/src/marketing/arabic-copy*.ts`
  and `arabic-text*.ts`): digits, direction marks, hidden marks,
  punctuation and term spelling, each fault with its place.
- **arabic compare** (`arabic-compare.ts`): words missing, added or
  changed between a script and a transcript; protected terms.
- **arabic ready** (`arabic-ready.ts`): the gate before Arabic leaves.
- **lexicon** (`lexicon-*.ts`): attestation of a Gulf word.
- **The Arabic gate (4me)** (`packages/reader-panel`): three blind model
  readers who did not edit the piece
  ([automated review](automated-review.md)). Built; recorded answers
  only; a live run waits on the key (4eg).
- **arabic-check** (`packages/arabic-check`): render, shaping, OCR
  read-back and page signs. Runs without a key.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 6 rows. Partly built: 8. Not built: 1. Rows: 15.

## Rows

### AE01. Spelling, agreement and grammar

- Mastery: finds every spelling, agreement and grammar fault in Arabic copy,
  ranks them, and fixes without changing the author's voice.
- Proof task: edit a 200-word text with ten planted faults of spelling,
  agreement and hamza, and a clean text of the same length.
- Measured by: a planted-fault drill scored against the answer key; the arabic
  term and spelling check where it covers a fault.
- Pass line: at least 9 of 10 planted faults found and fixed; zero changes to
  the clean text; each fix is ranked by severity. Reference: the Arabic Language
  Academy rules and the Arabic Wikipedia manual of style, as the pack cites
  them.
- State: partly built
- Taught in: frameworks/spelling-agreement-grammar.md,
  frameworks/severity-ranking.md, checklists/review-written-copy.md,
  playbooks/review-written-copy.md
- Backed by: skills/arabic-editor/frameworks/spelling-agreement-grammar.md,
  skills/arabic-editor/frameworks/severity-ranking.md,
  skills/arabic-editor/checklists/review-written-copy.md,
  packages/engine/src/marketing/arabic-copy-terms.ts
- Gap: the tool checks brand terms and listed terms; the editor reader of the
  panel has run on recorded answers only. No drill with an answer key exists.

### AE02. Numerals, dates and currency

- Mastery: digits, dates, money and units follow one stated rule per piece and
  per surface, and never mix.
- Proof task: run the planted-fault set (Western, Arabic-Indic and Persian
  digits, mixed numbers, a price and a date) through the check.
- Measured by: arabic copy numerals and arabic text numerals tests.
- Pass line: every planted digit fault is found with its place; a clean line
  passes; a number inside a name or link is left alone. Reference: CLDR number
  and date patterns for ar-AE, as read on a stated date.
- State: partly built
- Taught in: frameworks/numerals-dates-currency.md, uae.md
- Backed by: packages/engine/src/marketing/arabic-text-numerals.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  packages/arabic-check/src/rules.ts,
  packages/arabic-check/tests/rules.test.ts,
  skills/arabic-editor/frameworks/numerals-dates-currency.md,
  tools/gates/text-hygiene.mjs
- Gap: The sheet's chosen rule is the client's. Re-run 2026-12-11: engine and
  arabic-check tests pass. In place of arabic-copy-numerals.ts:
  text-hygiene.mjs does digits and text hygiene. Removed, as no flow called
  it: arabic-copy.test.ts.

### AE03. Direction and mixed lines

- Mastery: Arabic with Latin, numbers, brand names and links reads in the right
  order, with no hidden marks and no overrides.
- Proof task: run lines with planted bidirectional overrides, hidden marks, a
  lone joiner and a Latin word at the start.
- Measured by: arabic copy direction and arabic text bidi tests.
- Pass line: every planted fault is found with its place; zero false flags on a
  clean mixed line. Reference: Unicode UAX 9 and the W3C Arabic layout
  requirements.
- State: built
- Taught in: frameworks/mixed-direction-lines.md,
  frameworks/punctuation-and-marks.md
- Backed by: packages/engine/src/marketing/arabic-copy-direction.ts,
  packages/engine/src/marketing/arabic-text-bidi.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  packages/arabic-check/src/page.ts,
  packages/arabic-check/tests/page.test.ts,
  skills/arabic-editor/frameworks/mixed-direction-lines.md
- Gap: none for the checks. A rendered page is read by arabic-check (lang, dir,
  loaded face, Arabic as an image); its tests pass.

### AE04. Punctuation, marks and diacritics

- Mastery: Arabic punctuation and marks used correctly, diacritics only where
  they remove doubt (names, Quranic text, children's copy).
- Proof task: edit a text with planted Latin punctuation and misplaced marks;
  add diacritics only where the pack allows.
- Measured by: arabic copy punctuation check; a second Arabic reader.
- Pass line: every planted punctuation fault is found; the reader agrees with
  each diacritic added; zero marks added elsewhere. Reference: the Arabic
  Language Academy punctuation rules.
- State: partly built
- Taught in: frameworks/punctuation-and-marks.md, frameworks/diacritics.md
- Backed by: skills/arabic-editor/frameworks/punctuation-and-marks.md,
  skills/arabic-editor/frameworks/diacritics.md, tools/gates/text-hygiene.mjs
- Gap: punctuation is checked (arabic-copy-punct and arabic-check rules);
  diacritic choice is not checked, and the second reader has run on recorded
  answers only. In place of arabic-copy-punct.ts: text-hygiene.mjs does digits
  and text hygiene.

### AE05. Registers and Gulf dialect by placement

- Mastery: formal Modern Standard Arabic by default, plain for the web; a
  Gulf or other dialect only where the client asks (4rh, 4um); one register
  per piece.
- Proof task: read twelve lines across web, voice, WhatsApp and print and name
  any that break their register.
- Measured by: the registers framework and lexicon attestation.
- Pass line: every dialect word in the set is attested for the country or marked
  unsure; the Arabic gate (4me) agrees with 12 of 12 verdicts. Reference: the
  Gulf Arabic corpus work the pack cites (CAMeL Lab, Gumar), technique only.
- State: partly built
- Taught in: frameworks/registers.md, frameworks/gulf-dialect-by-placement.md,
  frameworks/religious-and-cultural-phrases.md, frameworks/sector-vocabulary.md
- Backed by: skills/arabic-editor/frameworks/registers.md,
  skills/arabic-editor/frameworks/gulf-dialect-by-placement.md,
  tools/gates/dialect-markers.mjs
- Gap: the lexicon is a seed list and every entry is reference only; the Gulf
  reader of the panel has run on recorded answers only. In place of
  lexicon-check.ts: dialect-markers.mjs does the dialect word list only.
  Removed, as no flow called it: lexicon.test.ts.

### AE06. Gender, address and honorifics

- Mastery: addresses the right person in the right form and gender, and avoids a
  form that excludes half the audience.
- Proof task: edit ten lines with planted gender and address faults and decide
  each one.
- Measured by: a planted-fault drill and a second Arabic reader.
- Pass line: at least 9 of 10 faults found; the reader agrees with every
  decision. Reference: the pack's address rule and published Gulf government
  style, as read.
- State: partly built
- Taught in: frameworks/gender-and-address.md,
  checklists/place-names-gender-numbers.md
- Backed by: skills/arabic-editor/frameworks/gender-and-address.md,
  skills/arabic-editor/checklists/place-names-gender-numbers.md
- Gap: no tool reads gender; no drill with an answer key; the panel has run on
  recorded answers only.

### AE07. Names, places and transliteration

- Mastery: names and places spelled once, the same everywhere, in the form the
  owner uses, with the term base holding the choice.
- Proof task: build a term base for the rimal brand and check three texts
  against it.
- Measured by: arabic text brand and term checks; term base tests.
- Pass line: zero deviations from a protected term in the three texts; every
  name has a recorded owner form. Reference: the UN and UAE place-name
  romanisation tables, as the pack cites them.
- State: built
- Taught in: frameworks/transliteration-of-names.md, frameworks/term-base.md,
  playbooks/maintain-term-base.md, checklists/place-names-gender-numbers.md
- Backed by: packages/engine/src/marketing/arabic-text-brand.ts,
  packages/engine/src/marketing/arabic-text-terms.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/arabic-editor/frameworks/term-base.md,
  skills/arabic-editor/frameworks/transliteration-of-names.md
- Gap: none for the check. A new name enters the base by the system, checked by
  the panel (recorded answers only).

### AE08. Bilingual equivalence

- Mastery: shows that the Arabic and English say the same thing: no claim added,
  dropped or softened, and protected terms intact.
- Proof task: compare the daleel advert in both languages and list every
  difference.
- Measured by: arabic compare and the bilingual checklist.
- Pass line: every protected term is exact; every added or dropped claim is
  listed with its place; the verdict is never a pass on a difference. Reference:
  the MQM translation-quality framework.
- State: built
- Taught in: playbooks/review-bilingual-equivalence.md,
  playbooks/review-transcreated-advert.md, checklists/review-bilingual.md,
  checklists/review-transcreated-advert.md,
  frameworks/machine-and-translated-arabic.md,
  frameworks/machine-made-phrasing.md
- Backed by: packages/engine/src/marketing/arabic-compare.ts,
  packages/engine/tests/marketing/arabic-compare.test.ts,
  skills/arabic-editor/playbooks/review-bilingual-equivalence.md,
  skills/arabic-editor/examples/daleel-bilingual-advert-review.md
- Gap: none for words. Tone and drift are read by the back-translation reader of
  the panel, recorded answers only.

### AE09. Speech, titles and subtitles

- Mastery: Arabic for the ear and the screen: generated speech read, titles and
  subtitles joined, cut at phrases and timed.
- Proof task: review a generated voice take against its script and a title card
  for joining and line breaks.
- Measured by: arabic compare against a transcript; layout check.
- Pass line: zero words differ from the script outside the allowed set; no title
  word cut; no letter shown unjoined. Reference: the Netflix Arabic timed-text
  style guide, technique only.
- State: partly built
- Taught in: playbooks/review-voice-script.md,
  playbooks/review-generated-speech.md, playbooks/review-titles-and-graphics.md,
  playbooks/review-lettering-and-subtitles-in-motion.md,
  frameworks/writing-for-the-ear.md, checklists/review-voice-script.md,
  checklists/review-generated-speech.md,
  checklists/review-titles-and-graphics.md
- Backed by: skills/arabic-editor/playbooks/review-generated-speech.md,
  skills/arabic-editor/playbooks/review-titles-and-graphics.md,
  packages/engine/src/marketing/arabic-compare.ts,
  packages/arabic-check/src/shape.ts,
  packages/arabic-check/tests/shape.test.ts,
  packages/studio/src/layout-check.ts, tools/lib/captions-cues.mjs
- Gap: joined letters and missing glyphs are now checked (arabic-check
  shaping) and caption cues are checked for length and speed. Still open: a
  cut title word on a real render, and a transcript of a generated take, which
  needs a live speech tool. In place of captions-check.ts: captions-cues.mjs
  does caption lines and reading speed as they are cut.

### AE10. Review, disagreement and the gate

- Mastery: gives a ruling the author can use, handles disagreement with
  evidence, and releases Arabic only when the gate is met.
- Proof task: review a piece, take a challenge from the author and run the
  Arabic ready gate on the final.
- Measured by: arabic ready tests and the review checklists.
- Pass line: the gate refuses a piece with a recorded unresolved fault and
  passes a clean one; every ruling cites a rule or a source. Reference: the
  pack's severity ranking and the ISO 17100 revision step, technique only.
- State: built
- Taught in: frameworks/severity-ranking.md,
  playbooks/handle-disagreement-with-author.md,
  playbooks/review-replies-and-community.md, checklists/pre-handoff.md,
  checklists/review-community.md, examples/daleel-bilingual-advert-review.md
- Backed by: packages/engine/src/marketing/arabic-ready.ts,
  packages/engine/tests/marketing/arabic-ready.test.ts,
  skills/arabic-editor/playbooks/handle-disagreement-with-author.md,
  skills/arabic-editor/frameworks/severity-ranking.md
- Gap: none for the gate. It does not judge the writing, and no package yet
  calls the Arabic gate (4me) or arabic-check to feed it.

### AE11. Machine check of a rendered piece

- Mastery: reads what the client will see: renders the Arabic in its real font
  and reads it back, so a broken join, a missing glyph or a reversed word is
  caught before release.
- Proof task: render the rimal title text at 16, 24, 32 and 64 px and run
  arabic-check on a clean and a planted-fault copy.
- Measured by: arabic-check (tests/check, readback, shape).
- Pass line: the clean text passes at every size; each planted fault (reversed
  letters, wrong order, missing glyph, broken join) is reported with its place
  and a crop; below 32 px a low read is unsure, never failed. Reference: Unicode
  UAX 9 and HarfBuzz shaping.
- State: built
- Taught in: tools.md, playbooks/site-audit-fix-list.md,
  playbooks/review-lettering-and-subtitles-in-motion.md
- Backed by: packages/arabic-check/src/check.ts,
  packages/arabic-check/src/readback.ts,
  packages/arabic-check/src/shape.ts,
  packages/arabic-check/tests/check.test.ts,
  packages/arabic-check/tests/readback.test.ts
- Gap: needs the font and OCR data fetched into the git-ignored cache; it checks
  letters, not meaning. Not called by the pipeline.

### AE12. Keywords, hashtags and handles

- Mastery: Arabic search terms, hashtags and handles spelled as people type
  them, with the variants a search needs, and no tag that means something else.
- Proof task: build the Arabic keyword and hashtag set for the tharwa article
  and rimal captions.
- Measured by: the lexicon attest and sensitive checks and the SEO specialist's
  keyword map.
- Pass line: every tag is attested for the country or marked unsure; zero tags
  on the sensitive list; every spelling variant is in the map. Reference: the
  pack framework, technique only.
- State: partly built
- Taught in: frameworks/arabic-keywords-hashtags-handles.md
- Backed by: 
  skills/arabic-editor/frameworks/arabic-keywords-hashtags-handles.md,
  packages/delivery-profiles/src/copy-count.ts,
  tools/gates/dialect-markers.mjs
- Gap: no tool lists spelling variants; the lexicon is a seed list. M. In
  place of lexicon-check.ts: dialect-markers.mjs does the dialect word list
  only.

### AE13. Risky wording is avoided

- Mastery: never lets legal, religious, royal, national or health wording stand
  on the machine's say-so; it is written out or left out (4er).
- Proof task: run twelve lines with four planted risky terms and eight ordinary
  lines through the risk list.
- Measured by: reader-panel risk tests (no model call) and the lexicon religious
  and royal tests.
- Pass line: all four planted terms refused without a model call; zero ordinary
  lines refused; a fixed ordinary phrase passes.
- State: partly built
- Taught in: frameworks/religious-and-cultural-phrases.md,
  frameworks/sector-vocabulary.md, uae.md
- Backed by: packages/reader-panel/src/risk.ts,
  packages/reader-panel/tests/panel.test.ts,
  skills/arabic-editor/frameworks/religious-and-cultural-phrases.md
- Gap: the list is finite; wording near it is judged by the readers on
  recorded answers only. Removed, as no flow called it: lexicon-sensitive.ts.

### AE14. Arabic on the web page

- Mastery: a page whose Arabic is real text, marked lang and dir, drawn in a
  loaded Arabic face, mirrored and broken correctly.
- Proof task: run arabic-check on a built Arabic page and on one with planted
  faults (no dir, a system face, Arabic as an image).
- Measured by: arabic-check page tests and the site audit's Arabic section.
- Pass line: the clean page passes; each planted fault is reported with its
  block. Reference: W3C Arabic layout requirements.
- State: built
- Taught in: playbooks/site-audit-fix-list.md,
  frameworks/mixed-direction-lines.md, tools.md
- Backed by: packages/arabic-check/src/page.ts,
  packages/arabic-check/src/page-scan.ts,
  packages/arabic-check/tests/page.test.ts,
  packages/site-audit/src/arabic.ts,
  skills/arabic-editor/playbooks/site-audit-fix-list.md
- Gap: images are scanned as img and svg only, not CSS backgrounds; page and
  mark meaning are not judged.

### AE15. Coaching authors on repeat faults

- Mastery: keeps a fault log by author and rule, and turns a repeat into a note
  that stops it.
- Proof task: from three reviews list the repeat faults and write the note.
- Measured by: a count over the review records (no tool).
- Pass line: every repeat fault is listed once with its count; each note names
  the rule it rests on.
- State: not built
- Taught in: playbooks/coach-authors-on-recurring-faults.md,
  playbooks/assess-new-client.md, templates/assessment-arabic.md,
  examples/assessment-arabic-rimal.md
- Backed by: 
  skills/arabic-editor/playbooks/coach-authors-on-recurring-faults.md
- Gap: no fault log in code and no count; knowledge only. S.
