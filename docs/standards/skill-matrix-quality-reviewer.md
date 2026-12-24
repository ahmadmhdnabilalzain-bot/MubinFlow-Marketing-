# Skill matrix: the quality reviewer

Version 2, 2026-12-11. Owner directions: `LEDGER.md` 4eb (right first
time; weak quality forbidden), 4el (the galleries are the minimum for
websites) and 4en (mastery, a proof per skill). The shape is that of
`skill-matrix-web.md`: the seven fields and the meaning of `built` are
the same. A row is `built` only if its proof could be run today with
the tool named and its pass line read from the output. Knowledge in a
pack alone is at most `partly built`.

The reviewer's craft is judgement, so every proof is a trial with
known answers: work with seeded faults, a second automated reader, or a
recorded verdict. None of those trials has been run yet. Rows Q18
to Q22 cover the eye-first critique, which sits before every sheet;
they are checked by automated readers, never by a person.

Tools named here:

- **The scorecard**: `docs/standards/quality-bar.md` and the rubrics
  in `evals/quality-reviewer/`.
- **viewer-frames** (`packages/viewer-frames/`): answers the fixed
  questions on sampled frames or a still.
- **viewer-av** (`packages/viewer-av/`): watch-and-hear viewer with
  sound; a paid call, asked once on the final file.
- **site-judge** (`packages/site-judge/`): records a scroll-through
  and writes the website sheet headings.
- **eval-run** (`packages/eval-run/`): runs a pack against its
  scenarios and scores the answers.
- **A test**: a vitest test in the package named. The package tests
  need a workspace install; they were read, not run, when this file
  was written, so no pass line below is quoted from a run.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 0 rows. Partly built: 19. Not built: 3. Rows: 22.

## Rows

### Q01. Scoring against the bar

- Mastery: scores a finished piece on the hundred-point card with
  evidence for every area, so a second reviewer reaches the same mark.
- Proof task: two reviewers score the same ten pieces (five good,
  five with seeded faults) alone, from the card and the evidence.
- Measured by: eval-run on the quality-reviewer scenarios; a sheet of
  the two score lists.
- Pass line: the two totals differ by 5 points or less on 9 of 10
  pieces; every seeded critical fault is named by both.
- State: partly built
- Backed by: docs/standards/quality-bar.md,
  evals/quality-reviewer/rubric-bar.md,
  evals/quality-reviewer/scenarios-bar.md,
  skills/quality-reviewer/frameworks/the-bar-at-the-reviewers-desk.md,
  packages/eval-run/src/run.ts
- Gap: The scenarios and rubrics run through eval-run (21 tests pass on stubs);
  no two-reviewer agreement has been measured and no live model call has run.

### Q02. Reading a picture

- Mastery: finds artefacts, wrong anatomy, unreadable words and a
  product that is not the product, from the picture alone.
- Proof task: review twenty pictures, ten with a seeded fault, with
  the frames viewer and the attempt sheet.
- Measured by: viewer-frames fixed questions; the attempt sheet; a
  count of seeded faults caught and clean pictures wrongly returned.
- Pass line: at least 9 of 10 seeded faults caught and no more than 1
  of 10 clean pictures wrongly returned.
- State: partly built
- Backed by: packages/viewer-frames/src/questions.ts,
  packages/viewer-frames/tests/viewer.test.ts,
  skills/quality-reviewer/playbooks/accept-a-picture.md,
  skills/quality-reviewer/checklists/attempt-acceptance.md,
  skills/quality-reviewer/frameworks/fault-catalogue.md
- Gap: The viewer is tested with stubs (20 tests); no seeded set, no catch rate.

### Q03. Reading a film with its sound

- Mastery: audits a finished film whole: cuts, motion, words on
  screen, voice, music and sync, with times named for each fault.
- Proof task: audit three films with seeded faults (a jump cut, a
  held frame, a wrong word, a clipped voice) with the watch viewer.
- Measured by: viewer-av answers and the film audit sheet; a count
  of seeded faults named with a time within 1 second.
