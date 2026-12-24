# Creative web: what we already cover, and what is missing

Unit WD1, round 29. A study; no code and no pack changed.
Read: 2026-12-11. Tags: [npm] = npm registry, read 2026-12-11;
[judgment] = my call; "re-read" = only a search summary was seen.

## Already covered (file paths)

- Motion rules, the four jobs of motion, durations, a motion spec row,
  reduced-motion guard: `skills/web-developer/frameworks/motion-design.md`.
- Reduced motion, Lottie and Rive weight budgets (100 KB hero, 30 KB
  icon, 250 KB move to video): `skills/motion-design/
  reduced-motion-and-lottie-weight.md`.
- Page weight budget (JS 100 KB landing, 500 KB total):
  `skills/web-developer/frameworks/performance-budget.md`.
- Canvas 2D, SVG and raw WebGL with GLSL as a pure function of time,
  for film renders, not for live pages:
  `skills/motion-design/tool-canvas-svg-webgl.md`.
- three, PixiJS, GSAP, anime.js for rendered pieces, with the old GSAP
  licence verdict: `skills/motion-design/tool-motion-libraries.md`.
- Camera, light, materials, a product turn:
  `skills/motion-design/three-d-literacy.md`.
- Lottie and Rive in a render: `skills/motion-design/tool-lottie-rive.md`.
- Arabic as 3D geometry in Blender (shaping, fonts):
  `skills/blender/three-d-arabic-text.md`.
- Route table for generated media, product-truth rule:
  `skills/media-generation/route-decision.md`.
- Bilingual RTL pages: `skills/web-developer/playbooks/
  bilingual-rtl-pages.md`. Staging and rollback:
  `skills/web-developer/frameworks/staging-and-rollback.md`.

## What is missing (the build must add)

1. Nothing on live interactive 3D pages: R3F, drei, scroll-driven
   scenes, loading, disposal, device tiers.
2. WebGPU and the three.js WebGPU renderer: not mentioned.
3. 3D asset pipeline: glTF, Draco, Meshopt, KTX2, texture budgets.
4. Pinned scroll chapters that keep the visitor's speed (no GSAP, no
   smooth-scroll library), page transitions (Barba, Swup, View
   Transitions in a heavy scene).
5. Spline and Theatre.js: not in the pack.
6. Fallbacks when WebGL fails or the phone is weak.
7. Accessibility of canvas content; SEO with client-side scenes.
8. Arabic text on a live canvas (the pack only has Blender and 2D).
9. How award sites are judged.
10. The hand-off to the team for 3D, textures, loops, pictures, sound.

## A licence fact that now disagrees with the pack

`tool-motion-libraries.md` says GSAP is "not usable" in the paid
product because it required a fee-free end user. The GSAP pages read
today say otherwise (see `01-stack-and-licences.md`). Settled since:
the owner said no GSAP on any site, so no build of ours uses it.

## Not done in this unit

- No page was timed or profiled on a real phone; budgets below are
  [judgment] starting points to be measured in the build.
- Awwwards' own site was unreachable from this machine (proxy), so
  its criteria are from search summaries: re-read.
- No Rive, Spline or Theatre editor was opened.
