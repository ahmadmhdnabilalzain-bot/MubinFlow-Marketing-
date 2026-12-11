# Skill matrix: the quality reviewer

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4eb (right first
time; weak quality forbidden), 4el (the galleries are the minimum for
websites) and 4en (mastery, a proof per skill). The shape is that of
`skill-matrix-web.md`: the seven fields and the meaning of `built` are
the same. A row is `built` only if its proof could be run today with
the tool named and its pass line read from the output. Knowledge in a
pack alone is at most `partly built`.

The reviewer's craft is judgement, so every proof is a trial with
known answers: work with seeded faults, a second reader, or a
recorded verdict. None of those trials has been run yet.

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

Built: 0 rows. Partly built: 11. Not built: 2. Rows: 13.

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
- Gap: scenarios exist; no two-reviewer agreement has been measured.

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
- Gap: the viewer is tested with stubs; no seeded set, no catch rate.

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
- Backed by: packages/viewer-av/src/viewer.ts,
  packages/viewer-av/tests/both.test.ts,
  skills/quality-reviewer/playbooks/audit-finished-film.md,
  skills/quality-reviewer/checklists/film-audit.md,
  skills/quality-reviewer/examples/daleel-film-audit.md
- Gap: no seeded films; the viewer can miss fast motion at its
  default sampling and that limit is not yet measured.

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
- Gap: the figures are written down; no meter in the repository has
  been run on a known track.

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
- Gap: the geometry and contrast checks run on code, not on frames
  from a viewer; no seeded Arabic faults.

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
- Gap: brand-kit checks its own output; no trial on outside pieces.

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
- Gap: the judge runs on a fixture; no reference gallery is kept and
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
- Gap: no seeded set; no tool measures consistency.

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
  packages/eval-run/src/run.ts
- Gap: one worked example; no trial with seeded plans.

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
- Gap: the rule is written; the swap trial has never been run.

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
  skills/quality-reviewer/playbooks/sample-in-bulk.md
- Gap: no tool draws the sample or states the chance; not trialled.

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
- Gap: no seeded set; the word scan is not a test.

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
- Gap: no blind-maker trial; first-attempt share is not measured.
