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
- **vector-kit** (`packages/vector-kit/`, round 38, VK1): construction
  grids, optical correction, outlines, small-size check. Not merged
  when this file was written, so it never counts as backing.
- **The logo review sheet**:
  `skills/logo-designer/templates/review-logo-test-sheet.md` and
  `skills/logo-designer/checklists/review-check.md`.
- **A reference set**: ten public marks from leading identities, read
  for technique only (`LEDGER.md` 4eh), kept by URL and title.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 1 row. Partly built: 8. Not built: 2. Rows: 11.

## Rows

### L01. Brief to concept

- Mastery: turns a plain brief into a stated idea, with routes that
  differ in idea and not only in colour, and a reason for each.
- Proof task: from the tharwa and tamar example briefs, write the
  idea in one sentence and draw two routes that differ in idea.
- Measured by: the logo review sheet, judged by a second reader who
  did not draw the routes.
- Pass line: the reader names the idea of each route from the mark
  alone; the two ideas differ; every route cites a brief line.
- State: partly built
- Backed by: skills/logo-designer/playbooks/build-two-routes.md,
  skills/logo-designer/templates/logo-brief.md,
  skills/logo-designer/examples/tamar-logo-routes.md
- Gap: no blind-reader trial; no idea-to-geometry link.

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
  skills/logo-designer/frameworks/marks-that-scale.md
- Gap: path maths exist; no grid builder, no overlay, no anchor test
  until vector-kit lands.

### L03. Optical correction

- Mastery: corrects what measurement gets wrong: overshoot on round
  forms, weight on thin strokes, joins that clog, centring by eye.
- Proof task: draw a circle, a square and a triangle at equal size
  and correct them to look equal; correct a thin-stroke wordmark.
- Measured by: functions in vector-kit with tests; a side-by-side
  review by two people.
- Pass line: round forms overshoot by 1 to 3 percent; corrected shapes
  look equal to both reviewers; no measured size is claimed as proof.
- State: not built
- Backed by: skills/logo-designer/frameworks/marks-that-scale.md
- Gap: no correction code at all in the repository.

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
  skills/logo-designer/frameworks/rights-and-fonts.md
- Gap: text to outlines works; no per-letter edit and no area-based
  spacing check.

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
  skills/logo-designer/frameworks/arabic-latin-pairing.md
- Gap: lockups place both scripts; no measured weight or x-height
  match check.

### L06. Small sizes

- Mastery: a mark holds at 16 px and on a stamp; detail is dropped
  by rule, and a smaller version exists if the full one fails.
- Proof task: render the mark at 16, 24, 32 and 96 px and list lost
  detail.
- Measured by: packages/brand-kit legibility check; vector-kit small
  size check (planned).
- Pass line: strokes and gaps at least 1 px at the smallest stated
  size; every flagged loss is answered by a smaller version.
- State: partly built
- Backed by: packages/brand-kit/src/legible.ts,
  skills/logo-designer/playbooks/size-test-sheet.md,
  skills/logo-designer/frameworks/marks-that-scale.md
- Gap: one stroke-and-gap rule; no render set at four sizes.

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
- Gap: the icons and avatars are placed; no monogram derivation or
  reader trial.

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
- Gap: pairs are checked; no palette building from a brief.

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
- Gap: the systems are built from a decision, not yet from a
  designed route for a real brand.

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
  skills/logo-designer/playbooks/short-guidelines.md
- Gap: the page is drawn by code; the blind guide task runs on
  recorded answers until the key is set (4eg).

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
- Gap: none for the file set. Native AI files are listed as not made.
