# Skill matrix: the creative director

Version 2, 2026-12-11 (round 58 finishing pass: a "Taught in" field
per row). Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line names its reference standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **taste lint and score** (`packages/engine/src/marketing/taste-*.ts`):
  finds stock phrasing; computes a scored sheet and refuses a sheet the
  maker scored.
- **preflight** (`packages/engine/src/marketing/preflight*.ts`): holds
  claims, offers and sensitive words that lack evidence.
- **gulf calendar** (`packages/engine/src/marketing/gulf-calendar-*.ts`):
  Ramadan and Eid dates and the consumer window.
- **brief routes and review** (`brief-routes.ts`, `brief-review.ts`).
- **The Arabic gate (4me)**: three automated readers that did not make the
  work, scoring on the pack's sheets. No tool; the proof names it.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Round 49 audit (2026-12-11)

Every row was re-marked against code run in this audit: `pnpm
install`, Ghostscript added to the host, OCR data fetched for
arabic-check, then the named package tests. Where a row names
a second reader, reviewer or panel of people, read automated model
readers (`LEDGER.md` 4er): they run on recorded answers until the key
(4eg), so a pass line that needs them is at most `partly built`. A
row with only pack text and no code is `not built`. Nothing here says
a person checked anything.

## Summary of state

Built: 0 rows. Partly built: 9. Not built: 0. Rows: 9.
These are rows CD01 to CD09.
Part 2 (CD10 to CD18): Built: 1, partly built 7, not built 1.
All 18 rows: Built: 2. Partly built: 15. Not built: 1.

## Rows (CD01 to CD09; the rest are in the second file)

### CD01. Brief to proposition

- Mastery: turns a plain client brief into one proposition, one
  audience and one measure of success, and returns a brief that has none.
- Proof task: take the tharwa example brief and one deliberately thin
  brief; write the proposition for the first, return the second.
- Measured by: brief review and brief routes tests; a second reader.
- Pass line: the thin brief is returned with every missing answer named;
  the reader restates the proposition in one sentence without help.
  Reference: the single-minded proposition (IPA Effectiveness method).
- State: partly built
- Backed by: skills/creative-director/frameworks/single-minded-proposition.md,
  skills/creative-director/playbooks/creative-brief.md,
  skills/creative-director/examples/tharwa-creative-brief.md,
  packages/engine/src/marketing/brief-review.ts
- Taught in: the one proposition in
  `frameworks/single-minded-proposition.md`; the brief steps and the
  thin-brief return in `playbooks/creative-brief.md`; the filled B2B case in
  `examples/tharwa-creative-brief.md`; the blank in
  `templates/creative-brief.md`.
- Gap: brief-review and brief-routes tests pass; they find faults in a
  client's brief, not the strength of a written proposition. The restating
  reader is an automated reader (key, 4eg). Size M.

### CD02. Concept routes

- Mastery: three routes that differ in idea, not in colour, each with a
  reason, a risk and the line that would kill it.
- Proof task: write three routes for the sahaab brief and rank them
  against the proposition.
- Measured by: the routes sheet; the Arabic gate (4me) of three.
- Pass line: all three readers name each route's idea from its one
  line; no two ideas share a mechanism; each route cites a brief line.
  Reference: D&AD jury method of judging an idea before its execution.
- State: partly built
- Backed by: skills/creative-director/frameworks/concept-routes.md,
  skills/creative-director/frameworks/idea-evaluation.md,
  skills/creative-director/examples/sahaab-creative-direction.md
- Taught in: three distinct routes and the kill line in
  `frameworks/concept-routes.md`; choosing in
  `frameworks/idea-evaluation.md` and `playbooks/creative-direction.md`;
  running the room in `playbooks/meeting-ideas.md`.
- Gap: No automated reader run; nothing checks that routes differ in
  mechanism. Size M.

### CD03. Ownable idea and hero story

