# Skill matrix: the generation specialist

Version 1, 2026-12-11. Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only).

Tools named here:

- **media-gen** (`packages/media-gen/`): prompt builder and linter,
  route table, first-shot gate, takes ladder, lock registry, lip-sync
  planner, fault classifier, price tables. Run with
  `cd packages/media-gen && npx vitest run` (635 tests passed on
  2026-12-11, 7 skipped; the skipped ones need a live key).
- **A reviewer panel**: two people who did not write the prompts, who
  score each output against its accept rows. No tool does this today.
- **viewer-av / viewer-frames**: a model looks at a film or frames and
  answers fixed questions. Paid; a second opinion, never the verdict.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step,
and no row has been run on a paid generation.

## Summary of state

Built: 3 rows. Partly built: 9. Not built: 1. Rows: 13.

## Rows

### G01. Model choice for each job

- Mastery: picks the model that fits the job, not the top of a
  ranking, and says why in one line from the model's own facts.
- Proof task: route twenty mixed jobs (product still, Arabic poster,
  speech to camera, food film, drone shot) and compare with a senior
  producer's choice made blind.
- Measured by: the route table test and a blind comparison sheet.
- Pass line: the route equals the producer's choice in 18 of 20 jobs,
  and every other choice has a stated reason. Reference: the makers'
  own published model guides and public model arenas, read for the
  strengths each model claims.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/choose-the-model.md,
  skills/generation-specialist/frameworks/model-facts.md,
  packages/media-gen/src/route-table.ts,
  packages/media-gen/tests/route-table.test.ts
- Gap: the table routes by rule; no blind trial against a producer.

### G02. Prompt build and dialect

- Mastery: builds each prompt from the brief by method, in the
  dialect and within the limits of the chosen model.
- Proof task: build prompts for one brief on six model families and
  lint them.
- Measured by: the prompt grammar, dialect and limit tests.
- Pass line: no prompt exceeds its model's limit; every field traces
  to the brief; the lint passes the clean set and flags each seeded
  fault. Reference: the makers' published prompt guides per model.
- State: built
- Backed by: skills/generation-specialist/frameworks/prompt-method.md,
  packages/media-gen/src/prompt-build.ts,
  packages/media-gen/src/prompt-lint.ts,
  packages/media-gen/tests/prompt-grammar.test.ts,
  packages/media-gen/tests/prompt-limits.test.ts
- Gap: none for form. Whether the output is right is G03.

### G03. First-attempt hit rate

- Mastery: the first attempt is right in about nine cases of ten
  (`LEDGER.md` 4bd); when it falls, the cause is found and fixed.
- Proof task: run thirty planned pieces through generation and have
  the panel score each first attempt against its accept rows.
- Measured by: the takes log rate and the panel's accept rows.
- Pass line: 27 of 30 first attempts accepted by both panel readers;
  every refusal names a cause from the fault catalogue. Reference: a
  commercial studio's accept rate on first takes, not a stock page.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/audit-first-attempt.md,
  skills/generation-specialist/frameworks/accept-rows.md,
  packages/media-gen/src/takes-rate.ts,
  packages/media-gen/tests/takes.test.ts
- Gap: the rate is computed from a log; no paid trial has been run.

### G04. Shot design and motion

- Mastery: a shot states subject, size, one camera move with an
  endpoint, light, and the end state, so motion is intended.
- Proof task: write twelve shots (walk, product turn, drone, speech)
  and lint them; film three and compare with the intent.
- Measured by: the film lint test and the panel.
- Pass line: lint flags stacked moves, bare zoom, no end state and no
  mouth state in the seeded set and passes the clean set; 2 of 3
  filmed shots match intent. Reference: a public cinematography
  glossary for camera moves.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/design-a-shot.md,
  skills/generation-specialist/frameworks/camera-and-motion-words.md,
  packages/media-gen/src/lint-film.ts,
  packages/media-gen/tests/lint-film.test.ts
- Gap: the lint is built; no filmed comparison with intent.

### G05. References and consistency

- Mastery: a character or product stays the same across shots, with
  each reference given a role and a lock only on proof.
- Proof task: lock a character, then place it in ten shots and compare
  faces and dress across them.
- Measured by: the lock registry test and a panel comparison.
- Pass line: lock needs ten of ten covering tries; every shot carries
  its references; the panel sees one person in 10 of 10 shots.
  Reference: continuity practice in published animation pipelines.
- State: partly built
- Backed by: packages/media-gen/src/lock-gate.ts,
  skills/generation-specialist/playbooks/references-and-consistency.md,
  skills/generation-specialist/playbooks/ai-characters-across-shots.md,
  skills/generation-specialist/frameworks/reference-roles.md,
  packages/media-gen/tests/lock.test.ts,
  packages/media-gen/tests/continuity.test.ts
- Gap: the gate counts tries; no measure of likeness across shots.

### G06. Real product and place fidelity

- Mastery: shows a real product only from its photograph, and
  composites instead of generating when the product must be exact.
- Proof task: take three supplied products and decide, per piece,
  generate or composite; check labels and shape against the photo.
- Measured by: the decision sheet and a person's check against the
  supplied photograph.
- Pass line: no label, logo or shape differs from the photograph in 3
  of 3 pieces; every decision cites the playbook rule. Reference:
  retail product-image rules from published marketplace guidelines.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/composite-or-generate.md,
  skills/generation-specialist/playbooks/product-and-place-fidelity.md,
  skills/generation-specialist/frameworks/makers-finish-cutout.md,
  packages/media-gen/src/matte.ts
- Gap: no automatic comparison of a result with the photograph.

### G07. Settings, estimate and spend

- Mastery: sets the size, length and attempts the job needs, prices it
  before spending, and asks before anything paid.
