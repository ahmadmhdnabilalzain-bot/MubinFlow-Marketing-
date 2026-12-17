# Skill matrix: the generation specialist

Version 3, 2026-12-11 (round 58: a Taught in field per row, against
the pack as it now stands; no state changed, since no tool run changed.
Version 2 was the round 49 audit; version 1 was round 39).
Owner direction: `LEDGER.md` 4en (mastery, a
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
- **A reviewer panel**: two blind model readers that did not write the
  prompts and score each output against its accept rows. `LEDGER.md`
  4er drops people from the loop: no row below claims a person scored
  anything; the client sees "checked by automated readers".
- **viewer-av / viewer-frames**: a model looks at a film or frames and
  answers fixed questions. Paid; a second opinion, never the verdict.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step,
and no row has been run on a paid generation.

## Summary of state

Built: 6 rows. Partly built: 12. Not built: 1. Rows: 19.

Re-marked on 2026-12-11 (round 49). The proofs re-run: media-gen (635
passed, 7 skipped; the skipped ones need a live key), viewer-av (53
passed), viewer-frames (20 passed), and a direct run of thirty
provider answers through the fault classifier (G08: 30 of 30 mapped
to a kind and an action, 0 unmapped). G01 to G13 keep their marks;
gaps of G01, G05, G09, G10 and G12 were corrected. G14 to G19 are new.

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
- Taught in: playbooks/choose-the-model.md, frameworks/model-families.md,
  model-facts.md, makers-picture.md, makers-video.md,
  higgsfield-index.md
- Backed by: skills/generation-specialist/playbooks/choose-the-model.md,
  skills/generation-specialist/frameworks/model-facts.md,
  packages/media-gen/src/route-table.ts,
  packages/media-gen/tests/route-table.test.ts
- Gap: the table routes by rule (route-table tests pass); `hf-bench`
  makes blind sheets under hidden names; no judged result and no
  producer's choice exist. A model judge needs the key (4eg).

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
- Taught in: frameworks/prompt-method.md, prompt-method-2.md,
  picture-prompt-anatomy.md, film-prompt-anatomy.md,
  playbooks/picture-prompt.md, film-from-a-still.md, film-from-words.md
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
- Taught in: playbooks/audit-first-attempt.md, frameworks/accept-rows.md,
  prompt-method-evidence.md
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
- Taught in: playbooks/design-a-shot.md, frameworks/camera-and-motion-words.md,
  film-lessons.md, playbooks/aerial-drone-and-time-lapse.md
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
- Taught in: playbooks/references-and-consistency.md,
  ai-characters-across-shots.md, mascot-held-across-clips.md,
  place-same-room-and-walkthrough.md, frameworks/reference-roles.md
- Backed by: packages/media-gen/src/lock-gate.ts,
  skills/generation-specialist/playbooks/references-and-consistency.md,
  skills/generation-specialist/playbooks/ai-characters-across-shots.md,
  skills/generation-specialist/frameworks/reference-roles.md,
  packages/media-gen/tests/lock.test.ts,
  packages/media-gen/tests/continuity.test.ts
- Gap: the gate counts tries (7 lock tests pass); a product or place
  lock waits for "one named person" (`lock-stress.ts`), which 4er
  removes, and nothing measures likeness across shots. Size M.

### G06. Real product and place fidelity

- Mastery: shows a real product only from its photograph, and
  composites instead of generating when the product must be exact.
- Proof task: take three supplied products and decide, per piece,
  generate or composite; check labels and shape against the photo.
- Measured by: the decision sheet and a `viewer-frames` check against the
  supplied photograph.
- Pass line: no label, logo or shape differs from the photograph in 3
  of 3 pieces; every decision cites the playbook rule. Reference:
  retail product-image rules from published marketplace guidelines.
- State: partly built
- Taught in: playbooks/composite-or-generate.md,
  product-and-place-fidelity.md, frameworks/makers-finish-cutout.md,
  recipes-cars-fashion-property.md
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
- Taught in: playbooks/settings-and-cost.md, confirm-before-paid.md,
  frameworks/automation-and-release-gate.md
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
- Taught in: playbooks/after-a-refusal.md, queues-and-limits.md,
  frameworks/fault-catalogue.md, fault-causes.md, fault-causes-film.md,
  fault-causes-pictures.md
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
- Taught in: playbooks/people-and-consent.md, crowd-people-and-contact.md,
  frameworks/emirates-dress-settings.md, uae.md
- Backed by: skills/generation-specialist/playbooks/people-and-consent.md,
  skills/generation-specialist/frameworks/emirates-dress-settings.md,
  skills/generation-specialist/checklists/plan-review.md
- Gap: no code in media-gen checks a consent line (searched on
  2026-12-11); `continuity.ts` only says characters are AI characters.
  The Gulf reader is a model and needs the key. Size M.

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
- Taught in: playbooks/speech-to-camera.md, talking-head-lip-sync.md,
  frameworks/makers-finish-voice-sync.md, sound-method-arabic-voice.md
- Backed by: skills/generation-specialist/playbooks/speech-to-camera.md,
  skills/generation-specialist/playbooks/talking-head-lip-sync.md,
  packages/media-gen/src/lipsync-plan.ts,
  packages/media-gen/tests/lipsync.test.ts,
  packages/viewer-frames/src/viewer.ts
- Gap: the plan is built, and `lipsync-check.ts` diffs the clip's
  transcript with the script, takes a mouth rating from the viewer and
  holds an Arabic usage record (tests pass on recorded answers); mouth
  sync on a real clip is not measured and the viewer needs the key.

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
- Taught in: playbooks/batch-variants-and-localisation.md, layered-poster.md,
  frameworks/gulf-method.md, gulf-method-voice-calendar.md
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
- Taught in: playbooks/write-the-generation-plan.md, frameworks/accept-rows.md,
  templates/generation-plan.md, checklists/plan-review.md,
  before-submit.md
- Backed by: skills/generation-specialist/templates/generation-plan.md,
  skills/generation-specialist/playbooks/write-the-generation-plan.md,
  skills/generation-specialist/examples/rimal-film-three-shots.md,
  tools/validate-pack.mjs
- Gap: the validator checks form; no reviewer has used a plan alone.
  A model reviewer is the stand-in under 4er and needs the key.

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
- Taught in: playbooks/confirm-before-paid.md, queues-and-limits.md, tools.md,
  frameworks/higgsfield-cookbook.md
- Backed by: packages/media-gen/tests/higgsfield-live.test.ts,
  packages/media-gen/tests/live.test.ts,
  packages/media-gen/src/higgsfield.ts
- Gap: the live tests are skipped without a key; no run has been done.

## Rows added in round 49

What a senior generation lead in a UAE agency owns that the first
thirteen rows did not hold: what is kept at a provider, a blind bench
for model choice, Arabic words in the picture, honest labels,
references turned into ideas and a script turned into a plan.

### G14. What a provider keeps

- Mastery: the provider's copy of a delivered file is deleted only
  after our copy is verified, and what stays is on record.
- Proof task: retain and delete five results, one with a bad copy and
  one for a provider whose page was not read.
- Measured by: the retain tests.
- Pass line: no delete before the copy matches; a provider with no read
  page gets no claim of deletion; the record holds no prompt or key.
  Reference: the providers' published retention pages.
- State: built
- Taught in: playbooks/after-a-refusal.md, queues-and-limits.md, tools.md
- Backed by: skills/generation-specialist/playbooks/after-a-refusal.md,
  packages/media-gen/src/retain-run.ts,
  packages/media-gen/src/retain-offers.ts,
  packages/media-gen/tests/retain.test.ts
- Gap: none for the logic (11 tests pass). No live delete was made.

### G15. A blind bench for model choice

- Mastery: model choice is settled by blind sheets of the same brief on
  several models, judged without the names, inside a cost ceiling.
- Proof task: bench four models on three briefs and read the blind
  sheet and the cost.
- Measured by: the bench tests and a model judge's ranking.
- Pass line: files under hidden names; the key file apart; the bench
  stops before a call that passes the ceiling; the judge ranks every
  sheet. Reference: public model arenas, read for method only.
- State: partly built
- Taught in: frameworks/model-facts.md, model-families.md,
  playbooks/choose-the-model.md, arabic-text-model-test.md
- Backed by: skills/generation-specialist/frameworks/model-facts.md,
  packages/media-gen/src/hf-bench.ts,
  packages/media-gen/src/hf-bench-page.ts,
  packages/media-gen/tests/higgsfield-bench.test.ts
- Gap: the bench mechanics pass; no judge ranks a sheet and no live run
  was made. Needs the key (4eg).

### G16. Arabic words in pictures and films

- Mastery: words on screen are laid by the layout, never drawn by a
  model, and Arabic text is read back from the final frame.
- Proof task: ask for a poster with Arabic words, confirm the gate
  refuses the prompt, lay the words by layout and read them back.
- Measured by: the first-shot gate test and `arabic-check` read-back.
- Pass line: a prompt asking for words on screen is refused; the laid
  words read back at 9 of 10 at 32 px. Reference: Unicode Arabic
  shaping rules.
- State: partly built
- Taught in: playbooks/arabic-text-model-test.md, layered-poster.md,
  frameworks/gulf-method-pictures.md
- Backed by: skills/generation-specialist/playbooks/layered-poster.md,
  packages/media-gen/src/first-shot.ts,
  packages/media-gen/tests/first-shot.test.ts,
  packages/arabic-check/src/readback.ts
- Gap: the refusal is tested; the read-back of a laid poster was not
  run (OCR language data is not installed here).

### G17. Honest labels on made pictures and films

- Mastery: every made file carries a record that it was made, with the
  model, the request sheet, the cost and the provider's own mark worded
  as the provider words it.
- Proof task: make five stand-in results and read each record.
- Measured by: the provenance record and its tests.
- Pass line: every record names who made it, with which model, at what
  cost; none holds a prompt, a key or a name. Reference: the
  Content Credentials specification.
- State: partly built
- Taught in: playbooks/write-the-generation-plan.md,
  frameworks/automation-and-release-gate.md, ai-production-chain.md
- Backed by: packages/media-gen/src/provenance.ts,
  skills/generation-specialist/playbooks/write-the-generation-plan.md,
  packages/media-gen/tests/higgsfield.test.ts
- Gap: the record is written; nothing checks that a delivered file
  carries it, and no credential is signed.

### G18. A reference turned into an idea, not a copy

- Mastery: a reference piece is broken down to shot size, move, light
  and timing, and a new spec is built from the idea; subject, cause and
  end state always come from the brief.
- Proof task: reverse three reference breakdowns to specs.
- Measured by: the prompt-reverse tests.
- Pass line: 0 values guessed; what cannot be read is named with
  where; a spec is built only when the gaps are filled. Reference: a
  public cinematography glossary.
- State: built
- Taught in: frameworks/prompt-reverse.md, playbooks/design-a-shot.md,
  frameworks/sample-patterns.md
- Backed by: skills/generation-specialist/playbooks/design-a-shot.md,
  packages/media-gen/src/prompt-reverse.ts,
  packages/media-gen/src/prompt-reverse-words.ts,
  packages/media-gen/tests/prompt-reverse.test.ts
- Gap: none for the mechanics. Whether the new piece is far enough
  from the reference is not measured.

### G19. A script turned into a plan of waves

- Mastery: a script becomes shots, a bible of locked anchors and a
  batch of jobs in waves, chained only inside a scene, each at or above
  its model's minimum length.
- Proof task: plan a three-scene script and read the waves and the
  refusals.
- Measured by: the storyboard tests.
- Pass line: no job with an unlocked asset; chains stay in their scene;
  a shot that cannot fit a clip is refused; markdown and CSV list every
  shot. Reference: a published storyboard and shot-list template.
- State: built
- Taught in: playbooks/make-a-full-film.md, write-the-generation-plan.md,
  frameworks/sample-patterns.md, ai-production-chain.md
- Backed by: packages/media-gen/src/storyboard-plan.ts,
  skills/generation-specialist/playbooks/write-the-generation-plan.md,
  packages/media-gen/src/storyboard-batch.ts,
  packages/media-gen/src/storyboard-export.ts,
  packages/media-gen/tests/storyboard.test.ts
- Gap: none for the planning. No piece planned was made.
