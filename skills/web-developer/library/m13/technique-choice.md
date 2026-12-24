# Choosing the 3D or motion technique for a brief

Verified: 2026-12-14 (links checked; Spline licence read in W1).

Use when: a brief says "something moving", "a 3D feel" or "like that
award site" and you must pick the cheapest technique that does the job.
Whether the effect is justified at all:
`../../frameworks/open-motion-stack.md`. Default tools are open
(Motion; LEDGER 4dx, 4sh). GSAP is never used on a site we build;
studying a reference that uses it is fine.
A brand or sales site has depth (live 3D, film or 3D made in advance):
`../../frameworks/premium-brand-sites.md`.

Map: the ladder from "The ladder"; per-brief picks from "Choosing";
traps from "Traps".

## The ladder

- Rule: a brand or agency site that must sell a premium service takes
  one of live 3D (rungs 7 and 8), film or 3D made in advance (rung 4),
  the client picks it, we advise one and say why (5bb), with 3 for scroll and a
  designed fallback. A client asking for 3D or "advanced" gets it;
  never downgrade on taste. Content-heavy or form-heavy
  work starts at the first rung that meets the brief and climbs only
  for a reason you can write down. Never ask the owner which. [judgment]
  1. Still image or photograph, art-directed:
     `../../frameworks/media-and-fonts.md`.
  2. CSS: transitions, `@starting-style`, scroll-driven animation,
     view transitions: `../w2/css-scroll-vt.md`.
  3. Motion library for sequences and gestures; native
     scroll read: `../w2/smooth-scroll.md`, `../w2/scroll-recipes.md`.
  4. Video loop or frame sequence: `../w2/scroll-sequence.md`,
     `../../frameworks/video-led-pages.md`.
  5. Lottie or Rive for icon and UI animation: `../w2/rive-lottie.md`.
  6. model-viewer for one product, with AR: `ar-and-model-viewer.md`.
  7. three.js or R3F for a scene the visitor controls:
     `../w1/3d-engine-choice.md`.
  8. Shaders that light, bend or grade a real picture or model, never
       draw one (5bc):
     `../w1/3d-shaders-glsl-tsl.md`, `../w1/3d-post-and-budgets.md`.
- Each rung up adds weight, test cost and a fallback to build. Write
  the fallback for rung 6 to 8 first
  (`../../frameworks/scene-fallbacks-and-rtl.md`).

## Choosing

- "Make the hero feel premium": for a brand or sales site, a live
  three.js or R3F scene, a film, or a sequence made from real models,
  the client picks it, we advise one and say why,
  lazy, over a designed poster. A still plus CSS
  reveal is only the fallback or the pick for restrained cases above.
- "Show the product from all sides": model-viewer. Not R3F unless the
  page around it is also 3D.
- "Let people build their own": R3F configurator
  (`../w1/3d-configurator-site.md`). Not model-viewer: variants and
  price logic outgrow it.
- "Scroll story with a moving object": frame sequence or video scrub
  first; live camera only if the object must react. Not a full scene
  for a fixed path.
- "Animated menu icon or lettering": Lottie or Rive; a logo moves as its
    own vector master (5be). Not video: it cannot be
  restyled or sharp at every size.
- "Hover and press feedback": CSS and a Motion spring
  (`../w2/cursor-micro.md`). Not a canvas.
- "Show a Spline or Unicorn Studio design the client likes": rebuild
  the look at rung 2 to 7, or use the export only if the owner accepts
  its licence; Spline's runtime package showed no licence field
  (`../w1/3d-engine-choice.md`). Unicorn Studio was not read here; read
  its licence and plan on the day, paid tiers need the owner.
  [judgment]
- "Particles and glow": a short video first; shaders only to move particles
  over a real picture, never to form one (5bc).
- "Sound with motion": `web-audio.md`, toggle off by default.

## Misfits and traps

- Misfit: 3D on a form-heavy or content-heavy page (booking, portal,
  documentation); use calm CSS and photography. A clinic or law brand's
  home page is not this case, and a small budget is not either: it gets
  film or 3D made in advance (5bb).
- Trap: choosing the technique before the first-paint budget
  (`../../frameworks/performance-budget.md`). The budget shapes how
  the top rung loads (lazy, poster first); it is a gate, not a
  reason to skip the rung.
- Trap: one technique for every section; mix rungs, one per job.
- Trap: a live scene with no still fallback, so reduced-motion and
  low-power users see an empty box.

## Quality gate

- Each effect names its rung, why not the rung below, and its fallback.
- The page works with motion reduced and with the scene removed.
- The weight of the heaviest rung is on the budget sheet.
