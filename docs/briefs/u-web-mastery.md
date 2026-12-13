ROLE: WORKER

# Brief: creative web mastery, units W1 to W4 (4dv, 4gs, 4gt, 4gv)

Your kickoff message names your unit (W1, W2, W3 or W4). Do only that
unit. Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-web-<w1|w2|w3|w4>` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, at least
every 30 minutes. Open no pull request. Time limit 210 minutes;
check `date -u`. Progress lines to the lead at 90 and 180 minutes,
report at the end, all with `send_message`. Run `pnpm install
--frozen-lockfile` once. Useful installed skills: `animatedwebs:*`,
`21st:21st-ui`, `remotion:*`, `frontend-design:frontend-design`
(read them for method; nothing they publish is used).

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