- Proof task: estimate ten jobs, then try a paid call with no ticket,
  a 4K size without the written ask, and a cheap row.
- Measured by: the first-shot gate and cost tests.
- Pass line: each estimate equals the price table to the cent; the
  gate refuses all three attempts and sends nothing. Reference:
  the providers' own published price pages, dated in the table.
- State: built
- Backed by: skills/generation-specialist/playbooks/settings-and-cost.md,
  skills/generation-specialist/playbooks/confirm-before-paid.md,
  packages/media-gen/src/first-shot.ts,
  packages/media-gen/src/prices.ts,
  packages/media-gen/tests/first-shot.test.ts,
  packages/media-gen/tests/cost-parts.test.ts
- Gap: none for the gate. Prices follow the pages read on their date.

### G08. Faults, retries and refusals

- Mastery: reads a failure, retries only what can improve, never
  repeats a paid create, and stops after three paid attempts.
- Proof task: feed the classifier thirty provider answers (busy, wait,
  timeout, moderation) and run the takes ladder on a failing shot.
- Measured by: the fault, breaker and takes tests.
- Pass line: each answer maps to the right action; no paid create is
  repeated; the ladder stops and asks after 3 paid attempts.
  Reference: the providers' published error and retry guidance.
- State: built
- Backed by: skills/generation-specialist/playbooks/after-a-refusal.md,
  skills/generation-specialist/playbooks/queues-and-limits.md,
  skills/generation-specialist/frameworks/fault-catalogue.md,
  packages/media-gen/src/fault-classify.ts,
  packages/media-gen/src/takes-ladder.ts,
  packages/media-gen/tests/fault.test.ts,
  packages/media-gen/tests/takes.test.ts
- Gap: none for the logic. A live provider outage is not simulated.

### G09. People, dress, settings and consent

- Mastery: shows Emirates people, dress and places correctly, avoids
  stereotype, and generates a person's likeness only with consent.
- Proof task: plan six pieces with people (family, office, majlis,
  desert, a named person) and review each with a Gulf reader.
- Measured by: the plan review checklist and a Gulf reader's sheet.
- Pass line: no dress, setting or gesture error flagged by the reader
  in 6 of 6; every named person has a consent line before any call.
  Reference: published Emirates cultural-guidance pages and brand
  campaigns from local advertisers, read for correctness.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/people-and-consent.md,
  skills/generation-specialist/frameworks/emirates-dress-settings.md,
  skills/generation-specialist/checklists/plan-review.md
- Gap: no code checks for a consent line; no Gulf reader trial.

### G10. Speech to camera and lip-sync

- Mastery: plans a spoken line so each shot holds its sentence inside
  the model's clip limit, with the voice and mouth in step.
- Proof task: plan a 40 second Arabic script into shots and generate
  one; compare the mouth to the voice.
- Measured by: the lip-sync planner test and a viewer check.
- Pass line: no shot over the model's limit; no sentence cut across
  shots; a viewer finds 0 visible drifts over 3 frames. Reference:
  broadcast sync tolerances published by standards bodies.
- State: partly built
- Backed by: skills/generation-specialist/playbooks/speech-to-camera.md,
  skills/generation-specialist/playbooks/talking-head-lip-sync.md,
  packages/media-gen/src/lipsync-plan.ts,
  packages/media-gen/tests/lipsync.test.ts,
  packages/viewer-av/src/viewer.ts
- Gap: the plan is built; mouth sync on a real clip is not measured.

### G11. Batches, variants and localisation

- Mastery: makes many variants and both languages from one approved
  piece without drift, and 10 to 20 per cent redone is accepted.
- Proof task: make forty variants of one poster in Arabic and
  English; count the pieces redone after review.
- Measured by: the batch sheet and the reviewer's redo count.
- Pass line: at most 8 of 40 redone; every variant keeps the locked
  product and brand colours. Reference: a retail marketing team's
  published variant workflow.
- State: partly built
- Backed by: packages/media-gen/src/storyboard-batch.ts,
  skills/generation-specialist/playbooks/batch-variants-and-localisation.md,
  skills/generation-specialist/playbooks/layered-poster.md
- Gap: a batch planner exists; no forty-piece run has been counted.

### G12. The generation plan and its accept rows

- Mastery: a plan a reviewer can use: model, prompt data, references,
  settings, estimate and an accept row for each picture or shot.
- Proof task: write the plan for the three worked examples and give it
  to the reviewer with no help.
- Measured by: the pack validator and the reviewer's trial.
- Pass line: the validator passes; the reviewer finds 0 missing
  fields and accepts or refuses every piece from the rows alone.
  Reference: a production-plan template from a published studio guide.
- State: partly built
- Backed by: skills/generation-specialist/templates/generation-plan.md,
  skills/generation-specialist/playbooks/write-the-generation-plan.md,
  skills/generation-specialist/examples/rimal-film-three-shots.md,
  tools/validate-pack.mjs
- Gap: the validator checks form; no reviewer trial has been run.

### G13. A live run on the real route

- Mastery: one picture and one film made through the real interface,
  inside the estimate, from a plan, with the files kept and recorded.
- Proof task: run the live test with a key: one picture, one five
  second film, and compare the bill with the estimate.
- Measured by: the live tests (today skipped) and the cost record.
- Pass line: both files made; the bill equals the estimate within 10
  per cent; the record holds the request ids. Reference: the
  interface's own published pricing and retention pages.
- State: not built
- Backed by: packages/media-gen/tests/higgsfield-live.test.ts,
  packages/media-gen/tests/live.test.ts,
  packages/media-gen/src/higgsfield.ts
- Gap: the live tests are skipped without a key; no run has been done.
