# Skill matrix: the creative director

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

- **taste lint and score** (`packages/engine/src/marketing/taste-*.ts`):
  finds stock phrasing; computes a scored sheet and refuses a sheet the
  maker scored.
- **preflight** (`packages/engine/src/marketing/preflight*.ts`): holds
  claims, offers and sensitive words that lack evidence.
- **gulf calendar** (`packages/engine/src/marketing/gulf-calendar-*.ts`):
  Ramadan and Eid dates and the consumer window.
- **brief routes and review** (`brief-routes.ts`, `brief-review.ts`).
- **A reader panel**: three people who did not make the work, scoring
  on the pack's sheets. No tool; the proof names it where used.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 9. Not built: 1. Rows: 12.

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
- Gap: the review tool finds faults in a client brief, not the strength
  of a written proposition; no blind-reader trial has been run.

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
- Gap: no panel trial; nothing checks that routes differ in mechanism.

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
- Gap: the swap test is described, never run; no recorded readers.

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
- Gap: none for the mechanics. Whether the scores match a jury is not
  measured.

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
- Gap: the check reads one picture; no cross-frame consistency read.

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
- Gap: dates and cliches are checked; tone and image are not.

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
  packages/studio/src/layout-check.ts,
  packages/brand-kit/src/lockups.ts
- Gap: layout is measured; weight match between scripts is not.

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
- Gap: no second-person trial.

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
- Gap: no scored trial of answers.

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
- Gap: none for the gates. They hold work for a person; they do not
  state that it is lawful.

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
  packages/brand-kit/src/guide.ts
- Gap: the blind guide task is built on recorded answers; the live
  model run waits for the key (4eg).

### CD12. Testing and learning

- Mastery: tests creative before and after launch, reads the result
  honestly and states what it does not show.
- Proof task: design a two-cell test for a social ad and read a result
  with a planted false lift.
- Measured by: the measurement pack's test checks and a second reader.
- Pass line: the false lift is called not proven; the sample and
  duration are stated before the result. Reference: the Meta and
  Google published lift-test methods, technique only.
- State: not built
- Backed by: skills/creative-director/playbooks/creative-testing.md,
  skills/creative-director/frameworks/pre-testing.md
- Gap: no tool reads a test result; the pack has not been trialled.
