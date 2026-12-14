ROLE: WORKER

You are a worker for MubinFlow - Marketing. Read CLAUDE.md sections
"Worker" and "Everyone" first. This brief is your only direction.

## Programme (owner decision LEDGER 4iv)
The website-building agent (pack `skills/web-developer/`) must reach
the technical level of tier-1 studios. You are teaching it one
capability by BUILDING it to the level of a named reference site.
Prose alone does not count: the capability lands as working lab code,
screenshots and a recipe the agent can follow.

## Branch and files
- The checkout is on `claude/ecstatic-sagan-pzwc9n`. Create and push
  only to `claude/cap-shaders`. Open no PR. Push a checkpoint at least
  every 20 minutes.
- Yours: `lab/cap-shaders/` (a Vite project with its own package.json
  and lockfile), `skills/web-developer/library/craft/cap-shaders*.md`,
  and new entries appended at the END of
  `skills/web-developer/sources.md` numbered only within S39300 to S39319.
- Do not edit SKILL.md, library/craft/index.md, tools/, apps/,
  packages/ or any other lab folder. The lead wires your recipe in.
- Read first: `skills/web-developer/library/craft/index.md` and the
  3D recipes there (`3d-*.md`), `lab/craft-3d/` (three r187,
  postprocessing, lenis; reuse its approach), and
  `skills/web-developer/library/bar/atlas-findings.md`.

## Rules
- Open tools only. No GSAP (LEDGER 4dx). three.js, Motion, Lenis,
  Theatre.js, pmndrs libraries, Rapier, bpy, ffmpeg are all fine.
- Assets: only CC0 or self-made, licence recorded in the lab folder.
  No file over 3 MB committed; keep big intermediates git-ignored.
- Content is neutral demo content: no real client names, no brands
  imitated, UAE context only if any, British spelling, lines at most
  80 characters, files under about 300 lines, functions under about
  30.
- The reference site is studied for technique only; never copy its
  code, design or assets.

## Capability: custom GLSL shaders
Reference: https://lusion.co and https://www.unicorn.studio (live
WebGL heroes). Demos (one page each):
1. Animated gradient-mesh hero: layered simplex noise, domain warp,
   film grain and dithering (no banding), brand palette tokens.
2. Hover distortion and a liquid transition between two real product
   screens (use `lab/craft-3d/public` screens or self-made ones).
3. Cursor-driven fluid or curl-noise flow field (stable fluids or
   ping-pong FBO), tuned so it reads as premium, not a toy.
4. Raymarched metaball or soft blob with matcap or env lighting.
Each with a phone path (lower resolution, fewer octaves) and a static
poster for reduced motion. Recipe: `cap-shaders.md`.

## Method
1. Capture the reference(s) with
   `node --import tsx tools/capture.mjs <url> --out <scratch>` (run
   `npm ci` at the repo root first if needed). Note exactly what the
   effect does: timings, density, materials, behaviour on phone.
2. Build the demos below. Serve with Vite, shoot 1440x900 and 375x812
   stills (and a scroll filmstrip if it moves) with Playwright into
   `lab/cap-shaders/shots/`. Chromium is pre-installed; require
   ('playwright') works; do not install browsers.
3. Look at every shot yourself, next to the reference capture. Iterate
   until it stands next to the reference. Be honest: if it does not,
   say what is missing.
4. Every demo has a phone path and a low-tier/reduced-motion path
   that still looks designed (poster or simplified scene).
5. Write the recipe(s): `Verified: <date>`, technique, evidence from
   the reference [S-ids], the code pattern, tuned values, phone and
   reduced-motion versions, pitfalls you hit. At most 300 lines each.

## Checks before your final push
`node tools/check-lines.mjs`, `node tools/validate-pack.mjs
skills/web-developer` (a failure only because your recipe is not yet
linked from index.md is expected: name it in the report). Stop every
server you started.

## Time
120 minutes.

## Final message (your report to the lead)
Branch and commit; per demo: technique, reference, shot paths, your
honest side-by-side judgement; recipe files; what you could not do.