- Mastery: an idea only this client could run, with a hero story that
  carries it across formats without changing meaning.
- Proof task: write the idea for a fixture client and test it by
  swapping in a rival's name.
- Measured by: the swap test and the Arabic gate (4me).
- Pass line: with the rival's name the idea fails for 3 of 3 readers;
  with the client's name it holds. Reference: Ehrenberg-Bass distinctive
  assets method (Romaniuk), technique only.
- State: partly built
- Backed by: skills/creative-director/frameworks/ownable-idea-and-hero-story.md,
  skills/creative-director/frameworks/distinctive-assets.md
- Taught in: the swap test and the hero story in
  `frameworks/ownable-idea-and-hero-story.md`; assets in
  `frameworks/distinctive-assets.md`; story shape in
  `frameworks/story-structures.md`.
- Gap: The swap test is described and never run; it needs automated readers
  (key, 4eg). Size M.

### CD04. Critique and taste

- Mastery: judges a piece with named lines and evidence, finds the one
  fix that lifts it, and does not praise by default.
- Proof task: score the rimal carousel on the taste sheet, with
  evidence for every 3, and name the one change.
- Measured by: taste score and taste lint tests.
- Pass line: the score tool accepts the sheet (written figures equal the
  computed ones, no maker-scored sheet); lint finds zero stock tells in
  the final copy. Reference: Cannes Lions and D&AD published criteria.
- State: partly built
- Backed by: packages/engine/src/marketing/taste-score.ts,
  packages/engine/tests/marketing/taste-score.test.ts,
  skills/creative-director/frameworks/critique-method.md,
  tools/gates/translated-tells.mjs
- Taught in: naming lines and phrasing a note in
  `frameworks/critique-method.md`; the sign-off sheet in
  `checklists/signoff-review.md`; the decision record in
  `playbooks/review-decision.md` and `templates/review-decision.md`;
  chairing in `playbooks/meeting-creative-review.md`.
- Gap: Whether scores match a jury is not measured. A scorer model waits for
  the key. In place of taste-lint.ts: translated-tells.mjs does Arabic tells
  only.

### CD05. Art direction of generated images

- Mastery: briefs a generator, or the client for their own photographs
  (we book no shoot, 4so), so the frames share one
  light, lens, palette and grain, and rejects off-look frames.
- Proof task: direct six frames for one campaign and reject any that
  break the look.
- Measured by: the picture checks in packages/finish and the Arabic gate (4me).
- Pass line: the six frames sit within one stated grade range; three of
  three readers call them one campaign. Reference: a published
  agency campaign case, read for technique.
- State: partly built
- Backed by: skills/creative-director/frameworks/ai-asset-direction.md,
  skills/creative-director/frameworks/imagery-motion.md,
  packages/finish/src/picture-check.ts
- Taught in: one look across frames in `frameworks/ai-asset-direction.md`
  and `frameworks/imagery-motion.md`; picture kinds in
  `frameworks/honest-picture.md`; the shoot in
  `playbooks/production-direction.md`.
- Gap: The picture check reads one picture; no cross-frame consistency read.
  Size M.

### CD06. Cultural and Gulf fit

- Mastery: work that suits the UAE audience: modesty, family, faith,
  humour and the right Ramadan phase, with no borrowed cliches.
- Proof task: review a Ramadan campaign plan against the calendar and
  the cultural checklist.
- Measured by: gulf calendar checks, taste lint (Gulf entries) and the
  Gulf Arabic Reader's report.
- Pass line: every dated beat lies in its Ramadan phase; lint finds zero
  Gulf cliches; the reader marks zero findings unresolved. Reference:
  the published practice of regional agencies, technique only.
- State: partly built
- Backed by: skills/creative-director/frameworks/ramadan-phases.md,
  skills/creative-director/checklists/cultural-review.md,
  packages/worker-service/src/social-work-days.ts
