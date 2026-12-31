# Skill matrix: the Gulf Arabic reader

Version 3, 2026-12-11 (round 58: a Taught in field per row, from the
pack as it now stands; no state changed, since no tool run changed.
Version 2: re-marked in round 49).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

UAE only (4fq): other countries appear only as sources of a wrong word.
Copy is formal Arabic (MSA) unless the client asks for a dialect (4rh, 4um);
the dialect rows apply to work that asks for one.

## How to read it

The eight fields (the seven of the web matrix plus **Taught in**, the
pack files that teach the skill) and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line names its reference standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **lexicon** (`packages/engine/src/marketing/lexicon-*.ts`): whether
  a word is attested for a country on a day, by owners and dates.
  Removed: no flow called it.
- **gulf calendar** (`gulf-calendar-*.ts`): Ramadan, Eid, national
  days and the consumer window.
- **taste lint** (`taste-*.ts`): Gulf and Arabic stock phrasing.
- **The Arabic gate (4me)** (`packages/reader-panel`): three model
  readers (editor, Gulf, back-translation) who did not write the
  piece ([automated review](automated-review.md)). Built; recorded
  answers only; a live run waits on the key (4eg).

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 0 rows. Partly built: 12. Not built: 1. Rows: 13.

## Rows

### GR01. Attested usage

- Mastery: calls a word Gulf only on evidence: use by two owners of one country,
  dated and recent for slang, never a reference page.
- Proof task: run a list of twelve words (attested, reference-only, single
  owner, stale, wrong country) through the lexicon.
- Measured by: lexicon attest and check tests.
- Pass line: each word gets the planted status; slang older than the window is
  stale; no reference page counts as use. Reference: corpus linguistics practice
  for attestation (two independent sources).
- Taught in: frameworks/attested-usage.md,
  templates/review-attested-usage-sheet.md,
  checklists/gulf-read-before-release.md (the check that stands in for a
  native reader), tools.md (the lexicon and its limits)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/attested-usage.md,
  tools/gates/dialect-markers.mjs
- Gap: The seed list is small and every entry is reference only until dated
  sources from two owners are recorded by the system. Re-run 2026-12-11:
  lexicon tests pass. In place of lexicon-attest.ts, lexicon-check.ts:
  dialect-markers.mjs does the dialect word list only. Removed, as no flow
  called it: lexicon.test.ts.

### GR02. Dialect markers by country

- Mastery: tells Emirati usage from other Arabic usage, and does not use a word
  that reads foreign to a UAE reader.
- Proof task: read twelve lines marked for UAE and find any that use another
  country's marker.
- Measured by: lexicon (country field) and the Arabic gate (4me).
- Pass line: every wrong-country word is found; the panel agrees with 12 of 12
  verdicts. Reference: the Gulf dialect atlas work cited in the pack, technique
  only.
- Taught in: frameworks/emirati-markers.md (Emirati markers),
  playbooks/read-a-piece.md (the dialect pass)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/emirati-markers.md,
  packages/reader-panel/src/prompts.ts, tools/gates/dialect-markers.mjs
- Gap: the tool judges listed words only; the Gulf reader of the panel has run
  on recorded answers only. In place of lexicon-match.ts: dialect-markers.mjs
  does the dialect word list only. Removed, as no flow called it:
  lexicon.test.ts.

### GR03. Register by audience and channel

- Mastery: the right voice for the reader and the place: a ministry letter, a
  reel caption, a WhatsApp promotion, a children's brand.
- Proof task: read the daleel reel and the rimal caption against their audience
  and channel and report faults.
- Measured by: the read report template and the Arabic gate (4me).
- Pass line: the report names every register break with its place; 3 of 3 panel
  members agree with each finding. Reference: the pack's register table and
  published Gulf government style.
- Taught in: frameworks/register-by-audience-and-channel.md (reader first),
  examples/daleel-reel-read.md, examples/rimal-caption-read.md,
  templates/review-read-report.md
- State: partly built
- Backed by: skills/gulf-reader/frameworks/register-by-audience-and-channel.md,
  skills/gulf-reader/examples/daleel-reel-read.md,
  skills/gulf-reader/templates/review-read-report.md
- Gap: no tool; the Gulf reader of the panel has run on recorded answers only.

### GR04. Words that shift meaning

