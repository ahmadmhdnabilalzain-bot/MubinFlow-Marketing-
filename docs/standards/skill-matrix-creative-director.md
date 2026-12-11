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
- **A reader panel**: three automated readers that did not make the
  work, scoring on the pack's sheets. No tool; the proof names it.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Round 49 audit (2026-12-11)

Every row was re-marked against code run in this audit: `pnpm
install`, Ghostscript added to the host, OCR data fetched for
arabic-check, then the named package tests (see
`docs/assessment/audit-49/brand.md` for the runs). Where a row names
a second reader, reviewer or panel of people, read automated model
readers (`LEDGER.md` 4er): they run on recorded answers until the key
(4eg), so a pass line that needs them is at most `partly built`. A
row with only pack text and no code is `not built`. Nothing here says
a person checked anything.

## Summary of state

Built: 2 rows. Partly built: 15. Not built: 1. Rows: 18.

## Rows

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
- Measured by: the routes sheet; a reader panel of three.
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
- Measured by: the swap test and a reader panel.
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
- State: built
- Backed by: packages/engine/src/marketing/taste-score.ts,
  packages/engine/src/marketing/taste-lint.ts,
  packages/engine/tests/marketing/taste-score.test.ts,
  skills/creative-director/frameworks/critique-method.md
- Taught in: naming lines and phrasing a note in
  `frameworks/critique-method.md`; the sign-off sheet in
  `checklists/signoff-review.md`; the decision record in
  `playbooks/review-decision.md` and `templates/review-decision.md`;
  chairing in `playbooks/meeting-creative-review.md`.
- Gap: None for the mechanics (taste-score and taste-lint tests pass). Whether
  scores match a jury is not measured. A scorer model waits for the key.

### CD05. Art direction of generated images

- Mastery: briefs a generator or photographer so the frames share one
  light, lens, palette and grain, and rejects off-look frames.
- Proof task: direct six frames for one campaign and reject any that
  break the look.
- Measured by: the picture checks in packages/finish and a reader panel.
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
  packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/src/marketing/taste-entries-gulf.ts
- Taught in: phase tone in `frameworks/ramadan-phases.md`, with
  `ramadan-copy.md`, `ramadan-image.md`, `ramadan-sound.md` and
  `playbooks/ramadan-and-eid-creative.md`; faith, symbols and representation
  in `frameworks/cultural-sensitivity.md` and
  `checklists/cultural-review.md`; `uae.md`.
- Gap: Calendar and Gulf cliche checks pass (gulf-calendar, taste lint). Tone
  and image are not checked; the Gulf reader is a model on recorded answers.
  Size M.

### CD07. Typography in two scripts

- Mastery: chooses and pairs Arabic and Latin faces so they look like
  one family, with sizes that hold on a phone.
- Proof task: set one headline and one body in both scripts and measure
  weight, size and line height.
- Measured by: studio layout check and the brand-kit pairing code.
- Pass line: no cut or colliding words; text at or above 24 px on a
  1080 px canvas; stroke weight within 10 percent between scripts.
  Reference: the Latin and Arabic pairing practice of Type Network
  and Khatt Foundry, technique only.
- State: partly built
- Backed by: skills/creative-director/frameworks/typography-arabic-latin.md,
  packages/studio/src/layout-check.ts, packages/brand-kit/src/lockups.ts,
  packages/vector-kit/src/weight.ts
- Taught in: pairing and sizes in `frameworks/typography-arabic-latin.md`;
  logo marks in `frameworks/logo-identity.md`; colour in
  `frameworks/colour-accessibility.md`.
- Gap: Layout is measured; vector-kit matchWeights now measures the stroke
  match between scripts but nothing calls it from this role. Size S.

### CD08. Campaign system

- Mastery: one idea built into a system: roles for each format, what
  repeats, what flexes, and a rule for every new piece.
- Proof task: build the system for the daleel campaign across six
  formats and add a seventh from the rules alone.
- Measured by: a reader panel and the pre-hand-off checklist.
- Pass line: the seventh piece, made by a second person from the rules
  alone, is called one of the set by 3 of 3 readers.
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
  skills/creative-director/playbooks/pitch-and-defend-an-idea.md,
  skills/creative-director/examples/daleel-review-decision.md
- Taught in: answering notes in `frameworks/handling-client-notes.md`; the
  pitch and defence in `playbooks/pitch-and-defend-an-idea.md`; showing work
  in `playbooks/client-presentation.md`.