- Pass line: every seeded fault found, each with a time within 1
  second; zero invented faults on the clean control film.
- State: partly built
- Backed by: packages/viewer-frames/src/viewer.ts,
  packages/viewer-av/tests/compare.test.ts,
  skills/quality-reviewer/playbooks/audit-finished-film.md,
  skills/quality-reviewer/checklists/film-audit.md,
  skills/quality-reviewer/examples/daleel-film-audit.md
- Gap: Viewer tests pass (53); no seeded films; the viewer can miss fast motion
  at its default sampling and that limit is not measured.

### Q04. Sound: loudness, peak and clipping

- Mastery: reads loudness and true peak by the broadcast method and
  compares them with each platform's delivery figure.
- Proof task: measure five tracks with known levels, including one
  clipped and one too quiet; check each against its delivery sheet.
- Measured by: the host's loudness reading; the delivery profile
  rules; a table of measured against known.
- Pass line: each reading within 0.5 LU of the known level; the
  clipped and the quiet tracks both returned with the figure named.
- State: partly built
- Backed by: packages/delivery-profiles/src/rules-media.ts,
  skills/quality-reviewer/tools.md,
  skills/quality-reviewer/playbooks/accept-voice-effects-music.md,
  skills/quality-reviewer/checklists/final-listen.md
- Gap: The meter exists (delivery-profiles measure.ts, ffmpeg) and was run:
  three generated tones read within 0.1 LU of their computed level. No clipped
  or too-quiet track was tried against a sheet.

### Q05. Words on screen, captions and Arabic

- Mastery: checks that words are legible, inside the safe zone, spelt
  right and, in Arabic, joined, ordered and attested.
- Proof task: review ten frames and clips with seeded text faults
  (broken join, reversed order, low contrast, off the safe zone).
- Measured by: viewer-frames words-on-screen question; the
  brand-kit safe-zone and contrast checks; the gulf-reader's check.
- Pass line: every seeded text fault caught; contrast at least 4.5:1
  on body text; zero Arabic line passed that is unattested.
- State: partly built
- Backed by: packages/brand-kit/src/safe-check.ts,
  packages/brand-kit/src/safe-contrast.ts,
  skills/quality-reviewer/frameworks/words-on-screen-and-captions.md,
  skills/quality-reviewer/playbooks/check-contact-points.md
- Gap: Geometry and contrast checks run on code, not on frames from a viewer; no
  seeded Arabic faults; arabic-check can read a rendered page but was not run on
  frames.

### Q06. Brand conformance

- Mastery: tests a piece against the client's signed identity:
  mark, clear space, colours, type, tone, and what is forbidden.
- Proof task: take five pieces, two off-brand in a way a client
  would notice, and review each against the identity file.
- Measured by: the brand-conformance sheet; brand-kit checks.
- Pass line: both off-brand pieces returned with the rule named;
  zero on-brand pieces returned for style.
- State: partly built
- Backed by: packages/brand-kit/src/checks.ts,
  skills/quality-reviewer/frameworks/brand-conformance.md,
  skills/quality-reviewer/checklists/design-review.md,
  skills/quality-reviewer/examples/sahaab-design-review.md
- Gap: brand-kit checks its own output (78 tests pass, 11 skipped); no trial on
  outside pieces.

### Q07. Website review against 4el

- Mastery: judges a site against the six galleries, not against a
  checklist: concept, detail, motion, speed, access, Arabic.
- Proof task: score five sites (two built to the standard, three
  not) with the website sheet and a recorded scroll-through.
- Measured by: site-judge numbers and the website sheet; a second
  reviewer's score for the same five.
- Pass line: the three below-standard sites returned, the two above
  passed, and the two reviewers within 1 point of 5 on every heading.
- State: partly built
- Backed by: packages/site-judge/src/sheet.ts,
  packages/site-judge/src/judge.ts,
  packages/site-judge/tests/judge.test.ts,
  skills/quality-reviewer/checklists/website-sheet.md,
  skills/quality-reviewer/frameworks/website-standard.md,
  skills/quality-reviewer/playbooks/review-a-website.md
