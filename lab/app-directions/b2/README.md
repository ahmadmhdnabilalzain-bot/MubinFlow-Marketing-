# Direction B2: Gallery in space

A real web prototype. No video of one.

## Open it

    node lab/app-directions/b2/serve.mjs     # then http://localhost:4173

or open `index.html` directly from the file system. Add `?lang=ar` for
formal Arabic (RTL). Routes are hash routes: `#/signin`, `#/home`,
`#/chat`, `#/concepts`, `#/payment`, `#/progress`, `#/approval`,
`#/delivery`, `#/support`.

States: `?state=loading|empty|error|offline` on home, chat and progress;
`?state=success|error` on payment; `?c=3&pick=1` on concepts;
`?demo=sent` on approval; `?motion=reduced` forces reduced motion.

## What it is

1. Space and rings run in real-time WebGL (three.js, bundled in
   `vendor/scene.bundle.js`, source in `src/scene.js`). Four rings show
   live state: order stage, five-concept progress, change rounds, and a
   countdown (the five-minute change window, the 48 h approval clock).
2. Panels are DOM over the scene with `backdrop-filter`, so text stays
   crisp and selectable.
3. The five concepts float as glass slabs in CSS 3D depth. The pick
   pulls the chosen slab forward, the others recede, and the rings
   re-centre on the slab and orbit it.
4. Every motion is a spring (stiffness 300, damping 28, mass 0.8) driven
   by one clock (`js/core.js`). A camera push-in runs on every screen
   change. Shared elements (the language thumb, the tab dot, the host
   picker thumb) glide to their new place instead of remounting.

## Files

- `src/scene.js` the space, rings and dust (shaders included).
- `js/core.js` clock and spring. `js/shell.js` language, header, tabs,
  router. `js/s-*.js` one file per group of screens. `js/art.js` the five
  concept renders, drawn procedurally.
- `css/` tokens, glass, shell and screens. `fonts/` Inter Display and
  IBM Plex Sans Arabic (both SIL OFL 1.1).
- `tokens.json`, `JUDGE.md` (the vision, clause by clause), `BANS.md`
  (each banned pattern and how it is met), `ui-bans-check.txt` (output of
  `node tools/check-ui-bans.mjs lab/app-directions`).
- `shots.mjs`, `record.mjs`, `perf.mjs` and their output: `shots/`
  (`<screen>-<phone|desktop>-<en|ar>.jpg`, 2x, 100 files including the
  empty, loading, error and offline states), `reveal-flow.mp4` (15 s,
  60 fps, sign-in, home, concepts, pick) and `perf/summary.md`.

## The wordmark and the brand

`mubinflow-wordmark-paper.png` is the supplied file drawn as it is. Colours are the
brand's: space #10151C and #232B36, slates #434C59, #5B6471, #AEB7C4,
text #F4F6F8, one accent #F7C948.

## Pictures

Six photographs by Nano Banana 3 on fal (five concept previews and one
content post), in `art/`. Regenerate with
`NODE_USE_ENV_PROXY=1 node --import tsx lab/app-directions/b2/art.mjs <name> [--ref file]`
(it calls `makeImage` of `tools/lib/preview-image.mjs`, the flow's picture
path, and every call goes through the usage gateway; `share` becomes `art/share.jpg`,
the social share image, cropped to 1200x630)
(needs `pnpm install` at the repo root). The call goes through the usage
gateway under job INT-b2-art, capped at USD 8; spend is in
`jobs/internal/INT-b2-art/usage.jsonl` (about USD 0.24, plus one
unmetered USD 0.04 test image that was not kept). Prompts are English
and no picture holds text or people.

## What is not here, and why

- No Veo animation of the stills.
- The performance trace is from software WebGL on a throttled desktop
  Chrome, not a phone. See `perf/summary.md`.

## Vendor file

`vendor/scene.bundle.js` is a minified build of three.js plus
`src/scene.js` (esbuild, IIFE). It is the one file exempt from the
80-character line rule.
