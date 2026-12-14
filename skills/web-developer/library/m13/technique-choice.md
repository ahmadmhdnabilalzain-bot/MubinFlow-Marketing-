# Choosing the 3D or motion technique for a brief

Verified: 2026-12-14 (links checked; Spline licence read in W1).

Use when: a brief says "something moving", "a 3D feel" or "like that
award site" and you must pick the cheapest technique that does the job.
Whether the effect is justified at all:
`../../frameworks/open-motion-stack.md`. Motion in this pack uses
Motion and Lenis (MIT); GSAP is not used (LEDGER 4dx).

Map: the ladder from "The ladder"; per-brief picks from "Choosing";
traps from "Traps".

## The ladder

- Rule: start at the first rung that meets the brief; climb only for a
  reason you can write down. [judgment]
  1. Still image or photograph, art-directed:
     `../../frameworks/media-and-fonts.md`.
  2. CSS: transitions, `@starting-style`, scroll-driven animation,
     view transitions: `../w2/css-scroll-vt.md`.
  3. Motion library for sequences and gestures; Lenis for smooth
     scroll: `../w2/smooth-scroll.md`, `../w2/scroll-recipes.md`.
  4. Video loop or frame sequence: `../w2/scroll-sequence.md`,
     `../../frameworks/video-led-pages.md`.
  5. Lottie or Rive for icon and UI animation: `../w2/rive-lottie.md`.
  6. model-viewer for one product, with AR: `ar-and-model-viewer.md`.
  7. three.js or R3F for a scene the visitor controls:
     `../w1/3d-engine-choice.md`.
  8. Shaders and post-processing for a look no model gives:
     `../w1/3d-shaders-glsl-tsl.md`, `../w1/3d-post-and-budgets.md`.
- Each rung up adds weight, test cost and a fallback to build. Write
  the fallback for rung 6 to 8 first
  (`../../frameworks/scene-fallbacks-and-rtl.md`).

## Choosing

- "Make the hero feel premium": a 6 to 10 s muted video or still plus
  CSS reveal. Not a live scene: the first paint and the phone suffer.
- "Show the product from all sides": model-viewer. Not R3F unless the
  page around it is also 3D.
- "Let people build their own": R3F configurator
  (`../w1/3d-configurator-site.md`). Not model-viewer: variants and
  price logic outgrow it.
- "Scroll story with a moving object": frame sequence or video scrub
  first; live camera only if the object must react. Not a full scene
  for a fixed path.
- "Animated logo or icon": Lottie or Rive. Not video: it cannot be
  restyled or sharp at every size.
- "Hover and press feedback": CSS and a Motion spring
  (`../w2/cursor-micro.md`). Not a canvas.
- "Show a Spline or Unicorn Studio design the client likes": rebuild
  the look at rung 2 to 7, or use the export only if the owner accepts
  its licence; Spline's runtime package showed no licence field
  (`../w1/3d-engine-choice.md`). Unicorn Studio was not read here; read
  its licence and plan on the day, paid tiers need the managing-director agent.
  [judgment]
- "Particles and glow": a short video first; shaders only if it must
  react to the pointer.
- "Sound with motion": `web-audio.md`, toggle off by default.

## Misfits and traps

- Misfit: 3D for a clinic or a law firm whose visitors are on old
  phones in a hurry; use calm CSS and photography.
- Trap: choosing the technique before the first-paint budget
  (`../../frameworks/performance-budget.md`); the budget decides the
  top rung.
- Trap: one technique for every section; mix rungs, one per job.
- Trap: a live scene with no still fallback, so reduced-motion and
  low-power users see an empty box.

## Quality gate

- Each effect names its rung, why not the rung below, and its fallback.
- The page works with motion reduced and with the scene removed.
- The weight of the heaviest rung is on the budget sheet.