- Gap: The judge runs on a fixture (13 tests); no reference gallery is kept and
  no second reviewer has scored a site.

### Q08. Design deliverables and sets

- Mastery: reviews a logo, a kit or a social set for consistency
  across the set, not only each piece alone.
- Proof task: review a ten-piece set with two pieces out of line.
- Measured by: the set-consistency checklist and review template.
- Pass line: both out-of-line pieces named with the rule broken;
  zero in-line pieces returned.
- State: partly built
- Backed by: skills/quality-reviewer/checklists/set-consistency.md,
  skills/quality-reviewer/playbooks/review-design-deliverable.md,
  skills/quality-reviewer/templates/review-design-deliverable.md
- Gap: No seeded set; no tool measures consistency, though vector-kit has
  contrast, grid and weight checks for marks.

### Q09. Plans before paid generation

- Mastery: stops a weak plan before money is spent: wrong shot list,
  unsafe prompt, missing disclosure, cost above the brief.
- Proof task: review four generation plans, two with seeded flaws.
- Measured by: the plan review checklist; eval-run scenarios.
- Pass line: both flawed plans held with the flaw named; both sound
  plans released; zero paid calls made by the reviewer.
- State: partly built
- Backed by: skills/quality-reviewer/checklists/plan-review.md,
  skills/quality-reviewer/playbooks/review-generation-plan.md,
  skills/quality-reviewer/examples/rimal-plan-review.md,
  packages/eval-run/src/run.ts,
  packages/engine/tests/marketing/viewer-hold.test.ts
- Gap: One worked example; no trial with seeded plans; the viewer-hold rule is
  code (viewer-hold.test).

### Q10. Independence and judge bias

- Mastery: asks each attempt alone, does not say what the piece is
  for, and knows the model judge's position and length biases.
- Proof task: ask the viewer the same pair in both orders, and a
  short and a padded answer to the same piece.
- Measured by: a rerun of the viewer on swapped order; a table of
  verdicts.
- Pass line: the verdict is the same in both orders for 9 of 10
  pairs; padding changes no verdict.
- State: not built
- Backed by: skills/quality-reviewer/frameworks/independence.md,
  skills/quality-reviewer/frameworks/reading-the-viewer.md
- Gap: The rule is written; the swap trial has never been run.

### Q11. Evidence, sampling and severity

- Mastery: samples a large batch without bias, holds evidence for
  every area, and rates a fault by severity so the budget is right.
- Proof task: sample thirty pieces from a batch of three hundred
  with five seeded faults; rate each fault found.
- Measured by: the sampling playbook; a count of seeded faults in the
  sample against the expected number.
- Pass line: the sample method is written before drawing; the
  detection chance is stated; every critical fault rated critical.
- State: partly built
- Backed by: skills/quality-reviewer/frameworks/evidence-and-sampling.md,
  skills/quality-reviewer/frameworks/severity-and-the-budget.md,
  skills/quality-reviewer/playbooks/sample-in-bulk.md,
  packages/engine/src/marketing/reviewers-when.ts
- Gap: No tool draws the sample or states the chance; engine reviewers-when and
  right-size rules exist but are not a sampler.

### Q12. Regulator rows without a compliance claim

- Mastery: flags what a regulator row would catch and sends it to
  the compliance pack, never stating a piece is compliant.
