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
  only to `claude/cap-kinetic`. Open no PR. Push a checkpoint at least
  every 20 minutes.
- Yours: `lab/cap-kinetic/` (a Vite project with its own package.json
  and lockfile), `skills/web-developer/library/craft/cap-kinetic*.md`,
  and new entries appended at the END of
  `skills/web-developer/sources.md` numbered only within S39400 to S39419.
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

## Capability: kinetic typography and page transitions
Reference: sites from `library/bar/atlas-findings.md` tier 1 known
for type (DIKO, Joyco; take their URLs from the atlas files). Demos:
1. Variable-font axis animation (weight, width, optical size) driven
   by scroll and pointer, with an open-licence variable font.
2. Split-text staggered reveals with Motion, line masks, and a
   velocity-reactive marquee.
3. Text on an SVG path and an outlined-to-filled headline on scroll.
4. View Transitions API between two real pages (multi-page Vite):
   shared-element morph of a product card into a detail hero.
5. Arabic kinetic type: never split Arabic into letters (it breaks
   joining); animate by word or line, mirror direction, with an
   open Arabic font. Show the wrong way and the right way.
Recipe: `cap-kinetic.md`.

## Method
1. Capture the reference(s) with
   `node --import tsx tools/capture.mjs <url> --out <scratch>` (run
   `npm ci` at the repo root first if needed). Note exactly what the
   effect does: timings, density, materials, behaviour on phone.
2. Build the demos below. Serve with Vite, shoot 1440x900 and 375x812
   stills (and a scroll filmstrip if it moves) with Playwright into
   `lab/cap-kinetic/shots/`. Chromium is pre-installed; require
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