- Taught in: phase tone in `frameworks/ramadan-phases.md`, with
  `ramadan-copy.md`, `ramadan-image.md`, `ramadan-sound.md` and
  `playbooks/ramadan-and-eid-creative.md`; faith, symbols and representation
  in `frameworks/cultural-sensitivity.md` and
  `checklists/cultural-review.md`; `uae.md`.
- Gap: Calendar and Gulf cliche checks pass (gulf-calendar, taste lint). Tone
  and image are not checked; the Gulf reader is a model on recorded answers.
  Size M. In place of gulf-calendar-check.ts: social-work-days.ts does public
  holidays for deadlines only. Removed, as no flow called it:
  taste-entries-gulf.ts.

### CD07. Typography in two scripts

- Mastery: chooses and pairs Arabic and Latin faces so they look like
  one family, with sizes that hold on a phone.
- Proof task: set one headline and one body in both scripts and measure
  weight, size and line height.
- Measured by: studio layout check and the brand-kit pairing code.
- Pass line: no cut or colliding words; text at or above 24 px on a 1080 px
  canvas (40 px for running text in a Story); stroke weight within 10 percent
  between scripts. Reference: the Latin and Arabic pairing practice of Type
  Network and Khatt Foundry, technique only.
- State: partly built
- Backed by: skills/creative-director/frameworks/typography-arabic-latin.md,
  packages/studio/src/layout-check.ts, packages/brand-kit/src/lockups.ts,
  tools/lib/lettering-weight.mjs
- Taught in: pairing and sizes in `frameworks/typography-arabic-latin.md`;
  logo marks in `frameworks/logo-identity.md`; colour in
  `frameworks/colour-accessibility.md`.
- Gap: Layout is measured; vector-kit matchWeights now measures the stroke
  match between scripts but nothing calls it from this role. Size S. In place
  of weight.ts: lettering-weight.mjs does the pairing of two faces only.

### CD08. Campaign system

- Mastery: one idea built into a system: roles for each format, what
  repeats, what flexes, and a rule for every new piece.
- Proof task: build the system for the daleel campaign across six
  formats and add a seventh from the rules alone.
- Measured by: the Arabic gate (4me) and the pre-hand-off checklist.
- Pass line: the seventh piece, made by a second automated maker from the
  rules alone, is called one of the set by 3 of 3 readers.
  Reference: the Cannes Lions integrated campaign shortlist, technique.
- State: partly built
- Backed by: skills/creative-director/frameworks/campaign-systems.md,
  skills/creative-director/frameworks/ad-format-library.md,
  skills/creative-director/checklists/pre-handoff.md
- Taught in: roles, repeats and the rule for a new piece in
  `frameworks/campaign-systems.md`; formats in
  `frameworks/ad-format-library.md` and `ad-format-library-2.md`; the gate
  in `checklists/pre-handoff.md`.
- Gap: No second-maker trial (an automated maker, key 4eg). Size M.

### CD09. Presenting and defending

- Mastery: presents routes so the client chooses on the idea, answers
  notes without folding, and records what changed and why.
- Proof task: answer five hostile notes on the daleel decision from the
  note-handling framework.
- Measured by: the review decision template and a second reader.
- Pass line: each answer holds the proposition or changes it with a
  stated reason; zero answers give way with no reason on file.
  Reference: the IPA agency-client practice guides, technique only.
- State: partly built
- Backed by: skills/creative-director/frameworks/handling-client-notes.md,
  skills/creative-director/examples/daleel-review-decision.md
- Taught in: answering notes in `frameworks/handling-client-notes.md`; the
  pitch and defence in `playbooks/pitch-and-defend-an-idea.md`; showing work
  in `playbooks/client-presentation.md`.
- Gap: No scored trial of answers (an automated reader, key 4eg). Size M.

Rows CD10 to CD18 continue in `creative-director-matrix-part-2.md`,
which links back here.