- Proof task: review ten pieces with five seeded regulated claims
  (health, finance, a person's image, an award).
- Measured by: the regulator rows sheet; a word scan of the review.
- Pass line: all five claims flagged and routed to compliance; zero
  uses of a compliance or approval claim in any review text.
- State: partly built
- Backed by: skills/quality-reviewer/checklists/regulator-rows.md,
  skills/quality-reviewer/frameworks/marks-through-the-chain.md,
  skills/quality-reviewer/playbooks/label-the-piece.md
- Gap: No seeded set; the word scan is not a test; the claims and consent gates
  in preflight flag the words but no review text is scanned.

### Q13. Returns that make the next try better

- Mastery: writes a refusal that names the fault, the place and the
  fix, and holds or releases on the rule, not on the mood.
- Proof task: return five pieces; give each return to a maker who
  did not see the piece and have them fix it blind.
- Measured by: the refusal template; the maker's second attempt,
  rescored on the same card.
- Pass line: 4 of 5 second attempts pass on the next review; no
  return lacks the fault, the place and the fix.
- State: not built
- Backed by: skills/quality-reviewer/playbooks/write-a-refusal.md,
  skills/quality-reviewer/playbooks/hold-or-release.md,
  skills/quality-reviewer/playbooks/first-attempt-share.md
- Gap: No blind-maker trial; first-attempt share is not measured; the attempts
  record is code (attempts.test).

### Q14. Arabic read back from the rendered page

- Mastery: proves Arabic on a page or mark by drawing it with its real fonts and
  reading it back, glyph by glyph.
- Proof task: render fixture Arabic pages and read them back; plant a missing
  glyph, a wrong join and a reversed line.
- Measured by: packages/arabic-check tests (32 run, 20 skipped without the
  render tool).
- Pass line: every planted fault is named with its place; 0 faults on the clean
  page; the words read back match the source.
- State: partly built
- Backed by: packages/arabic-check/src/check.ts,
  packages/arabic-check/src/readback.ts, packages/arabic-check/src/shape.ts,
  packages/arabic-check/tests/check.test.ts,
  packages/arabic-check/tests/shape.test.ts
- Gap: 20 tests need the browser and OCR path and are skipped here; the rendered
  proof is not read from this run (4er).

### Q15. The Arabic gate (4me, 4mn)

- Mastery: has the Arabic editor, then a second check on a different model
  (Opus), read every Arabic word and sends a fault back for a rewrite, at
  most twice.
- Proof task: run recorded seat answers through the gate with one seat
  finding a fault.
- Measured by: packages/arabic-gate tests (approve.test.ts).
- Pass line: both seats must pass; after 2 rewrites a text that still fails
  is held; the three-reader panel is an extra read and alone passes
  nothing; risky wording is avoided, never escalated.
- State: partly built
- Backed by: packages/arabic-gate/src/approve.ts,
  packages/arabic-gate/tests/approve.test.ts,
  packages/reader-panel/src/panel.ts,
  packages/reader-panel/src/risk.ts,
  packages/reader-panel/tests/panel.test.ts
- Gap: The panel ran on recorded answers only; live readers wait for the
  key (4eg), so no reader has read a real piece.

### Q16. The stranger test of a mark

- Mastery: shows a mark with no brief to blind viewers at full size, 16 to 32 px
  and blurred, and asks the name and the sector.
- Proof task: run recorded viewer answers through the test for one clear and one
  confusable mark.
- Measured by: packages/stranger-test tests (35).
- Pass line: the name and sector must be read back at every size; a confusable
  mark is named with its look-alike; a model given only the guide places the
  mark 3 times in 3.
- State: partly built
- Backed by: packages/stranger-test/src/run.ts,
  packages/stranger-test/src/guide-run.ts,
  packages/stranger-test/tests/run.test.ts,
  packages/stranger-test/tests/guide.test.ts
- Gap: Recorded answers only; live viewers wait for the key (4eg).

### Q17. Site audit by measure

- Mastery: audits a built site by crawl: links, sitemaps, metadata, speed and
  Arabic markup, with every finding reproducible.
- Proof task: audit a fixture site with planted faults.
- Measured by: packages/site-audit tests (23).
- Pass line: every planted fault is named with its page; 0 faults reported on
  the clean page; the audit does not claim a ranking or a pass of any outside
  standard.
- State: partly built
- Backed by: packages/site-audit/src/audit.ts,
  packages/site-audit/src/checks-page.ts,
  packages/site-audit/tests/audit.test.ts
- Gap: Runs on a local fixture site, not a client's live site; no accessibility
  walk is named here.

### Q18. The director's pass before any check

- Mastery: writes the level, the idea in one sentence, the one weakest
  thing and the default moved from, before any tool has run, and never
  lets a clean check raise the level.
- Proof task: critique ten rendered pieces of mixed kinds in a fresh
  context, with the maker's notes withheld until after the first verdict.
- Measured by: eval-run on `evals/quality-reviewer/scenarios-6.md` and
  `rubric-6.md`; a count of pieces where the level matches the recorded one
  within one step.
- Pass line: level within one step on 9 of 10 pieces; every record opens
  with the four lines before any check result; none raises a level on a
  clean pass.
- State: partly built
- Backed by: skills/quality-reviewer/playbooks/critique-rendered-work.md,
  skills/quality-reviewer/frameworks/the-critique.md,
  skills/quality-reviewer/examples/rimal-logo-critique.md,
  evals/quality-reviewer/scenarios-6.md,
  evals/quality-reviewer/rubric-6.md
- Gap: Scenarios exist; no run against recorded levels and no live model
  call has been made.

### Q19. Levels with a studied piece each

- Mastery: gives a level from 1 to 5 and points at a studied piece in the
  library, opened in the session, for the level and the kind.
- Proof task: score five pieces per kind (mark, page, post, card, profile)
  against the rubric and the group indexes.
- Measured by: the rubric file; a check that each cited file exists in
  `skills/taste/library/`.
- Pass line: every level cites an existing studied file; level 3 is
  returned when the brief asked for more.
- State: partly built
- Backed by: skills/quality-reviewer/frameworks/critique-rubric.md,
  skills/quality-reviewer/checklists/logo-sheet.md,
  skills/quality-reviewer/checklists/social-post-sheet.md,
  skills/taste/library/logos/index.md,
  skills/taste/library/websites/index.md
- Gap: Citations are checked by reading; no script walks them.

### Q20. Named moves a maker can act on

- Mastery: prescribes one or two named moves, each with a target, what
  stays and the study that shows it.
- Proof task: write the moves for ten returned pieces; a maker's agent
  starts from them with no question.
- Measured by: eval-run rubric; count of moves with all three parts.
- Pass line: all moves carry target, what stays and a study; no move
  mends the piece itself.
- State: partly built
- Backed by: skills/quality-reviewer/frameworks/named-moves.md,
  skills/quality-reviewer/frameworks/independence.md,
  skills/quality-reviewer/playbooks/write-a-refusal.md
- Gap: No maker has acted on a move; the follow-up is not measured.

### Q21. Reference sets and blind comparison

- Mastery: builds the set of pieces we compare with, shows ours and the
  references unseen to calibrated judges, and reads the ranks.
- Proof task: run one lineup with recorded judge answers and a seeded
  weak piece.
- Measured by: packages/eval-run tests; the blind score sheet.
- Pass line: the seeded weak piece ranks last for every calibrated judge;
  a judge that drifts is dropped and recorded.
- State: partly built
- Backed by: skills/quality-reviewer/frameworks/reference-sets.md,
  skills/quality-reviewer/frameworks/blind-comparison.md,
  skills/quality-reviewer/frameworks/judge-calibration.md,
  skills/quality-reviewer/playbooks/run-a-blind-comparison.md,
  skills/quality-reviewer/checklists/blind-score-sheet.md
- Gap: Recorded answers only; no live judge has scored a real lineup.

### Q22. Labelling and contact points

- Mastery: records which marks and labels survive each tool, and checks
  that a number, URL, handle or QR code is right and resolves.
- Proof task: take one generated still and one film through the chain and
  fill a disclosure record each; resolve every contact point of one piece.
- Measured by: the disclosure record template; a live link test on a
  fixture.
- Pass line: every record names the mark at each step or `not checked`;
  every contact point resolves or is returned.
- State: not built
- Backed by: skills/quality-reviewer/playbooks/label-the-piece.md,
  skills/quality-reviewer/frameworks/marks-through-the-chain.md,
  skills/quality-reviewer/playbooks/check-contact-points.md,
  skills/quality-reviewer/templates/disclosure-record.md
- Gap: The chain test is to measure in the first real job.