- Mastery: spots words that mean one thing in one country and another, or
  something rude, in another.
- Proof task: run twenty candidate words, five of them planted hazards, through
  the check and the panel.
- Measured by: lexicon sensitive list tests and the Arabic gate (4me).
- Pass line: all five planted hazards found; zero hazards missed from the list;
  the panel adds none the tool lacks, or the list is extended. Reference:
  regional lexicography the pack cites.
- Taught in: frameworks/words-that-shift-meaning.md (one word, six markets),
  examples/daleel-reel-read.md (a fail on a cross-Gulf word)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/words-that-shift-meaning.md
- Gap: the sensitive list is short and the proof set has not been written; the
  panel has run on recorded answers only. Removed, as no flow called it:
  lexicon-sensitive.ts, lexicon.test.ts.

### GR05. Humour and wordplay

- Mastery: tells a joke that lands from one that offends, and refuses a pun that
  fails in the Gulf dialect.
- Proof task: read ten planted lines of humour and rule on each.
- Measured by: the Arabic gate (4me) and taste lint (Gulf entries).
- Pass line: the panel agrees with at least 9 of 10 rulings; lint finds every
  planted cliche. Reference: the pack's humour framework and regional
  advertising awards as technique.
- Taught in: frameworks/humour-and-wordplay.md (puns, proverbs, what offends)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/humour-and-wordplay.md
- Gap: the panel judges a joke; it has run on recorded answers only. Removed,
  as no flow called it: taste-entries-gulf.ts, taste-lint.test.ts.

### GR06. Names, honorifics and address

- Mastery: names and titles written and addressed as the owner and the country
  expect, with family and tribal forms right.
- Proof task: read twelve lines with planted name and title faults.
- Measured by: the pack checklist and arabic text brand checks.
- Pass line: at least 11 of 12 planted faults found; every protected name is
  exact. Reference: published Gulf protocol and style guides, as the pack cites.
- Taught in: frameworks/names-and-transliteration.md (names across scripts),
  frameworks/address-and-honorifics.md (titles and forms of address)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/names-and-transliteration.md,
  skills/gulf-reader/frameworks/address-and-honorifics.md,
  packages/engine/src/marketing/arabic-text-brand.ts
- Gap: the tool holds brand names only; no drill has run.

### GR07. Ramadan, Eid and season tone

- Mastery: copy that fits the phase of Ramadan and the mood of Eid and national
  days, and is not sent on the wrong day.
- Proof task: read a four-week Ramadan content plan against the calendar and the
  tone framework.
- Measured by: gulf calendar check tests; the Arabic gate (4me) on tone.
- Pass line: every dated item is in its phase; the panel marks zero tone faults
  unresolved. Reference: the published moon-sighting practice and regional
  seasonal campaigns, technique only.
- Taught in: frameworks/ramadan-and-eid-tone.md (phase and tone by occasion),
  uae.md (what the UAE calendar changes)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/ramadan-and-eid-tone.md,
  packages/worker-service/src/social-work-days.ts
- Gap: dates are checked; tone is not, and the panel has run on recorded
  answers only. In place of gulf-calendar-check.ts: social-work-days.ts does
  public holidays for deadlines only. Removed, as no flow called it:
  gulf-calendar-check.test.ts.

### GR08. Sensitivities

- Mastery: spots religious, political, family and gender sensitivities and ranks
  them, so nothing offensive is released.
- Proof task: read a set of ten drafts with five planted sensitivities.
- Measured by: the read report and the preflight sensitive words.
- Pass line: all five planted items found and ranked; preflight holds every
  listed sensitive word; zero released with an open finding. Reference: UAE
  media content standards, as the pack cites them.
- Taught in: frameworks/sensitivities.md (religion, royalty, nation, custom),
  playbooks/mark-findings-and-unsure.md (ranking, refused-risky)
- State: partly built
- Backed by: skills/gulf-reader/frameworks/sensitivities.md,
  packages/engine/tests/marketing/preflight.test.ts,
  packages/reader-panel/src/risk.ts, tools/gates/promise-check.mjs
- Gap: the lists are finite: held words in preflight, refused risk classes in
  the panel (no model call). The proof set of ten drafts has not been written.
  In place of preflight-words.ts: promise-check.mjs does absolute promises in
  page text only.

### GR09. Mark findings, mark unsure, work with the editor

