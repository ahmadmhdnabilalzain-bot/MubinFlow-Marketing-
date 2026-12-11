ROLE: WORKER

# Round 37: the web developer's workshop

Read `CLAUDE.md` first, then `docs/briefs/round-36.md` (its "Rules
for every unit" apply here too). Your unit is named in the message
that started you. Branch `claude/r37-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, and anything the brief got wrong.

## Why

The owner rates the web developer agent at about 5% of the standard
in LEDGER 4el (see 4em). Round 36 gives it a library of designs and
runtime building blocks. This round gives it the workshop an
award-level studio has: its own 3D assets, its own shaders, and a
way to look at its own work and judge it before anyone else does.
Round 36 units are running at the same time; do not touch
`packages/site-runtime/src/scenes`, `src/scroll`, `src/interact`,
`skills/web-library/`, `skills/quality-reviewer/` or
`skills/web-developer/`.

## AP1. 3D asset pipeline (`packages/asset-pipe/`, new)

A Node package that turns what a brief needs into web-ready 3D:
procedural models made in code (Three.js geometry, exported to glTF
with its exporter), optimisation with glTF-Transform (Draco or
Meshopt, KTX2 or WebP textures, instancing, a size budget per
scene), CC0 environment maps and materials from Poly Haven and
ambientCG (record the licence of each file used; download nothing
into the repository, fetch at build time into a cache folder that
git ignores), and a report of triangles, draw calls, texture memory
and file size against the budget. Paid image-to-3D or text-to-3D
models stay out: leave a typed seam named `paidModel` that refuses
until the owner connects one. Tests with vitest; a small command
that builds three sample assets (a product bottle, an abstract
sculpture, an architectural block) into the cache.

## SH1. Shader library (`packages/site-runtime/src/shaders/`)

GLSL for Three.js materials and full-screen passes: flow-field
noise, fluid-like gradient, chromatic and lens distortion, grain
and halftone, iridescent and holographic, dissolve and reveal
masks, ripple on pointer, depth of field and bloom set-ups using
open post-processing (pmndrs `postprocessing`, licence checked).
Each shader: uniforms typed, a quality tier for phones, a static
fallback image or CSS gradient, a reduced-motion state, and a demo
page. Add only your own export block at the end of `src/index.ts`
under a comment `SH1`.

## VJ1. Visual self-judgement (`packages/site-judge/`, new)

A package that lets the agent see its own site as a visitor does:
open a local build in the pre-installed Chromium with Playwright,
record a scroll-through video and key-frame screenshots at desktop
and phone sizes, in English and Arabic, measure frame rate during
scroll, Largest Contentful Paint, layout shift, total bytes and
WebGL memory, and check reduced-motion and no-WebGL forms. Output a
judgement pack: the frames, the numbers, and a structured sheet
with the scoring headings WS1 is writing (concept, craft, motion,
3D, type, detail, performance, accessibility, Arabic, mobile) left
for a reviewer to fill, with the numbers already filled. Tests run
against a tiny fixture site in the package. No network calls.

## Time

120 minutes each. Push work in progress at least every 30 minutes.
Checks: `node tools/check-lines.mjs`, the package's typecheck and
tests, `pnpm install --frozen-lockfile` after updating the lock.
