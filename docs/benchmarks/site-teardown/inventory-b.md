# Inventory, part two

Continues `inventory.md` (unit IN1, round 30, read 2026-12-11).

## Technique by technique

"Have" means we can make it now with an existing tool. "Partly" means
a piece exists. "Missing" means nothing exists. Effort: S under a
week for one builder, M one to three weeks, L over three weeks
[judgment]. Dependencies: licence per `LEDGER.md` rule (MIT, ISC, BSD,
Apache-2.0 only); versions are those the repository already pinned or
tested, otherwise "to check".

1. **Scroll-scrubbed image sequence: have.**
   Exists: scroll-kit
   To build: S to harden: Arabic proof, lighter mobile set, a drop-in section
   for a larger site (today it writes a whole page)
2. **Real-time 3D hero (Three.js or React Three Fiber): partly.**
   Exists: Three.js 0.187.0 in studio, procedural shapes, rigs, camera maths
   To build: M to L: a web runtime package (loader, resize, pause off-screen,
   DPR cap), GLB loading, a poster-first fallback, a phone budget; needs
   models (below)
3. **WebGL shader backgrounds (gradient mesh, noise, fluid): partly.**
   Exists: proved GLSL noise and transition in a test page (see
   tool-canvas-svg-webgl.md)
   To build: M: a small shader library we write ourselves, tested on a mid
   phone; fluid is L (ping-pong buffers)
4. **Particles: partly.**
   Exists: Canvas 2D seeded particles proved; Rapier bodies in 3D
   To build: S for 2D, M for GPU points on a live page
5. **Page transitions: partly.**
   Exists: rule only: CSS and View Transition API as an enhancement
   To build: S to M: a router-aware transition layer in the chosen framework
   (Astro or Next); must not break tags or consent
6. **Smooth scroll: missing.**
   Exists: scroll-kit chose native scrolling on purpose
   To build: S: a library (Lenis, MIT, to check) or none; it must switch off
   for reduced motion and keep anchors and find-in-page working
7. **Scroll-linked timelines: partly.**
   Exists: scroll-kit maps scroll to frames; CSS scroll-driven animation named
   To build: M: a timeline helper (CSS scroll-timeline where supported, a
   small script otherwise). GSAP ScrollTrigger is not usable (licence, see
   above); anime.js 5.0.0 (MIT) is the tested option
8. **Text split and reveal: missing.**
   Exists: studio kinetic type, for video only
   To build: S: split by word or line, never by letter for Arabic (per
   method-arabic-and-gulf.md), with a reduced-motion fallback
9. **Magnetic and cursor effects: missing.**
   Exists: none
   To build: S: pointer-only, off for touch and reduced motion, no focus trap
10. **Bento grids: partly.**
   Exists: responsive layout rules; no bento component
   To build: S: CSS grid with named areas, logical properties; hover light is
   a few lines of CSS
11. **Product 3D configurator: missing.**
   Exists: `can` and `panel` shapes only; Blender product templates for film
   To build: L: GLB per product, material swap, a state model, a fallback of
   pre-rendered stills per option; Rive is an alternative for simple cases
12. **Rive and Lottie interactions: partly.**
   Exists: rules, weight budget, library versions proved in renders
   To build: S to M: a live player wrapper that lazy-loads and checks the
   media query; the asset needs a designer or a licence we can state
13. **Video loops with fallbacks: partly.**
   Exists: media-and-fonts rules; film from a still (generation); Blender and
   studio renders
   To build: S: a pattern (poster, WebM and MP4, `preload`, reduced-motion and
   save-data stills), then a test for weight
14. **Editorial long-form layouts: partly.**
   Exists: UX architecture, responsive and type rules
   To build: S to M: layout templates (measure, drop caps, pull quotes, sticky
   side notes, figure captions) with Arabic and Latin
15. **Design tokens from client colours: partly.**
   Exists: brand-kit tokens (colour, font) with AA checks
   To build: M: a derivation step (scale, dark ground, accent), plus type,
   space, radius, shadow and motion tokens, output as CSS custom properties
16. **Arabic and right-to-left in all of the above: partly.**
   Exists: brand-kit Arabic joins; bilingual RTL playbook; canvas and WebGL
   notes; `dir` input in scroll-kit
   To build: M: logical properties throughout, mirrored motion values, Arabic
   in WebGL as a 2D-canvas texture, and the Arabic gate and editor to
   confirm shaping (no human reader)
17. **Performance budgets and fallbacks without WebGL: partly.**
   Exists: budget numbers, Core Web Vitals playbook, site-look weight and
   requests
   To build: M: a 3D budget (script, model, texture weights), a feature test
   for WebGL and a mid-tier phone, a static poster path, a lab run in CI

## Things the build needs that no pack owns

1. **A web runtime package.** Everything live (3D, shaders, scroll
   timelines, transitions, cursor, split text) would sit in one
   package we write, MIT-licensed dependencies only, with a reduced
   motion path and a no-WebGL path built in from the first line.
2. **3D assets.** Procedural shapes are not enough for a client's
   product. Routes: the client's model; a model made in Blender by
   code (modelling recipes exist in the Blender pack); a generated
   mesh (tool exists in the connector, unproved here). GLB export
   and compression recipe is missing.
3. **A design-system generator** from two or three client colours
   plus a short brief, extending brand-kit tokens.
4. **A page-level checker** that loads our staging page on a phone
   profile and reports LCP, CLS, script and model weight, frame rate
   and reduced-motion behaviour. site-look gives weight and requests;
   the rest is missing.
5. **Pack updates.** `frontend-feasibility.md` and
   `motion-design.md` in web-developer say "refuse" and "lightest";
   the owner's direction (`LEDGER.md` 4dw) needs a "when to go
   further" rule with budgets, so the agent can say yes safely.
6. **Proof of Arabic** on every live technique, signed off by the
   Arabic gate and editor; no person or native reader checks it.

## What I did not do

- I did not run any package or test; this is a reading inventory.
- I did not open the studio's `src/families` or the 3D engines'
  source beyond the guide and the file lists.
- Licences of Lenis and R3F were not checked here; the teardown and
  library work in other units should state them. "To check" above.
- I did not read the full text of `skills/video-production` or
  `skills/social-media-manager`, which mention 3D only in passing.