- Gap: No scored trial of answers (an automated reader, key 4eg). Size M.

### CD10. Claims and rights in creative

- Mastery: no claim, offer, face, music or image goes to a client
  without the evidence or licence on file.
- Proof task: run a draft with planted claims and a lapsed licence
  through the gates.
- Measured by: preflight and rights gate tests.
- Pass line: every planted fault is held with its place; a clean draft
  passes; zero claims cleared without evidence. Reference: ASA CAP
  Code and the UAE advertising rules the pack cites, as written.
- State: built
- Backed by: packages/engine/src/marketing/preflight-claims.ts,
  packages/engine/src/marketing/rights-gate.ts,
  packages/engine/tests/marketing/preflight.test.ts,
  packages/engine/tests/marketing/rights-gate.test.ts,
  skills/creative-director/playbooks/rights-clearance.md
- Taught in: the rights log in `playbooks/rights-clearance.md`; refused
  tactics in `frameworks/ad-rejections.md`; sign-off checks in
  `checklists/signoff-review.md`.
- Gap: None for the gates (preflight and rights-gate tests pass). They hold
  work; they do not say it is lawful.

### CD11. Brand guidelines

- Mastery: a guide a blind model can use: voice, image, type, colour and
  misuse, with the reason for each rule.
- Proof task: write the rimal guidelines and give them to a blind
  model with three tasks.
- Measured by: the blind guide task's result; the brand-kit guide
  page.
- Pass line: the blind guide task completes 3 of 3 tasks correctly on the
  first attempt using the guide alone. Reference: the public brand
  guidelines of a national identity, read for structure only.
- State: partly built
- Backed by: skills/creative-director/playbooks/brand-guidelines.md,
  skills/creative-director/examples/rimal-brand-guidelines.md,
  skills/creative-director/templates/brand-guidelines.md,
  packages/brand-kit/src/guide.ts, packages/stranger-test/src/guide-run.ts
- Taught in: anatomy and the need-versus-theatre test in
  `playbooks/brand-guidelines.md`; voice in
  `playbooks/brand-voice-messaging.md`; naming and structure in
  `frameworks/brand-architecture-naming.md`; upkeep in
  `playbooks/consistency-governance.md`; the filled case in
  `examples/rimal-brand-guidelines.md`.
- Gap: The blind guide task exists and measures placements; it runs on
  recorded answers until the key (4eg). Size S.

### CD12. Testing and learning

- Mastery: tests creative before and after launch, reads the result
  honestly and states what it does not show.
- Proof task: design a two-cell test for a social ad and read a result
  with a planted false lift.
- Measured by: the measurement pack's test checks and a second reader.
- Pass line: the false lift is called not proven; the sample and
  duration are stated before the result. Reference: the Meta and
  Google published lift-test methods, technique only.
- State: partly built
- Backed by: skills/creative-director/playbooks/creative-testing.md,
  skills/creative-director/frameworks/pre-testing.md,
  packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts
- Taught in: cells, sample and reading a result in
  `playbooks/creative-testing.md`; before launch in
  `frameworks/pre-testing.md`; brand against sales in
  `frameworks/long-and-short.md`.
- Gap: Was not built. Sample size, weeks and the verdict now exist (60 admath
  tests pass). Run here: baseline 2 percent, lift 25 percent needs 13,807 a
  group, 2 weeks at 20,000 a week; 100 of 5,000 against 112 of 5,000 gives p
  0.40, 'no clear winner yet'; 8 of 400 against 12 of 400 is refused. Missing:
  creative test design (cells, brand lift setup) as code. Size M.

### CD13. Category and rival creative audit

- Mastery: Reads what rivals run, in which formats and with what claim, and
  finds the open ground before routes are drawn.
- Proof task: Audit five rivals of a fixture client and name the open ground.
- Measured by: web reader pages and the pack's reference sheet.
- Pass line: Every claim about a rival cites its page and date; the open
  ground is stated in one line.
- State: partly built
- Backed by: packages/web-read/src,
  skills/creative-director/frameworks/reference-analysis.md
- Taught in: reading a reference or a rival in
  `frameworks/reference-analysis.md`; the strategy's brand direction in
  `playbooks/strategy-brand-review.md`.
- Gap: Public pages can be read; no ad library reader (a connection) and no
  rival scoring code. Size M.

