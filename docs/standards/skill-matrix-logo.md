# Skill matrix: the logo designer

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en ("the same
applies to the logo designer": mastery, a measured proof per skill)
and 4ej (the parent brand's documented rules are the first real test).
The web developer has its own file: `skill-matrix-web.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`.

Tools named here:

- **brand-kit** (`packages/brand-kit/`): builds a mark, lockups and the
  file set from a decision; checks them as code.
- **vector-kit** (`packages/vector-kit/`): construction grids, optical
  correction, outlines, weight match, offset, small-size check. Merged;
  49 tests pass. Brand-kit does not call it yet.
- **stranger-test**, **arabic-check**, **reader-panel**: the machine
  checks and automated readers of `LEDGER.md` 4er.
- **The logo review sheet**:
  `skills/logo-designer/templates/review-logo-test-sheet.md` and
  `skills/logo-designer/checklists/review-check.md`.
- **A reference set**: ten public marks from leading identities, read
  for technique only (`LEDGER.md` 4eh), kept by URL and title.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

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

Built: 1 row. Partly built: 12. Not built: 3. Rows: 16.

## Where the pack now teaches each row

The pack shows five routes, all built (4hm). Its `logo-routes` entry
records the five built and any dropped,
tests 16, 24, 32 and 80 px, and adds the views block (one colour,
reversed, blurred, shelf). Manifest icon sizes (192, 512) belong to
the file matrix.

- L01, L12: `playbooks/write-the-concepts.md`, `read-the-field.md`,
  `frameworks/judging-a-mark.md`, `beyond-the-literal.md`.
- L02, L03: `frameworks/construction-and-grids.md`,
  `optical-correction.md`, `playbooks/build-the-routes.md`.
- L04, L13, L16: `frameworks/lettering-and-letterforms.md`,
  `arabic-lettering.md`, `arabic-calligraphic-styles.md`.
- L05: `frameworks/arabic-latin-pairing.md`, `arabic-latin-matching.md`,
  `bilingual-lockup-small.md`.
- L06: `playbooks/size-test-sheet.md`, `frameworks/marks-that-scale.md`.
- L07: `frameworks/monograms.md`.
- L08, L14: `frameworks/colour-and-print.md`.
- L09, L11: `frameworks/logo-system.md`, `file-matrix.md`.
- L10: `playbooks/short-guidelines.md`.
- L15: `playbooks/present-the-routes.md`, `run-the-revision-rounds.md`.

## Rows

### L01. Brief to concept

- Mastery: turns a plain brief into a stated idea, with routes that
  differ in idea and not only in colour, and a reason for each.
- Proof task: from the tharwa and tamar example briefs, write the
  idea in one sentence and draw five routes that differ in idea.
- Measured by: the logo review sheet, judged by a second reader who
  did not draw the routes.
- Pass line: the reader names the idea of each route from the mark
  alone; the five ideas differ; every route cites a brief line.
- State: partly built
- Backed by: skills/logo-designer/playbooks/build-the-routes.md,
  skills/logo-designer/templates/logo-brief.md,
  skills/logo-designer/examples/tamar-logo-routes.md,
  packages/stranger-test/src/viewers.ts
- Gap: stranger-test blind viewers read name, sector and feeling from a mark
  (35 tests pass) but on recorded answers until the key (4eg). Nothing reads a
  route's idea or compares the ideas of the routes, and no code ties an idea
  to its geometry. Size M.

### L02. Geometry and grids

- Mastery: a mark built on a stated construction: circles, a modular
  or golden grid, angles from a small set, nothing placed by eye.
- Proof task: draw a mark on a grid and publish the construction as
  an overlay; redraw it from the overlay alone.
- Measured by: packages/vector-kit (planned) and a test that every
  anchor lies on a grid point or a circle.
- Pass line: every anchor on the grid within 0.01 unit; the redraw
  from the overlay matches the mark within 0.5 percent of its area.
- State: partly built
- Backed by: packages/brand-kit/src/geometry.ts,
  packages/brand-kit/src/shapes.ts,
  skills/logo-designer/frameworks/marks-that-scale.md,
  packages/vector-kit/src/grid.ts, packages/vector-kit/tests/grid.test.ts
- Gap: vector-kit builds circle, golden and modular grids, crossings, snap and
  an overlay SVG (6 tests pass). Missing: a test that every anchor of a mark
  lies on a grid point or circle, the redraw from the overlay, and any call
  from brand-kit (it does not import vector-kit). Size M.

### L03. Optical correction

- Mastery: corrects what measurement gets wrong: overshoot on round
  forms, weight on thin strokes, joins that clog, centring by eye.
- Proof task: draw a circle, a square and a triangle at equal size
  and correct them to look equal; correct a thin-stroke wordmark.
- Measured by: functions in vector-kit with tests; a side-by-side
  review by two automated readers.
- Pass line: round forms overshoot by 1 to 3 percent; corrected shapes
  look equal to both readers; no measured size is claimed as proof.
- State: partly built
- Backed by: skills/logo-designer/frameworks/marks-that-scale.md,
  packages/vector-kit/src/optical.ts,
  packages/vector-kit/tests/optical.test.ts
- Gap: Was marked not built; vector-kit now has overshoot (round 1.5 percent,
  inside the 1 to 3 line), thin-stroke lift, ink traps and visual centring (11
  tests pass, one against a real font). Missing: the equal-looking test by an
  automated viewer, and use on a real mark (brand-kit does not import
  vector-kit). Size M.

### L04. Lettering and custom letterforms

- Mastery: letterforms drawn or reshaped for the brand, with
  consistent stroke, contrast, terminals and spacing by area.
- Proof task: turn a word into outlines, change one letter's terminal
  and join, and respace by area; keep fonts' licences.
- Measured by: brand-kit outlines and a spacing test; the review sheet.
- Pass line: the outlines are one closed path set; gaps between
  letters equal by area within 5 percent; licence recorded.
- State: partly built
- Backed by: packages/brand-kit/src/fonts.ts,
  packages/brand-kit/src/shapes.ts,
  skills/logo-designer/frameworks/rights-and-fonts.md,
  packages/vector-kit/src/text.ts, packages/vector-kit/src/offset.ts
- Gap: outlineText shapes Latin (kerned) and Arabic (joined); outlineLetter
  draws one Arabic letter in each form; offsetOutline thickens or thins
  outlines; font licences are written to a cache file (tests pass). Missing:
  editing one letter's terminal or join, and the spacing-by-area test. Size M.

### L05. Arabic and Latin pairing

- Mastery: a Latin and an Arabic wordmark that look like one family:
  weight, x-height, baseline and stroke logic matched; letters joined.
- Proof task: build the lockup for a parent brand wordmark in both
  scripts and check weight, x-height and baseline.
- Measured by: brand-kit lockups and a pairing test; the review sheet.
- Pass line: stroke weight within 10 percent between scripts; shared
  baseline within 1 unit; Arabic joined, never single letters.
- State: partly built
- Backed by: packages/brand-kit/src/lockups.ts,
  packages/brand-kit/src/fonts.ts,
  skills/logo-designer/frameworks/arabic-latin-pairing.md,
  packages/vector-kit/src/weight.ts, packages/vector-kit/tests/weight.test.ts
- Gap: matchWeights brought Noto Kufi within 5 percent of Noto Sans in its
  test (the line is 10). Missing: the shared-baseline (1 unit) and x-height
  checks; brand-kit lockups.ts does not call matchWeights. Size M.

### L06. Small sizes

- Mastery: a mark holds at 16 px and on a stamp; detail is dropped
  by rule, and a smaller version exists if the full one fails.
- Proof task: render the mark at 16, 24, 32 and 80 px, then one colour,
  reversed, blurred and on a shelf, and list lost detail.
- Measured by: packages/brand-kit legibility check; vector-kit small
  size check (planned).
- Pass line: strokes and gaps at least 1 px at the smallest stated
  size; every flagged loss is answered by a smaller version. Minimum
  sizes: `frameworks/marks-that-scale.md` is the one source, with the
  owner's floor of 16 px and 32 px (logo-bans 106).
- State: partly built
- Backed by: packages/brand-kit/src/legible.ts,
  skills/logo-designer/playbooks/size-test-sheet.md,
  skills/logo-designer/frameworks/marks-that-scale.md,
  packages/vector-kit/src/small.ts, packages/stranger-test/src/gray.ts
- Gap: smallSizeCheck reads thinnest stroke, narrowest gap and smallest
  counter at 16, 24, 32 and 80 px (the row said 96) and at set widths;
  stranger-test hashes the mark at 16 to 64 px and blurred. Missing: a smaller
  version made when the full one fails, and the check run on every kit mark.
  Size M.

### L07. Monogram

- Mastery: a single-glyph or two-glyph form that works as an avatar,
  app icon and stamp, drawn from the wordmark's own logic.
- Proof task: derive a monogram from a wordmark and test it as a
  circle avatar, an app icon and a one-colour stamp.
- Measured by: brand-kit avatar and icon files; the review sheet.
- Pass line: the monogram is read as the brand by three readers at
  32 px; it fits the safe zone of every avatar and icon output.
- State: not built
- Backed by: packages/brand-kit/src/app-icons.ts,
  packages/brand-kit/src/social.ts
- Gap: No code derives a monogram from a wordmark. Placers exist (brand-kit
  social.ts and app-icons.ts, safe-zone checks pass) and the stranger test
  could read a derived one at 32 px. Pack text only. Size L.

### L08. Colour

- Mastery: a palette with roles, contrast pairs, one-colour and
  reversed forms, and print conversion that is checked, not guessed.
- Proof task: take the parent brand's ink and paper, build roles and
  every reversed form, and a print profile conversion.
- Measured by: brand-kit contrast and print checks.
- Pass line: every text pair 4.5:1; every mark pair 3:1; each
  one-colour form passes; CMYK build recorded with its profile.
- State: partly built
- Backed by: packages/brand-kit/src/colour.ts,
  packages/brand-kit/src/print-cmyk.ts,
  packages/brand-kit/src/checks.ts,
  skills/logo-designer/frameworks/colour-and-print.md
- Gap: Contrast pairs and a CMYK build through a profile run (18 print tests
  pass with Ghostscript). Missing: a palette built from a brief with roles,
  and every one-colour and reversed form checked pair by pair. Size M.

### L09. Logo system

- Mastery: one mark, a set of lockups, sizes and rules for each use,
  so any use anywhere is right.
- Proof task: build horizontal, stacked, mark-only and wordmark-only
  lockups with clear space, in both scripts.
- Measured by: brand-kit lockup tests.
- Pass line: every lockup keeps clear space of one unit; none
  overlaps; each is used in the guide at its stated minimum size.
- State: partly built
- Backed by: packages/brand-kit/src/lockups.ts,
  packages/brand-kit/tests/kit.test.ts,
  skills/logo-designer/frameworks/file-matrix.md
- Gap: Lockups are built and checked from a decision (78 brand-kit tests
  pass); none yet from a designed route for a real brand. Size S.

### L10. Guidelines

- Mastery: a short guide that lets a model given only the guide use the mark
  correctly:
  clear space, sizes, colours, type, and drawn misuse.
- Proof task: write the one-page guide for the parent brand and give
  it to the blind guide task.
- Measured by: brand-kit guide; the guide task's result.
- Pass line: the blind guide task places the mark correctly in 3 of
  3 situations on the first attempt, using the guide alone.
- State: partly built
- Backed by: packages/brand-kit/src/guide.ts,
  skills/logo-designer/playbooks/short-guidelines.md,
  packages/stranger-test/src/guide-run.ts
- Gap: guide.html is drawn by code. The stranger test's guide task places the
  mark on a light, a dark and a photo layout and measures each placement; it
  runs on recorded answers, so 3 of 3 has not been read from a live model
  (4eg). Size S once the key is set.

### L11. File set

- Mastery: every file the client needs, named, checked as written,
  and listed; none promised that is not made.
- Proof task: build the kit for a fixture brand and open each file.
- Measured by: brand-kit file matrix test.
- Pass line: every row of the matrix has its file or a stated pending
  reason; each file opens; the test passes.
- State: built
- Backed by: packages/brand-kit/src/file-matrix.ts,
  packages/brand-kit/src/kit-files.ts,
  packages/brand-kit/tests/files.test.ts,
  skills/logo-designer/frameworks/file-matrix.md
- Gap: None for the file set (files test passes). Native AI files are listed
  as not made; the PDF/X-3 files say no validator has passed them.

### L12. Originality and confusion screen

- Mastery: Shows the mark is not a near copy of a known mark, and hands the
  client the search steps; claims nothing about registration.
- Proof task: Run a fixture mark and a planted copy of a generic mark through
  the screen; list what each was compared with.
- Measured by: stranger-test confusion check; the trade mark hand-over note.
- Pass line: The planted copy is flagged within 10 bits; the clean mark
  passes; the note makes no claim of availability or registrability.
- State: partly built
- Backed by: packages/stranger-test/src/confusion.ts,
  packages/stranger-test/src/generic.ts,
  skills/logo-designer/frameworks/trade-mark-hand-over.md
- Gap: It compares with five plain generic marks only. No search of the UAE
  trade mark register or of public marks (a connection, not found in
  packages). Size L.

### L13. Arabic calligraphic and custom letterform

- Mastery: Chooses and draws an Arabic mark in a named style (geometric Kufic,
  Naskh, Thuluth, Diwani, Ruqaa) that a calligrapher would not fault.
- Proof task: Draw the Arabic wordmark of the parent brand in two styles and
  read each back.
- Measured by: arabic-check read-back and shaping; stranger-test blind
  viewers.
- Pass line: Both read back at 32 px; letters join; the style is named with
  its source; fonts' licences are on file.
- State: not built
- Backed by: skills/logo-designer/frameworks/arabic-calligraphic-styles.md,
  skills/logo-designer/frameworks/arabic-lettering.md
- Gap: Pack text only. Code outlines font letters and one letter per form;
  nothing draws or edits a calligraphic stroke. Size L.

### L14. One-colour and production surfaces

- Mastery: Knows how the mark is made on a stamp, embossing, foil, engraving,
  embroidery, vehicle and signage, and keeps the form that survives.
- Proof task: Make the one-colour, reversed and minimum-line forms and test
  each against a stated production limit.
- Measured by: brand-kit file matrix and legibility checks.
- Pass line: Each form passes its pair and size test; every limit is stated
  with its source; none is promised that is not made.
- State: partly built
- Backed by: packages/brand-kit/src/file-matrix.ts,
  packages/brand-kit/src/legible.ts,
  skills/logo-designer/frameworks/colour-and-print.md
- Gap: One-colour and reversed files are made; no rule set for a process
  (minimum line for foil or embroidery) and no mock-up. Size M.

### L15. Presenting routes and the revision rounds

- Mastery: Presents five routes on the idea, takes two revision rounds
  without folding (a swap to another route counts as one), and refuses
  a third as new work (4hm, 4qr).
- Proof task: Run the revision playbook on a fixture with three rounds
  of notes, the third one a third round.
- Measured by: A job record that counts revision rounds (none exists).
- Pass line: The third round is answered as new scope with its reason
  on file; the job record counts exactly 2 rounds.
- State: not built
- Backed by: skills/logo-designer/playbooks/present-the-routes.md,
  skills/logo-designer/playbooks/run-the-revision-rounds.md
- Gap: Pack text only. No code counts rounds or holds a third. Size S.

### L16. Arabic name and transliteration

- Mastery: Settles how a brand name is written. A Latin brand name stays
  in Latin letters (4pu); an Arabic lockup is made only for a brand that
  has an Arabic name, and then with one agreed spelling across the mark,
  the kit and the site.
- Proof task: Take a brand with an Arabic name that has two common
  spellings; choose one with reasons and lock it in the brand sheet. Take
  a Latin-only brand and keep it Latin.
- Measured by: engine brand-sheet and Arabic term checks; reader-panel.
- Pass line: One spelling in every file; the Arabic gate (4me) raises no
  unresolved finding; the choice and reasons are recorded.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-text-brand.ts,
  packages/engine/src/marketing/arabic-terms.ts,
  packages/reader-panel/src/panel.ts
- Gap: The brand sheet and term checks run; the Arabic gate (4me) runs on
  recorded answers (4eg). No check that the mark's Arabic equals the sheet's
  spelling. Size S.
