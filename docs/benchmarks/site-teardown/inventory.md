# Inventory: what we already have for creative web

Unit IN1, round 30. Read on 2026-12-11 from the repository at the
commit named by `git log` (d296978e). Every statement is from the files
named; `[judgment]` marks my reading. No code was changed and nothing
was run beyond reading. "Today" means in the repository now.

> **Overtaken, 2026-12-24.** This is what stood on 2026-12-11. The live
> 3D page, shaders, page transitions and model export named as missing
> below are ours now (`packages/site-runtime`, `packages/scene-kit`,
> `packages/env-scenes`, `packages/asset-pipe`). Never refuse a site or an
> effect from this page; read `skills/website-guide` and
> `skills/web-developer`.

## The short answer

We can make a website that is calm, fast, accessible and bilingual
(the web-developer pack), a scroll-driven film page with no build step
(scroll-kit), rendered 3D shots as image sequences or video (studio
three-d and Blender), brand files with tokens (brand-kit) and a
read-only look at any public site (site-look, web-read). We cannot yet
make a real-time 3D page, a shader background, a page transition
system, smooth-scroll timelines, text split reveals, cursor effects, a
3D configurator or a Rive page. The web-developer pack currently tells
the agent to refuse most of this on a paid page
(`frameworks/frontend-feasibility.md`, line 60). That rule has to
change for this direction [judgment].

## Package by package

### packages/scroll-kit (`@payroll/marketing-scroll-kit`)

- Makes: a scroll-scrubbed image sequence page from one film. Steps:
  `extractFrames` (WebP, 18 fps, 1280 px default) with a manifest;
  `transferBudget` (32 MiB desktop, 16 MiB mobile); `buildTimeline`
  (beats with distance in screens and a frame range, or holds);
  `lintTimeline`; `seamCheck` between legs; `writeSite` writes
  `index.html`, `scroll-kit.js`, frames and `copy.json`.
  Source: `README.md`, `src/*.ts`.
- Runs as: a library call; tests make a small film with ffmpeg, no
  paid call. ffmpeg is needed to extract frames.
- Page behaviour: native scrolling, no hijack; current frame first, a
  bounded number of pictures held in memory, jumps and reverse
  handled; a poster and the text in order for a visitor without script
  or with reduced motion; a skip link; frame sets chosen by media
  query (`pickSet`), so a phone can get a lighter set
  (`runtime/scrub.cjs`).
- Right to left: `lang` and `dir` are inputs to the page
  (`src/page.ts` line 13). Not tested with Arabic copy in what I read.
- Limits: one pinned stage, one canvas; text is beats of copy, not
  split or per-letter; no easing between frames, no smooth scroll
  (deliberate); weight is images, so a long sequence is 16 to 32 MiB
  by its own budget, heavy for a UAE phone [judgment]; no WebGL.
- Gap against award-level sites: it is the right base for "scroll
  film" sections, but it is one section type, not a site.

### packages/studio (`three-d/`, `kit/`, scenes)

- Makes: a 3D shot described as data and rendered to a numbered PNG
  sequence or an H.264 video; a "scene" page (`index.html` with
  `window.seek(t)`) that the render service films; components for
  headlines, kinetic type, counters, captions, pictures.
  Sources: `three-d/GUIDE.md`, `kit/README.md`, `src/components/`.
- Engines: Three.js 0.187.0 (MIT) with Rapier 0.21.0 physics, and
  Blender (bpy). Same description, two engines. Three.js is "fast,
  interactive to preview, or live in a page" (GUIDE, "Choosing an
  engine"), but nothing in the repository ships a live page from it
  yet [judgment]; the render route only draws frames.
- Models today: procedural only (`bean`, `sphere`, `box`, `can`,
  `panel` for screens and cards). A glTF or GLB loader or exporter
  was not found by searching `packages/studio`, `packages/scene-kit`
  and `packages/edit` for `gltf` and `glb` (the matches were in
  validators and a brief, not a loader).
- Materials and light: base colour, roughness, metallic, clear coat,
  bump, texture on cans, glass panels (coated, not refracting),
  rigs `softbox`, `darkEdge`, `highKey`, `top`, sets `seamless`,
  `tabletop`, `void`. Camera: push, orbit, depth of field, focus
  pull, framing in a safe zone. Easing: linear, ease, in, out, cubic
  bezier.
