ROLE: WORKER

# Round 40: the logo designer's second round and the judge

Read `CLAUDE.md` first, then `docs/briefs/round-36.md` ("Rules for
every unit" apply here too). Your unit is named in the message that
started you. Branch `claude/r40-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, and anything the brief got wrong.

## Why

The owner expects mastery (LEDGER 4en). A blind test of the logo
designer on an invented brand scored 12, 12 and 9 out of 20 against
the logo rubric's pass line of 16. The skill matrices
(`docs/standards/skill-matrix-*.md`) list what is missing. This
round fixes the logo designer's kit and method, and starts the
judge that will score every agent's work. No client, real person
or real brand appears in any file; examples use invented names.
Dependencies only under MIT, ISC, BSD, Apache-2.0 or OFL (fonts as
assets, never committed: `packages/vector-kit` downloads them).

## LK1. Vector kit fixes (`packages/vector-kit`)

Files: `packages/vector-kit/**` only.

1. `opentype.js` breaks under `tsx` when loaded as a namespace
   import (`parse` is missing). Load it so `outlineText` works under
   both vitest and `npx tsx`. Add a test that runs a small script
   with `tsx` and checks it outlines one Latin and one Arabic word.
2. The pack names `constructionGrid` and `matchWeights`; the kit
   has `circleGrid` and nothing for weights. Export
   `constructionGrid` (keep `circleGrid` as an alias) and add
   `matchWeights(latin, arabic)`: measure the mean stem thickness of
   two outlined words and return the stroke offset that brings the
   Arabic within 5 % of the Latin. Test it on Noto Sans and Noto
   Kufi Arabic.
3. `smallSizeCheck` measures horizontal runs only. Measure vertical
   runs as well, and report the thinnest stroke and the smallest
   counter in pixels at 16, 24, 32 and 80 px. Test with a mark that
   has a thin vertical gap.
4. Single-letter Arabic is refused, so no monogram can be made.
   Allow one letter in any of its four forms (isolated, initial,
   medial, final) through HarfBuzz features or the Unicode
   presentation forms; test all four forms of one letter.
5. Add `contrastRatio(fg, bg)` (WCAG 2 formula) and
   `onBackgrounds(svg, colours)`, which renders the mark on each
   background and returns the contrast and a PNG per background.

Done when: `pnpm --filter @payroll/marketing-vector-kit typecheck` and
`vitest run` pass, every item above has a test, and
`node tools/check-lines.mjs` passes. 120 minutes.

## LA2. Logo method (`skills/logo-designer`)

Files: `skills/logo-designer/**` and `evals/logo-designer/**` only.

1. **Field survey.** A framework for reading a sector's existing
   marks before drawing: how many to collect, what to tag (shape,
   colour, type, idea), how to find the crowded zone and the open
   one, and the one-page output. Use invented examples.
2. **Idea generation.** A framework that turns the brief into at
   least 30 thumbnail ideas across five routes (letter, symbol,
   abstract, emblem, wordmark), then cuts to three with written
   reasons. Name the cut tests.
3. **Arabic lettering, not stock type.** A framework for drawing an
   Arabic wordmark from a style (Kufi, Naskh, Thuluth-inspired,
   Diwani-inspired, geometric) with baseline, x-height and
   ascender rules, dot placement, kashida limits and joins, and how
   to match it to the Latin by stem, counter and colour. Cite only
   sources you read and say what each supports; no copying.
4. **Bilingual lockup at small size.** Rules for stacked and side by
   side lockups that hold at 80 px wide, with the measured checks
   LK1 adds.
5. A playbook step order that uses 1 to 4 and the kit's tool names
   exactly as LK1 exports them (`constructionGrid`, `matchWeights`,
   `smallSizeCheck`, `contrastRatio`, `onBackgrounds`).
6. Router lines in `SKILL.md`, sources in `sources.md`, and two
   eval cases in `evals/logo-designer/`.

Done when: `node tools/validate-pack.mjs skills/logo-designer`
passes and `node tools/check-lines.mjs` passes. 120 minutes.

## QJ1. The judge (`skills/quality-reviewer`)

Files: `skills/quality-reviewer/**` and `evals/quality-reviewer/**`
only.

1. **Reference sets.** A framework for building a reference set for
   each kind of work (logo, website, social post, film, print):
   how many pieces, where they may come from (licensed or public
   pages, read as technique, never stored), what is recorded for
   each, and how the set is refreshed.
2. **Blind comparison.** A method for comparing our piece with
   references without the judge knowing which is ours: how the
   pieces are shuffled and labelled, the scoring sheet, ties, and
   how many judges agree before a result counts. It must work with
   AI judges now and with paid human judges later.
3. **Rubrics.** One scoring sheet for logos (20 points, pass 16,
   with floors) and one for social posts, in the shape of the
   existing `checklists/website-sheet.md`.
4. **Calibration.** How a judge is checked against pieces with known
   scores before its scores count, and what happens when it drifts.
5. Router lines, sources, and two eval cases.

Done when: `node tools/validate-pack.mjs skills/quality-reviewer`
passes and `node tools/check-lines.mjs` passes. 120 minutes.