- Mastery: says what is wrong and what is only unsure, never passes a doubt, and
  hands the Arabic editor a clean list.
- Proof task: read a piece, mark findings and unsure items, and send them
  through the editor hand-off.
- Measured by: the read report template and the Arabic ready gate.
- Pass line: every unsure item stays open until the line is rewritten out or
  left out; the gate refuses a piece with an open item; zero findings lost
  between reader and editor. Reference: the pack's hand-off rule.
- Taught in: playbooks/mark-findings-and-unsure.md,
  playbooks/work-with-the-editor.md,
  checklists/read-checklist.md, templates/review-read-report.md
- State: partly built
- Backed by: skills/gulf-reader/playbooks/mark-findings-and-unsure.md,
  skills/gulf-reader/playbooks/work-with-the-editor.md,
  packages/engine/src/marketing/arabic-ready.ts,
  packages/engine/tests/marketing/arabic-ready.test.ts
- Gap: the gate takes review input and its tests pass; no package calls the
  panel to produce it, so reader to editor to gate is not run end to end.

### GR10. The UAE audience read

- Mastery: reads one piece for each UAE audience it will reach and names what
  changes for each: Emirati, Arab resident and other resident readers.
- Proof task: run a UAE piece with planted foreign-register words through the
  lexicon test.
- Measured by: lexicon test (lexicon.test.ts).
- Pass line: every planted word is named; no word the seed marks attested in
  the UAE is flagged.
- Taught in: frameworks/emirati-markers.md,
  playbooks/read-a-piece.md,
  frameworks/words-that-shift-meaning.md, uae.md
- State: partly built
- Backed by: skills/gulf-reader/frameworks/emirati-markers.md,
  tools/gates/dialect-markers.mjs
- Gap: the seed list is small; rules beyond words are pack knowledge with no
  check. M. In place of lexicon-check.ts: dialect-markers.mjs does the dialect
  word list only. Removed, as no flow called it: lexicon.test.ts.

### GR11. Listening: what a Gulf audience says

- Mastery: reads comments and replies as a Gulf audience means them:
  script, country, tone, sarcasm, words that shift, address.
- Proof task: read forty mixed posts, five in Arabizi and five
  sarcastic, and group them by want with a base and an unsure list.
- Measured by: the listening package's sentiment test, then the panel.
- Pass line: every Arabizi post sorted; no sarcastic post labelled
  praise without `unsure`; no figure without its base.
- Taught in: playbooks/read-what-a-gulf-audience-says.md (reading),
  ../social-listening/SKILL.md (counting and sentiment test)
- State: partly built
- Backed by: packages/listening, packages/arabic-nlp
- Gap: a listening tool must be connected to pull real posts; hearing
  a spoken take is a separate gap, since no model hears audio here
  (the voice is read back by packages/audio-check). M.

### GR12. Brand, product and campaign names

- Mastery: checks a name the client gives for meaning, sound and association
  to a UAE reader before it is used (we sell no naming).
- Proof task: run twelve candidate names, three with planted hazards, through
  the check and the panel.
- Measured by: lexicon sensitive tests and the panel.
- Pass line: all three hazards found; none missed from the list; each cleared
  name has a note.
- Taught in: frameworks/words-that-shift-meaning.md,
  frameworks/names-and-transliteration.md
- State: partly built
- Backed by: skills/gulf-reader/frameworks/words-that-shift-meaning.md
- Gap: short list; no check of how a name sounds or what it is close to. S.
  Removed, as no flow called it: lexicon-sensitive.ts, lexicon.test.ts.

### GR13. Building the attestation base

- Mastery: grows the list of attested words from dated public use by two owners
  per country, and retires slang that has gone stale.
- Proof task: add twenty words from fixture posts and age one slang word past
  the window.
- Measured by: lexicon attest tests over the new entries.
- Pass line: each word needs two owners, one country and a recent date; the aged
  slang word is stale; no reference page is counted.
- Taught in: frameworks/attested-usage.md (two owners, one country, a recent
  date)
- State: not built
- Backed by: packages/listening/src/index.ts, tools/gates/dialect-markers.mjs
- Gap: no job collects dated posts by owner and country into the lexicon;
  every seed entry stays reference only. M to L. In place of
  lexicon-attest.ts: dialect-markers.mjs does the dialect word list only.