- Not in the engine: shaders written by us, post-processing chains
  (bloom, grain, chromatic split) for live pages, particles other than
  bodies, fluid (the GUIDE says liquids wait for a GPU render host),
  glTF output, any interactivity.
- Seekable scene route: a page must be a pure function of `t` (no
  timers, clock, CSS animation, `Math.random`); allowed files are its
  own folder, `__kit/studio-kit.js`, `__kit/three.js` (global `THREE`)
  and the IBM Plex fonts. That route makes video from a page; it is
  not how a client's site would run [judgment].
- Right to left: IBM Plex Sans Arabic available in scenes;
  `skills/blender/three-d-arabic-text.md` covers Arabic type in 3D.

### packages/scene-kit

- Makes: headless Blender renders (multi-view, camera paths, product
  geometry from dimensions), terrain and places from open map data
  (elevation tiles, OpenStreetMap) with a drone flyover and credits,
  AI textures with seamless tiling and maps (albedo, height, normal,
  roughness, AO), and seeded procedural models (ship, skyline, arcade,
  props; OBJ and MTL out). Source: `README.md`.
- Runs as: TypeScript calls; Blender via bpy; the texture route makes
  paid media calls through the Media port (estimate, ceiling, real
  cost).
- Limits: output is renders and OBJ, not GLB; "no imagery is
  downloaded" for terrain, the ground is drawn from vector data; the
  skyline and town are stylised stand-ins, not a client's tower.
- Use for a website: a 3D hero as pre-rendered stills or a sequence
  (feeds scroll-kit); textures for a model; a flyover as a video
  loop. [judgment]

### packages/brand-kit

- Makes: from a signed identity decision (colours with roles and
  hex, a registered font, shapes, wordmark): SVG, vector PDF, PNG,
  favicon and app icons, four variants, `colours.json`, `type.json`,
  `tokens.json`, `tokens.css`, `guide.html`, licences, manifest.
  Checks: WCAG AA contrast, legibility at the smallest size, clear
  space, Arabic joined and right to left. Fonts: Inter 4.0 and Noto
  Sans Arabic 2.013 (SIL OFL 1.1), read 2026-12-07. Source:
  `README.md`, `src/kit-files.ts`.
- Tokens today: `--color-<id>`, `--font-latin`, `--font-arabic`,
  `--clear-space-x`. That is a brand-sheet set, not a site design
  system: no type scale, spacing scale, radius, shadow, motion
  durations, easing curves, gradients or dark ground [judgment].
- "From a client's colours": the decision takes hex colours and
  roles. It needs a designer's signed decision first; there is no
  step that derives a full palette from two or three client colours
  and checks it. Missing.

### packages/site-look and packages/web-read

- site-look: one look at one page as a visitor, desktop 1366x850 or
  mobile 390x844, in a private window through a guarded door; reads
  title, description, language, direction, weight, requests, fonts,
  tags and consent, takes screenshots; also an audit (robots,
  sitemap, hreflang, JSON-LD, llms). Source: `src/index.ts`,
  `src/session.ts`, `src/facts.ts`.
- web-read: pages to markdown, map, crawl; Playwright-core 1.63.0
  (Apache-2.0); one request a second, robots obeyed, nothing
  submitted. Source: `packages/web-read/README.md`.
- Use here: measuring our own staging pages and, for the teardown
  units, a base for loaded-script and global-object probes. It has no
  Lighthouse-style lab LCP and CLS output in the files I read
  [judgment]; the web-developer pack's lab runs use their own steps
  (`playbooks/automated-ux-checks.md`, step 4).

### skills/web-developer

- Can do: build choice (static, WordPress, Shopify, Webflow, Framer,
  Salla, Zid, WooCommerce, headless), design tokens in three tiers,
  responsive and accessible design, performance budgets, media and
  fonts, bilingual right-to-left pages, tracking with consent, forms
  to CRM and WhatsApp, staging and rollback. Source: `SKILL.md`,
  `frameworks/`, `playbooks/`.
- Motion rule (`frameworks/motion-design.md`): lightest technique
  first, CSS, then CSS scroll and view transitions (as an
  enhancement), SVG or Lottie, Rive for state-driven graphics, video
  only for footage; animate `transform` and `opacity`; 100 to 200 ms
  micro, 200 to 300 ms element, 300 to 500 ms page, no more than 1 s
  without reason; reduced-motion guard; Lottie at most 50 KB each
  [judgment].
