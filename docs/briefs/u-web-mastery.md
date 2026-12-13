ROLE: WORKER

# Brief: creative web mastery, units W1 to W4 (4dv, 4gs, 4gt, 4gv)

Your kickoff message names your unit (W1, W2, W3 or W4). Do only that
unit. Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-web-<w1|w2|w3|w4>` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, at least
every 30 minutes. Open no pull request. Time limit 210 minutes;
check `date -u`. Progress lines to the lead at 90 and 180 minutes,
report at the end, all with `send_message`. Run `pnpm install
--frozen-lockfile` once. Skills or plugins installed in your
session are not knowledge (4gw): anything of value from them is
written into the pack with its source and licence, and no pack file
depends on a session skill or plugin.

## Why

Read `LEDGER.md` 4dv, 4gs, 4gt and 4gv first. The web developer must
be the best website designer there is: 3D sites (a restaurant menu
that rotates and reveals each dish, a configurable virtual workshop
for bikes and cars, the tech sites now trending), never templates.
`skills/web-developer/` already holds award teardowns, an open motion
stack, 3D asset rules and scene fallbacks (read
`frameworks/award-techniques.md`, `open-motion-stack.md`,
`3d-asset-rules.md`, `scene-fallbacks-and-rtl.md`,
`gsap-to-open-map.md` and `docs/benchmarks/site-teardown/` before
writing). Your unit brings its area to the level of the best studio
alive.

## Common done-when (every unit)

1. New files for your area in `skills/web-developer/` (or the new
   pack named for your unit). Each method has a decision rule, a
   default, when to depart and the trap, with sources from the
   library's own documentation and the best studios' public write-ups,
   dated 2026-12-13, added to `skills/web-developer/sources.md` (ids
   from S500 for W1, S600 for W2, S700 for W3, S800 for W4).
2. Every code pattern in your files was built and run here: a small
   page under your scratchpad, opened with the pre-installed
   Playwright and Chromium (screenshot at deviceScaleFactor 1, check
   the console is clean and the frame rate with
   `requestAnimationFrame` timing). Say so in the file. Nothing under
   `packages/` or `apps/` is changed.
3. Open-source libraries and repositories for your area, with licence
   (read the LICENSE file), last activity, what each gives, and a
   verdict (use where commercial use is allowed; study only; reject),
   in `skills/web-developer/repos-<unit>.md`. Nothing is vendored.
4. One playbook per kind of site in your area, brief to launch, with a
   quality gate, and a worked example for an invented UAE business.
5. One script in `skills/web-developer/scripts/` with a `.test.mjs`
   beside it (two cases each, one an edge) that checks something a
   senior would check in your area.
6. At least 30 technical questions with keys in
   `evals/web-developer/<unit>-questions.md`, a third at expert depth
   (4gs: no hands-on task).
7. An index file `skills/web-developer/<unit>-index.md` linking your
   new files, and ONE line at the end of the Router in
   `skills/web-developer/SKILL.md` linking it (within 250 lines; the
   lead resolves the merge of these single lines).
8. `tools/landed-web-<unit>.test.mjs` proves 1 to 7.

Rules: speed rules stand (4gv): progressive loading, quick
interaction, a fallback and reduced motion for every scene; Arabic
and right-to-left work in every pattern; UAE only in examples; no
client names; no claim of compliance or certification; British
spelling; lines at most 80 characters; files under about 300 lines;
no paid service; do not run `npm run gen`.

## W1. Real-time 3D on the web

Three.js and React Three Fiber (with drei), and when Babylon.js,
PlayCanvas or Spline is the better choice; WebGL against WebGPU
today; the glTF pipeline from Blender (`skills/blender/`): modelling
for the web, baking light and textures, Draco and Meshopt, KTX2 and
Basis textures, LOD and instancing; physically based materials,
environment maps, shadows and post-processing; shaders (GLSL and TSL)
for the effects award sites use; camera and interaction (orbit,
scroll-driven cameras, picking). Playbooks: a 3D restaurant menu that
rotates and reveals each dish; a product configurator (colours,
parts, wheels, live price) for a bike or car workshop.

## W2. Motion, scroll and transitions

GSAP (ScrollTrigger, Flip, SplitText and the rest, licence as now
published), smooth scroll (Lenis and alternatives), scroll-driven
CSS animations and the View Transitions API, page transitions in
the frameworks the pack uses, Rive and Lottie, text and type motion
(Arabic shaping and right-to-left in split text), cursor and hover
craft, micro-interactions, and the timing and easing rules of the
best motion designers. Playbooks: a story-scroll landing page; a
portfolio or case-study site with page transitions.

## W3. Teardowns of the best current sites

Find the best sites of 2025 and 2026 (Awwwards, FWA and CSS Design
Awards winners, studio showcases, trending tech, food and automotive
sites). For at least 30, read them with Playwright (the page's
scripts and network requests show the libraries) and record in
`docs/benchmarks/web-award-sites/`: what it does, the libraries and
tools it uses, how it loads, its speed measured, and the technique
that makes it stand out. Then turn the techniques that recur into
methods in `skills/web-developer/frameworks/` (do not repeat what
`award-techniques.md` already holds; extend it by reference).

## W4. Rich sites that stay fast and rank

Core Web Vitals with heavy 3D and motion: loading order, code
splitting, lazy scenes, posters and placeholders, preloading and
priority hints, image and video formats, font loading for Arabic and
English, worker threads and OffscreenCanvas, GPU and memory budgets
for phones, measuring frame rate and interaction delay in the field;
search for rich sites (server rendering, crawlable content behind a
3D scene, structured data); accessibility of 3D and motion (keyboard,
screen readers, reduced motion). Extend
`frameworks/scroll-and-frame-budgets.md` and
`scene-fallbacks-and-rtl.md` by reference, not by rewrite.

## Scope

In: new files in `skills/web-developer/` for your unit, your
additions to its `sources.md`, the one Router line, your evals file,
one script and its test, your landed test; W3 also
`docs/benchmarks/web-award-sites/`. Out: everything else, including
existing files (name any you think wrong in your report).

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node --test tools/*.test.mjs`, `node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; files added; libraries by verdict; sources read;
what could not be read or run and why; each check's last line; what
the brief got wrong.

## W5. Design foundations (new shared pack `skills/design-foundations/`)

The craft every designer and front-end builder needs, held once and
shared (4gw). Read first what exists, and extend by reference:
`skills/graphic-designer/frameworks/` (arabic-type, font-governance,
licensing, accessibility), `skills/web-developer/frameworks/`
(media-and-fonts, responsive-layout, design-system-and-tokens,
colour-tokens-oklch, html-css-foundations), `skills/taste/`.

- Typography: scales and ratios, measure (line length), leading and
  tracking by size, hierarchy, pairing Arabic with Latin, numerals,
  variable fonts, loading and fallback metrics.
- A free-font catalogue for commercial use: at least 60 families
  (at least 20 Arabic), each with its licence read from the source
  (SIL OFL, Apache and so on; what the licence allows for web, print,
  logos and apps), foundry, styles and axes, Arabic support, where it
  works (luxury, food, tech, government-style, playful, editorial)
  and where it fails, and tested pairings. No font whose licence was
  not read.
- Space and layout: spacing scales, grids and columns, content
  widths, breakpoints and container queries, density, alignment,
  optical adjustments, right-to-left mirroring.
- Phone first: thumb zones, tap-target sizes, safe areas and notches,
  viewport units, keyboard and form behaviour, one-hand flows, how a
  desktop composition becomes a phone composition.
- Interface craft: buttons, forms, navigation, cards, tables,
  modals, empty, loading and error states, icon sizes, shadows,
  radii, borders, colour roles, dark mode, focus states.
- Experience: the heuristics of the best practitioners, information
  architecture, flows, friction, feedback, trust signals, and the
  checks a senior reviewer runs on a page.

Every rule has numbers where numbers exist. Script: a checker that
reads a CSS file and flags type, spacing and tap-target values off
the pack's scale. Evals: at least 40. Holders: add the pack to the
"Shared" list in the SKILL.md of web-developer, graphic-designer,
creative-director, logo-designer, business-kit-designer and
cro-specialist (one item each), and an entry in `org/packs.json`
(kind shared, minTopicFiles 20, minSources 30, minQuestions 40).
Evals in `evals/design-foundations/`. Sources ids start at S1.
Landed test `tools/landed-web-w5.test.mjs`.

## W6. The motion catalogue (`skills/motion-design/catalogue/`)

Read every file of `skills/motion-design/` and
`skills/web-library/` first; do not repeat them, link to them.
Build a named catalogue of at least 80 motion techniques across:
interface motion (hover, press, toggles, menus, page and route
transitions, shared-element moves, list and grid reorder, loaders),
scroll motion (reveal, pin, scrub, parallax, horizontal scroll,
image sequence, mask and clip reveals), type motion (split, stagger,
scramble, variable-axis, kinetic type, Arabic-safe), 3D and canvas
(tilt, orbit, particle, shader distortion, image hover warp), and
video motion for social posts and ads (made with Remotion,
HyperFrames, Lottie, Rive or FFmpeg as `tool-*.md` already describe).
For each: name, what it looks like, when it fits and when it does
not, duration and easing numbers, the code (CSS, the Web Animations
API, GSAP or Motion, or a Remotion or HyperFrames component) run here
and checked by screenshot or rendered frame, reduced-motion
fallback, phone cost. Group into files of 10 to 15 techniques, an
`index.md`, one line in the motion-design SKILL.md Router. Script: a
checker that reads a motion spec and flags durations and easings
outside the catalogue's ranges. Evals: at least 40 in
`evals/motion-design/catalogue-questions.md`. Sources added to
`skills/motion-design/sources.md` from S900. Landed test
`tools/landed-web-w6.test.mjs`.

W5 and W6 replace the common items 1, 3, 6 and 7 with the above where
they differ; the rest of the common done-when applies.
