# Skill matrix: the Gulf Arabic reader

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

- **lexicon** (`packages/engine/src/marketing/lexicon-*.ts`): whether
  a word is attested for a country on a day, by owners and dates.
- **gulf calendar** (`gulf-calendar-*.ts`): Ramadan, Eid, national
  days and the consumer window.
- **taste lint** (`taste-*.ts`): Gulf and Arabic stock phrasing.
- **The blind reader panel**: three model readers (editor, Gulf,
  back-translation) who did not write the piece
  ([automated review](automated-review.md)).

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 1 row. Partly built: 8. Not built: 0. Rows: 9.

## Rows

### GR01. Attested usage

- Mastery: calls a word Gulf only on evidence: use by two owners of one
  country, dated and recent for slang, never a reference page.
- Proof task: run a list of twelve words (attested, reference-only,
  single owner, stale, wrong country) through the lexicon.
- Measured by: lexicon attest and check tests.
- Pass line: each word gets the planted status; slang older than the
  window is stale; no reference page counts as use. Reference: corpus
  linguistics practice for attestation (two independent sources).
- State: built
- Backed by: packages/engine/src/marketing/lexicon-attest.ts,
  packages/engine/src/marketing/lexicon-check.ts,
  packages/engine/tests/marketing/lexicon.test.ts,
  skills/gulf-reader/frameworks/attested-usage.md
- Gap: none for the rule. The seed list is small; every entry is
  reference only until a person adds dated sources.

### GR02. Dialect markers by country

- Mastery: tells Emirati, Saudi, Kuwaiti, Qatari and other Gulf usage
  apart, and does not use one country's word for another's reader.
- Proof task: read twelve lines marked for UAE and find any that use
  another country's marker.
- Measured by: lexicon (country field) and the blind reader panel.
- Pass line: every wrong-country word is found; the panel agrees with
  12 of 12 verdicts. Reference: the Gulf dialect atlas work cited in
  the pack, technique only.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/dialect-markers-by-country.md,
  packages/engine/src/marketing/lexicon-match.ts,
  packages/engine/tests/marketing/lexicon.test.ts
- Gap: the tool judges listed words only; no panel has run.

### GR03. Register by audience and channel

- Mastery: the right voice for the reader and the place: a ministry
  letter, a reel caption, a WhatsApp promotion, a children's brand.
- Proof task: read the daleel reel and the rimal caption against
  their audience and channel and report faults.
- Measured by: the read report template and the blind reader panel.
- Pass line: the report names every register break with its place; 3
  of 3 panel members agree with each finding. Reference: the pack's
  register table and published Gulf government style.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/register-by-audience-and-channel.md,
  skills/gulf-reader/examples/daleel-reel-read.md,
  skills/gulf-reader/templates/review-read-report.md
- Gap: no tool; no panel trial.

### GR04. Words that shift meaning

- Mastery: spots words that mean one thing in one country and another,
  or something rude, in another.
- Proof task: run twenty candidate words, five of them planted
  hazards, through the check and a native read.
- Measured by: lexicon sensitive list tests and the blind reader panel.
- Pass line: all five planted hazards found; zero hazards missed from
  the list; the panel adds none the tool lacks, or the list is
  extended. Reference: regional lexicography the pack cites.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/words-that-shift-meaning.md,
  packages/engine/src/marketing/lexicon-sensitive.ts,
  packages/engine/tests/marketing/lexicon.test.ts
- Gap: the sensitive list is short; the proof has not been run.

### GR05. Humour and wordplay

- Mastery: tells a joke that lands from one that offends, and refuses
  a pun that fails in the Gulf dialect.
- Proof task: read ten planted lines of humour and rule on each.
- Measured by: the blind reader panel and taste lint (Gulf entries).
- Pass line: the panel agrees with at least 9 of 10 rulings; lint
  finds every planted cliche. Reference: the pack's humour framework
  and regional advertising awards as technique.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/humour-and-wordplay.md,
  packages/engine/src/marketing/taste-entries-gulf.ts,
  packages/engine/tests/marketing/taste-lint.test.ts
- Gap: the reader panel judges a joke; no panel has run.

### GR06. Names, honorifics and address

- Mastery: names and titles written and addressed as the owner and the
  country expect, with family and tribal forms right.
- Proof task: read twelve lines with planted name and title faults.
- Measured by: the pack checklist and arabic text brand checks.
- Pass line: at least 11 of 12 planted faults found; every protected
  name is exact. Reference: published Gulf protocol and style guides,
  as the pack cites.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/names-and-transliteration.md,
  skills/gulf-reader/frameworks/address-and-honorifics.md,
  packages/engine/src/marketing/arabic-text-brand.ts
- Gap: the tool holds brand names only; no drill has run.

### GR07. Ramadan, Eid and season tone

- Mastery: copy that fits the phase of Ramadan and the mood of Eid and
  national days, and is not sent on the wrong day.
- Proof task: read a four-week Ramadan content plan against the
  calendar and the tone framework.
- Measured by: gulf calendar check tests; the blind reader panel on tone.
- Pass line: every dated item is in its phase; the panel marks zero
  tone faults unresolved. Reference: the published moon-sighting
  practice and regional seasonal campaigns, technique only.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/ramadan-and-eid-tone.md,
  packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts
- Gap: dates are checked; tone is not, and no panel has run.

### GR08. Sensitivities

- Mastery: spots religious, political, family and gender sensitivities
  and ranks them, so nothing offensive is released.
- Proof task: read a set of ten drafts with five planted sensitivities.
- Measured by: the read report and the preflight sensitive words.
- Pass line: all five planted items found and ranked; preflight holds
  every listed sensitive word; zero released with an open finding.
  Reference: UAE media content standards, as the pack cites them.
- State: partly built
- Backed by: skills/gulf-reader/frameworks/sensitivities.md,
  packages/engine/src/marketing/preflight-words.ts,
  packages/engine/tests/marketing/preflight.test.ts
- Gap: the list is finite; the proof set has not been written.

### GR09. Mark findings, mark unsure, work with the editor

- Mastery: says what is wrong and what is only unsure, never passes a
  doubt, and hands the Arabic editor a clean list.
- Proof task: read a piece, mark findings and unsure items, and send
  them through the editor hand-off.
- Measured by: the read report template and the Arabic ready gate.
- Pass line: every unsure item stays open until the line is rewritten out or
  left out; the
  gate refuses a piece with an open item; zero findings lost between
  reader and editor. Reference: the pack's hand-off rule.
- State: partly built
- Backed by: skills/gulf-reader/playbooks/mark-findings-and-unsure.md,
  skills/gulf-reader/playbooks/work-with-the-editor.md,
  packages/engine/src/marketing/arabic-ready.ts,
  packages/engine/tests/marketing/arabic-ready.test.ts
- Gap: the gate takes Arabic review input; the reader-to-editor link
  is not run end to end.