### CD14. Talent, influencers and permits

- Mastery: Briefs, casts and clears talent and creators, with the UAE
  advertiser permit, paid labels and usage terms on file.
- Proof task: Run a creator brief with no permit and an unlabelled paid post.
- Measured by: engine preflight endorsement gate and rights gate.
- Pass line: Both faults are held; usage term and fee are on file; no
  signature is made for the client.
- State: partly built
- Backed by: packages/engine/src/marketing/preflight-endorsement.ts,
  packages/engine/src/marketing/rights-gate.ts,
  skills/creative-director/frameworks/freelancers-studios-talent.md
- Taught in: vendors, studios and talent terms in
  `frameworks/freelancers-studios-talent.md` and
  `checklists/vendor-and-craft-checks.md`; creators in
  `playbooks/brief-a-creator.md`; rights in `playbooks/rights-clearance.md`.
- Gap: The gates read the post and the licence record; no check of a creator's
  permit against a register. Size M.

### CD15. Production direction and budgets

- Mastery: Writes a treatment, shot list and costed plan a producer could
  price, with what is generated and what is shot.
- Proof task: Write the plan for a 30 second spot with two cost bands.
- Measured by: A costing function over the plan (none for creative).
- Pass line: Every line has a unit cost and source; the total adds up;
  generated and shot are separate.
- State: not built
- Backed by: skills/creative-director/frameworks/production-budgets.md,
  skills/creative-director/playbooks/production-direction.md
- Taught in: the costed plan in `frameworks/production-budgets.md`; the
  shoot in `playbooks/production-direction.md`; generated against shot in
  `frameworks/ai-asset-direction.md`.
- Gap: Pack text only; costing code belongs to another role and is not called
  from here. Size M.

### CD16. Platform-native creative

- Mastery: Makes work that fits each feed: hook in the first second, sound-off
  reading, native format and safe zones.
- Proof task: Cut one idea into a Reel, a Story and a feed post.
- Measured by: brand-kit safe-zone check and layout check.
- Pass line: No element in an unsafe band; text at or above 24 px; the hook
  frame is named for each cut.
- State: partly built
- Backed by: packages/brand-kit/src/safe-check.ts,
  skills/creative-director/frameworks/platform-native-creative.md
- Taught in: every ratio from one piece in
  `frameworks/platform-native-creative.md`; paid formats in
  `frameworks/ad-format-library.md` and `ad-format-library-2.md`.
- Gap: Zones and sizes are checked; hook and sound-off reading are not. Size
  M.

### CD17. Creative operations at volume

- Mastery: Runs briefs, reviews and sign-offs for many clients a day, with one
  gate and one record per piece.
- Proof task: Run ten pieces through the taste gate and list refusals.
- Measured by: taste-score gate and the pack's consistency governance.
- Pass line: A sheet scored by its maker is refused; each refusal names its
  line; every piece has a record.
- State: partly built
- Backed by: packages/engine/src/marketing/taste-score.ts,
  skills/creative-director/frameworks/creative-operations.md,
  skills/creative-director/playbooks/consistency-governance.md
- Taught in: rounds, records and one gate in
  `frameworks/creative-operations.md`; the audit in
  `playbooks/consistency-governance.md`; coaching in
  `frameworks/coaching-makers.md`; the yardsticks in
  `frameworks/craft-standards-awards.md`.
- Gap: The gate refuses a maker-scored sheet; no scorer runs on a batch until
  the key (4eg). Size M.

### CD18. GCC adaptation

- Mastery: Adapts one idea for Saudi, Qatar, Kuwait, Bahrain and Oman: dates,
  tone, dialect and what each market bars.
- Proof task: Adapt a UAE Ramadan idea for Saudi and Kuwait.
- Measured by: gulf calendar data and the Gulf reader.
- Pass line: Every dated beat lies in its market's phase; each of the
  five markets has its wording risks named.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-data.ts,
  skills/creative-director/frameworks/cultural-sensitivity.md
- Taught in: market differences in `frameworks/cultural-sensitivity.md` and
  `uae.md`; sector craft in `frameworks/sector-government.md`,
  `sector-real-estate.md`, `sector-luxury.md`, `sector-hospitality.md` and
  `sector-fmcg.md`.
- Gap: Dates for the six states exist; per-market tone and prohibition rules
  are pack text. Size M.