- Performance rule: LCP 2.5 s, INP 200 ms, CLS 0.1; landing page
  budget starts at HTML 30 KB compressed
  (`frameworks/performance-budget.md`).
- Headless: Next.js, Astro and similar are covered for rendering and
  crawling (`frameworks/headless-and-spa.md`), with Astro islands as
  the cheapest INP profile for a marketing site.
- Does not say: how to write Three.js or React Three Fiber, a
  shader, a Lenis or GSAP-style scroll timeline, or a WebGL fallback.
  Its feasibility note rates "scroll-linked animation, video
  backgrounds: moderate to hard; usually refuse on a paid page". Tools
  list names Lottie, dotLottie, Rive and View Transitions only
  (`tools.md`, line 145).

### skills/motion-design

- Can do: motion for video, specified as numbers (principles, easing
  and springs, transitions, kinetic type, logo reveals, holds,
  choreography), with a reduced-motion rule and Lottie weight budget
  (`reduced-motion-and-lottie-weight.md`: no travel over 8 px, no
  parallax, no zoom, no loop; entrance a 6-frame fade).
- Tool notes proved inside the HyperFrames page renderer, 2026-12-06:
  Canvas 2D particles, SVG path drawing, a full-screen GLSL noise
  background and a GLSL transition (`tool-canvas-svg-webgl.md`);
  anime.js 5.0.0 (MIT), three 0.187.0 (MIT), PixiJS 8.23.0 (MIT),
  D3 7.9.2 (ISC), lottie-web 5.13.0 and Rive canvas 2.57.1 (both MIT)
  (`tool-motion-libraries.md`, `tool-lottie-rive.md`).
- Licence rules already set there: GSAP is "not usable" in the paid
  product without a decision by the owner and counsel; LottieFiles
  animations are share-alike and not to enter the library; Rive files
  carry their own terms (not read).
- Limit: these were proved for rendering to video at a controlled
  clock, not for a live page on a visitor's phone. The shaders and
  particle code exist as notes and a 4-band test page, not as a
  reusable library [judgment].
- Arabic: `method-arabic-and-gulf.md` and the canvas note: Canvas 2D
  `ctx.direction = 'rtl'` shaped correctly; WebGL gets Arabic as a
  texture drawn on a 2D canvas first; never one box per letter.

### skills/blender

- Can do: Blender 5.3 finishing by code on a rented GPU machine:
  sequencer, Blender compositor, colour (OCIO, ACES), 3D for product and type
  (modelling, materials, light, animation, geometry nodes,
  simulation, grease pencil, Arabic text in 3D), Cycles and EEVEE
  choice and render cost, three route templates (turntable, jewellery
  macro, tower reveal) in `packages/edit/src/blender-tpl-*.ts`.
  Source: `SKILL.md`, `playbook-3d-routes.md`.
- Inputs: a client model (GLB, OBJ, FBX), the colour sheet, brand
  font. Outputs: stills or mp4.
- Limit for web: no recipe for exporting a GLB to the web (compressed
  meshes, textures, a size budget) was found by grep; the pack ends at
  film and stills [judgment]. EEVEE needs a GPU.

### skills/generation-specialist

- Can do: pictures and film through Higgsfield (models chosen per
  job, prompts, references, product fidelity, composite-or-generate,
  batch and localisation variants, Arabic-text model test, cost and
  queue rules, Emirates dress and settings). Source: `SKILL.md`,
  `playbooks/`.
- For a site: hero pictures, texture sources, film from a still for
  video loops, mascot held across clips, layered posters.
- Limits: it produces pictures and clips, not meshes. A
  3D-from-photo tool exists in the Higgsfield connector offered to
  this session (`generate_3d`); the repository's generation pack does
  not mention it (grep for meshy, tripo, hunyuan, image-to-3d found
  nothing in the pack's own files) [judgment]. Product fidelity is
  the weak point: generated products drift, so a real product needs
  the real model or composite (`playbooks/product-and-place-fidelity.md`).

Continued in `inventory-b.md`: the technique-by-technique table, what
no pack owns, and what was not done.
