ROLE: WORKER

# Round 38: the skill matrix and the logo designer's workshop

Read `CLAUDE.md` first, then `docs/briefs/round-36.md` ("Rules for
every unit" apply here too). Your unit is named in the message that
started you. Branch `claude/r38-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, and anything the brief got wrong.

## Why

The owner wants mastery, not a beginner (LEDGER 4en, 4eo): websites
only, better than what Lovable, Figma and Wix produce as websites,
at the level of the 4el galleries; the same for the logo designer.
A toolbox search found open tools for both and no good open craft
for logo identity or Arabic lettering, so we write our own. GSAP
stays out (4ep). Dependencies only under MIT, ISC, BSD, Apache-2.0
or OFL (fonts as assets).

## SM1. The skill matrix (`docs/standards/skill-matrix-*.md`)

Two files: `skill-matrix-web.md` and `skill-matrix-logo.md`. One row
per skill in 4en and 4eo (web: conversion UX, type scales and grids,
8-point spacing, accessibility, speed budgets with LCP under 2.5 s
and INP under 200 ms, scroll choreography, interactive 3D, shaders,
WebGPU fallback, design systems and tokens, browser QA, design rules
and critique, typography, composition, colour theory, Arabic, phone,
design files and prototype, hosting, client editing, shop, bookings,
forms; logo: brief to concept, geometry and grids, optical
correction, lettering, Arabic and Latin pairing, small sizes and
monogram, colour, logo system, guidelines, file set). Each row:
what mastery looks like, the proof task, how it is measured (which
tool: `packages/site-judge`, the website sheet in
`skills/quality-reviewer/`, a test), the pass line, and the current
state (built, partly built, not built) with the files that back it.
Be strict: a row is "built" only if a proof could be run today. Add
a test in `tools/` that every row names a proof and a pass line.

## VK1. Vector and type kit (`packages/vector-kit/`, new)

Tools the logo designer calls: geometry on a construction grid
(circles, golden and modular grids) with paper.js; optical
corrections (overshoot for round forms, stroke compensation for
thin weights, ink traps, visual centring) as functions with tests;
text to outlines with opentype.js and fontkit, Arabic shaped by
harfbuzzjs (joined forms, never single letters); SVG clean-up with
svgo; PNG renders at set sizes with resvg; a small-size check that
renders at 16, 24, 32 and 96 px and flags lost detail. Fonts are
fetched at run time into a git-ignored cache from their OFL sources
(record each licence); none committed. Vitest, with an Arabic
wordmark and a Latin wordmark test case built from the parent
brand's documented rules (LEDGER 4ej), output kept in the cache.

## LC1. Logo craft pack (`skills/logo-designer/`)

New framework files only, plus router lines in its `SKILL.md`:
construction and grids, optical correction, lettering and custom
letterforms, Arabic calligraphic styles (Naskh, Kufi, Thuluth,
Diwani, Ruqaa: traits, when each suits a brand, what breaks at small
size), Arabic and Latin pairing (weight, x-height and baseline
matching, shared stroke logic), monograms, a logo system across
sizes, and a critique rubric with the pass line. Write from open
references you read and cite; no copied designs. Tie each file to
the `packages/vector-kit` function that does the step where one
exists (name it even if VK1 is still landing).

## Time

120 minutes each. Push work in progress at least every 30 minutes.
Checks: `node tools/check-lines.mjs`, `node tools/validate-pack.mjs
--all`, the package's typecheck and tests, `pnpm install
--frozen-lockfile` after updating the lock.
