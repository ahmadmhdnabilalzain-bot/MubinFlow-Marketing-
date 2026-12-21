# Capability map: web-a (shader and WebGL sites)

Group web-a: HorizonX (horizonx.so; the kickoff named horizonx.ai, which
answers 403 behind a sale page and is not seen), Unicorn Studio
(unicorn.studio) and Paper Shaders (shaders.paper.design, npm package
`@paper-design/shaders` 0.0.84), read 20 December 2026. Brief:
`docs/briefs/w-cap-map.md` (LEDGER 4vy). Capability first: this file judges
nothing (4tr).

## Method and limits

- Read with `tools/web.mjs read --render`, `map`, `tools/render-text.mjs`, the
  public page data of horizonx.so and the public npm packages `unicornstudio`
  2.6.6 and `@paper-design/shaders` 0.0.84 (types and file lists only, read in
  a scratch folder).
- Not seen: horizonx.ai, github.com pages (403), the Unicorn editor behind
  sign-in, anything behind a plan. No sign-up, nothing bought, no bot check
  bypassed.
- Third-party pages and media are not stored in this repository.
- Proof: two runs through our own code, filed in `lab/cap-map/web-a/` (a
  shader to MP4; four image-effects stills). Other rows say `read from code`:
  the path was found and read, not run. Those need the live run of the lead's
  pass (4kg).
- Statuses: HAVE (a path a maker can call exists), PARTIAL (part exists, the
  rest is a unit), MISSING (a unit), PLANNED (an existing rv- unit closes it),
  HELD (a ruling, no build here).

## Counts

Techniques seen: 42. HAVE 12, PARTIAL 1, MISSING 22, PLANNED 4, HELD 3. New
units: 21; rows to open: 23 (every PARTIAL and MISSING).

## Summary table

| ID | Rivals | Status | Unit |
| --- | --- | --- | --- |
| T01 | HX,PA | HAVE | - |
| T02 | HX | HAVE | - |
| T03 | HX,UN,PA | HAVE | - |
| T04 | HX,UN | HAVE | - |
| T05 | HX,UN | PARTIAL | cap-scene-sequence |
| T06 | HX,UN,PA | HAVE | - |
| T07 | HX,UN | MISSING | cap-video-fx |
| T08 | HX | HAVE | - |
| T09 | HX | HAVE | - |
| T10 | HX | PLANNED | rv-mockup-video |
| T11 | HX | MISSING | cap-mockup-screen |
| T12 | HX | MISSING | cap-env-scenes |
| T13 | HX | PLANNED | rv-svg3d |
| T14 | HX | MISSING | cap-ui-micro |
| T15 | HX | MISSING | cap-ui-motion |
| T16 | HX | HAVE | - |
| T17 | HX,UN | HAVE | - |
| T18 | HX,UN | HAVE | - |
| T19 | HX | MISSING | cap-figma-assets |
| T20 | HX | HELD | owner:4tr |
| T21 | UN,PA | MISSING | cap-layer-stack |
| T22 | UN | MISSING | cap-fx-blur-lens |
| T23 | UN | MISSING | cap-fx-distort |
| T24 | UN | MISSING | cap-effects-stylise |
| T25 | UN | HAVE | - |
| T26 | UN | MISSING | cap-depth-relight |
| T27 | UN | MISSING | cap-text-presets |
| T28 | UN | MISSING | cap-depth-relight |
| T29 | UN | MISSING | cap-sdf-solids |
| T30 | UN | MISSING | cap-cloth-layer |
| T31 | UN | MISSING | cap-particle-form |
| T32 | PA,HX | MISSING | cap-shader-extra |
| T33 | UN | MISSING | cap-scene-variables |
| T34 | UN | MISSING | cap-scene-events |
| T35 | UN | MISSING | cap-scene-sequence |
| T36 | UN | MISSING | cap-shader-author |
| T37 | UN | PLANNED | rv-scene-chat |
| T38 | UN | PLANNED | rv-model-upload |
| T39 | UN | MISSING | cap-embed-targets |
| T40 | UN | HAVE | - |
| T41 | UN | HELD | owner:4rl |
| T42 | PA | HELD | owner:4tj |

HX HorizonX, UN Unicorn Studio, PA Paper Shaders.

## Techniques in full

### T01 Full-frame WebGL2 shader families

- Technique: Full-frame WebGL2 shader families (particles, gradients, lines,
  ripples, waves, light, glass and metal, dither and print).
- Rivals: horizonx, paper-shaders.
- Evidence: HorizonX shaders page lists 251 results in 10 families; each item
  text says WebGL2. Paper npm package holds 28 shader modules.
- Likely tools: hand-written GLSL on WebGL2 (OGL named once in page data).
- Ours: packages/shader-library (32 shaders, 251 looks, catalogue.json).
  Status HAVE.
- Proof: ran: lab/cap-map/web-a/look-fluted-glass.mp4.

### T02 Pointer-reactive shader

- Technique: Pointer-reactive shader (cursor swell, parallax, tap-hold swell).
- Rivals: horizonx.
- Evidence: Item text: pointer motion lifts the liquid, a tap holds the swell
  for 1.6 seconds.
- Likely tools: WebGL2 uniforms fed by pointer events.
- Ours: packages/shader-library/src/looks/engine-e.ts, engine-f.ts (pointer
  uniforms). Status HAVE.
- Proof: read from code; not run.

### T03 Fallback ladder: reduced-motion still, no-WebGL static, off-screen

- Technique: Fallback ladder: reduced-motion still, no-WebGL static,
  off-screen pause, pixel-ratio cap.
- Rivals: horizonx, unicorn-studio, paper-shaders.
- Evidence: HorizonX text: reduced motion keeps a still frame, no WebGL2 keeps
  a static gradient. Unicorn docs: lazy load, off-screen pause.
- Likely tools: matchMedia, IntersectionObserver, canvas fallback.
- Ours: packages/shader-library/src/runtime.ts (shader, still, gradient);
  packages/site-shaders/src/budget.ts, fallback.ts;
  packages/site-runtime/src/capabilities.ts. Status HAVE.
- Proof: read from code; browser tests exist in the packages.

### T04 Live tuning panel with code export

- Technique: Live tuning panel with code export (HTML, React, Svelte) and
  copy-as-prompt.
- Rivals: horizonx, unicorn-studio.
- Evidence: HorizonX cursors page: open one, tune it live, copy as HTML,
  Svelte or React. Unicorn: export as component or JSON.
- Likely tools: in-browser controls over uniforms, code templates.
- Ours: packages/shader-library/src/looks/editor.ts and export.ts;
  packages/library-mcp (marketing_export_effect, marketing_copy_prompt).
  Status HAVE.
- Proof: read from code; order-linked tuner is rv-tuner.

### T05 Shader scene to video file

- Technique: Shader scene to video file (loop clip, 4K, WebM, up to 120 fps).
- Rivals: horizonx, unicorn-studio.
- Evidence: HorizonX shader page shows an Export MP4 button. Unicorn pricing
  text: 4K video exports up to 120 fps; MP4, WebM, stills.
- Likely tools: WebGL frame capture then ffmpeg.
- Ours: packages/shader-library/live/looks-video.ts (MP4 only, sizes to 2160,
  60 fps at most, 15 s at most). Status PARTIAL, unit `cap-scene-sequence`.
- Proof: ran: look-fluted-glass.mp4 (720 p, 24 fps, 5 s, 120 frames).

### T06 Image texture filters

- Technique: Image texture filters (ASCII, dither, halftone, riso, CRT,
  stipple, glass blocks, VHS, contour, stained glass).
- Rivals: horizonx, unicorn-studio, paper-shaders.
- Evidence: HorizonX textures page lists about 100 looks in 20 groups; Unicorn
  docs list Dither, Halftone, Glyph Dither; Paper has image-dithering and
  halftone modules.
- Likely tools: CPU or GPU raster passes.
- Ours: packages/image-effects (84 presets, 13 engines). Status HAVE.
- Proof: ran: fx-image-dithering.jpg, fx-halftone-generator.jpg,
  fx-crt-filter.jpg, fx-fluted-glass.jpg.

### T07 Time-based image effects on a video clip

- Technique: Time-based image effects on a video clip (slit scan, VHS
  tracking, trace motion, motion blur).
- Rivals: horizonx, unicorn-studio.
- Evidence: HorizonX textures: Slit Scan, VHS Tracking, Trace Motion, CRT
  filter for images and video. Unicorn: Motion Blur, Nineties VHS.
- Likely tools: frame loop over a decoded clip, previous-frame buffer.
- Ours: MISSING: image-effects renders one picture at time t; no clip
  pipeline. Status MISSING, unit `cap-video-fx`.
- Proof: build; proof by a UAE shop clip.

### T08 Tuned cursors

- Technique: Tuned cursors (instrument, matter, characters, originals).
- Rivals: horizonx.
- Evidence: HorizonX cursors page: 41 cursors in 4 groups, tune live, copy as
  HTML, Svelte or React.
- Likely tools: Canvas 2D, springs, small physics.
- Ours: packages/cursor-library (41 cursors, export HTML, React, Svelte).
  Status HAVE.
- Proof: read from code; not run.

### T09 3D device and print mockups with pose, light, lens, backdrop

- Technique: 3D device and print mockups with pose, light, lens, backdrop.
- Rivals: horizonx.
- Evidence: HorizonX mockups page: 43 results in screens, packaging, brand and
  print, apparel, outdoor.
- Likely tools: three.js, rendered stills.
- Ours: packages/mockup-studio (46 recipes, PNG, JPG, MP4, embed). Status
  HAVE.
- Proof: read from code; not run.

### T10 Mockup motion clips

- Technique: Mockup motion clips.
- Rivals: horizonx.
- Evidence: HorizonX: 20 mockup videos a month on the plans.
- Likely tools: three.js frames then ffmpeg.
- Ours: packages/mockup-studio/src/video.ts; unit rv-mockup-video is planned.
  Status PLANNED, unit `rv-mockup-video`.
- Proof: covered by planned unit.

### T11 Screen recording played on a 3D device screen

- Technique: Screen recording played on a 3D device screen (phone, laptop,
  phone in hand).
- Rivals: horizonx.
- Evidence: HorizonX mockups page: drop your screenshot or screen recording
  onto a 3D phone, pose it, light the shot.
- Likely tools: video element as three.js texture, frame-stepped capture.
- Ours: MISSING: mockup-studio design input is a still picture. Status
  MISSING, unit `cap-mockup-screen`.
- Proof: build; proof by a clip.

### T12 Real-time 3D environments

- Technique: Real-time 3D environments (landscape, water and coast, sky and
  space, interior, abstract).
- Rivals: horizonx.
- Evidence: HorizonX 3D environments page: 33 results, New: three.js worlds
  ready behind a hero.
- Likely tools: three.js, procedural geometry, sky and water shaders.
- Ours: partial parts only: packages/site-runtime/src/scenes (particles,
  glass, grid, turntable, camera-path); no environment family set. Status
  MISSING, unit `cap-env-scenes`.
- Proof: build; proof by 5 environments, 1 each.

### T13 SVG or logo to an extruded 3D object

- Technique: SVG or logo to an extruded 3D object.
- Rivals: horizonx.
- Evidence: HorizonX tools menu: SVG to 3D.
- Likely tools: three.js SVGLoader, ExtrudeGeometry.
- Ours: unit rv-svg3d is planned. Status PLANNED, unit `rv-svg3d`.
- Proof: covered by planned unit.

### T14 Micro UI controls

- Technique: Micro UI controls (switch, checkbox, range, stepper, tooltip,
  input, selector, pagination, breadcrumb, accordion, modal).
- Rivals: horizonx.
- Evidence: HorizonX tools page: UI/UX group lists these as tunable
  components; 354 tools in all.
- Likely tools: React, CSS, small motion.
- Ours: MISSING: packages/ui-library has 51 section-level components and no
  control set. Status MISSING, unit `cap-ui-micro`.
- Proof: build; proof in Chromium.

### T15 Motion UI pieces

- Technique: Motion UI pieces (loaders, AI thinking state, assistant pill,
  orbs, glow cards, animated charts).
- Rivals: horizonx.
- Evidence: HorizonX tools: Plasma Orb, Assistant Pill, HorizonX Glow, Glyph
  Rocker; groups Loaders, Thinking, Orbs, Charts.
- Likely tools: CSS, canvas, small WebGL.
- Ours: MISSING (grep finds no loader, orb or thinking component in
  ui-library). Status MISSING, unit `cap-ui-motion`.
- Proof: build; proof in Chromium.

### T16 3D and perspective components

- Technique: 3D and perspective components (parallax, depth, tunnel, tube,
  globe, galleries, sliders).
- Rivals: horizonx.
- Evidence: HorizonX tools: 3D and Perspective group, Tunnel Fold Slider,
  Cobalt Sphere.
- Likely tools: three.js, CSS perspective.
- Ours: packages/site-shaders (fx-tunnel, fx-sphere, fx-orb, fx-gallery,
  fx-helix); packages/site-runtime/src/scenes/grid.ts. Status HAVE.
- Proof: read from code; not run.

### T17 Scroll, marquee, image reveal and pinned sections

- Technique: Scroll, marquee, image reveal and pinned sections.
- Rivals: horizonx, unicorn-studio.
- Evidence: HorizonX tools: Scroll, Loading and Pointer Physics groups.
  Unicorn: scroll events.
- Likely tools: Lenis, scroll timelines, clip paths.
- Ours: packages/site-runtime/src/scroll (pin, hscroll, clip-reveal, marquee,
  kinetic, frame); scroll-timeline/. Status HAVE.
- Proof: read from code; browser tests exist. No preloader by design (4sh).

### T18 Library access for agents

- Technique: Library access for agents (MCP, copy prompt, setup guide).
- Rivals: horizonx, unicorn-studio.
- Evidence: HorizonX: MCP access for your agent. Unicorn: Claude, Cursor,
  Codex over MCP.
- Likely tools: MCP server.
- Ours: packages/library-mcp. Status HAVE.
- Proof: read from code; not run.

### T19 Figma-side delivery

- Technique: Figma-side delivery (Figma files, plugin, design tokens).
- Rivals: horizonx.
- Evidence: HorizonX figma-plugin page and the Figma bridge in its HTML; each
  product ships as Figma file or code.
- Likely tools: Figma plugin API.
- Ours: MISSING: no Figma export in any package. Status MISSING, unit
  `cap-figma-assets`.
- Proof: build export only; plugin run waits (4uo).

### T20 Game assets, CC0 3D models, sounds and icon sets

- Technique: Game assets, CC0 3D models, sounds and icon sets.
- Rivals: horizonx.
- Evidence: HorizonX home text: game assets, CC0 3D models, sounds, icon sets.
- Likely tools: asset library.
- Ours: rows website.horizonx.cap09, cap47-49 exist, held (4tr, 4so). Status
  HELD, unit `owner:4tr`.
- Proof: no build; not a website order.

### T21 Effect layer stack over image, video, text or 3D, with blend

- Technique: Effect layer stack over image, video, text or 3D, with blend
  modes, masks, multi-pass and sizing (fit, scale, offset).
- Rivals: unicorn-studio, paper-shaders.
- Evidence: Unicorn: effects stack as layers with blend modes and masks over
  any layer. Paper: image shaders take fit, scale, rotation, offset.
- Likely tools: WebGL2 ping-pong framebuffers.
- Ours: MISSING: site-runtime/shaders/pass.ts is one full-screen pass; no
  stack. Status MISSING, unit `cap-layer-stack`.
- Proof: build; proof by three layers over a photo.

### T22 Real-time blur and glow family

- Technique: Real-time blur and glow family (blur, bokeh, radial, zoom,
  progressive, bloom, halation, chromatic aberration).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: Blur and Focus (10 items), Lighting and
  Glow, Chromatic aberration.
- Likely tools: separable blur passes, threshold bloom.
- Ours: partial: packages/site-runtime/src/shaders/post.ts (bloom and depth of
  field for three.js scenes only). Status MISSING, unit `cap-fx-blur-lens`.
- Proof: build; proof by a pass chain.

### T23 Distortion and feedback family

- Technique: Distortion and feedback family (liquify, shatter, stretch, polar,
  swirl, feedback, light trail).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: Distortion and Refraction (25 items),
  Feedback, Light trail.
- Likely tools: displacement passes, previous-frame feedback.
- Ours: partial: site-runtime/src/shaders (distortion, ripple, flow-field),
  cursor-library/src/sim/fluid.ts; no feedback or shatter. Status MISSING,
  unit `cap-fx-distort`.
- Proof: build; proof by a pass chain.

### T24 Stylise extras

- Technique: Stylise extras (guilloche, recursive grid, mondrian blocks,
  tracking markers, pixel stretch).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page, Stylize, Dither and Print: Guilloche,
  Recursive Grid, Mondrian, Blob tracking, Pixel stretch.
- Likely tools: raster passes.
- Ours: image-effects has dither, engrave, glyph, riso, signal; none of these
  five. Status MISSING, unit `cap-effects-stylise`.
- Proof: build; proof by 5 stills.

### T25 Colour and grain

- Technique: Colour and grain (adjust, duotone, gradient map, posterize,
  vignette, film grain).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: Color and Grading, Texture and Grain.
- Likely tools: shader colour maths.
- Ours: packages/image-effects/src/engines/tonal.ts;
  packages/site-runtime/src/shaders/film.ts. Status HAVE.
- Proof: read from code; not run.

### T26 Lighting passes

- Technique: Lighting passes (2D light with shadows, point light, tri light,
  window light, normal-map light).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page, Lighting and Glow: 2D Light, Point light,
  Tri Light, Window Light.
- Likely tools: normal-from-luma, shadow march.
- Ours: MISSING: nothing lights a flat layer. Status MISSING, unit
  `cap-depth-relight`.
- Proof: build; proof by a lit photo.

### T27 Per-glyph text animation presets

- Technique: Per-glyph text animation presets (20+, in and out, retimed).
- Rivals: unicorn-studio.
- Evidence: Unicorn home: 20+ text animations, glyph by glyph, retimed on the
  timeline.
- Likely tools: split text, springs, per-letter stagger.
- Ours: partial: site-runtime/src/split-text.ts, scroll/kinetic.ts;
  motion-html kineticType (few named presets). Status MISSING, unit
  `cap-text-presets`.
- Proof: build; proof by 20 clips, Arabic included.

### T28 Image depth map and relight

- Technique: Image depth map and relight (2.5D parallax, dynamic light, cast
  shadows).
- Rivals: unicorn-studio.
- Evidence: Unicorn docs page image-depth-relighting: 3D depth, Relight,
  custom maps and cutouts.
- Likely tools: depth model, parallax shader, shadow march.
- Ours: MISSING: only hover-distort and fx-tilt (flat tilt). Status MISSING,
  unit `cap-depth-relight`.
- Proof: build; proof by 1 photo.

### T29 3D SDF solids and lens shapes that refract the layers below

- Technique: 3D SDF solids and lens shapes that refract the layers below
  (sphere, torus, gem, blob, star, link, ribbon).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: 2D SDF, 3D SDF, 3D SDF strip, with clay,
  metal, glass and hologram materials.
- Likely tools: raymarched signed-distance fields.
- Ours: partial: site-runtime/src/scenes/glass.ts (one three.js glass object),
  site-shaders fx-glass, fx-star, fx-sculpt. Status MISSING, unit
  `cap-sdf-solids`.
- Proof: build; proof by 7 shapes, 4 materials.

### T30 Cloth simulation layer

- Technique: Cloth simulation layer (gravity, wind, pins, cursor pushes, image
  or video mapped).
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: Cloth Physics.
- Likely tools: verlet grid, mesh shaded with a texture.
- Ours: partial: packages/cursor-library/src/sim/cloth.ts (a cursor, not a
  layer). Status MISSING, unit `cap-cloth-layer`.
- Proof: build; proof by a flag clip.

### T31 Particles that form an SVG or text silhouette and scatter from the

- Technique: Particles that form an SVG or text silhouette and scatter from
  the cursor.
- Rivals: unicorn-studio.
- Evidence: Unicorn effects page: Particle formation.
- Likely tools: GPU point morph, pointer force.
- Ours: partial: site-runtime/src/scenes/particles.ts (sphere, ring, cube,
  helix only). Status MISSING, unit `cap-particle-form`.
- Proof: build; proof by Arabic and Latin word.

### T32 Further generative shaders

- Technique: Further generative shaders (metaballs, colour panels, dot orbit,
  pulsing border, gem smoke).
- Rivals: paper-shaders, horizonx.
- Evidence: Paper package lists metaballs, color-panels, dot-orbit,
  pulsing-border, gem-smoke among its 28. HorizonX has Metaballs, Gem Smoke,
  Gradient Dots.
- Likely tools: fragment shaders.
- Ours: MISSING: no match in shader-library, site-shaders or ui-library.
  Status MISSING, unit `cap-shader-extra`.
- Proof: build; proof by 5 loops.

### T33 Named variables, variants and a runtime API bound to code or audio

- Technique: Named variables, variants and a runtime API bound to code or
  audio (set, get, on change, manifest).
- Rivals: unicorn-studio.
- Evidence: Unicorn docs page variables and SDK types: setVariable,
  getVariableManifest, onVariableChange, setVariant; mic and clock demos.
- Likely tools: typed parameter registry.
- Ours: partial: shader-library runtime.ts update(settings) only. Status
  MISSING, unit `cap-scene-variables`.
- Proof: build; proof by 3 variants.

### T34 Events bound to scene parameters

- Technique: Events bound to scene parameters (appear, scroll in view, while
  scrolling, hover, mouse move, stages, breakpoints) and pointer-scrubbed
  frame sequences.
- Rivals: unicorn-studio.
- Evidence: Unicorn docs page events: Appear, Hover, Mousemove, Interaction
  Timeline, Breakpoints; Video Sequence mouse-trail scrub.
- Likely tools: IntersectionObserver, scroll timelines, pointer maths.
- Ours: partial: site-runtime/src/scroll-timeline (CSS looks) and interact/;
  not bound to shader parameters. Status MISSING, unit `cap-scene-events`.
- Proof: build; proof in Chromium.

### T35 Multi-shot sequence with transitions and layered easing on one

- Technique: Multi-shot sequence with transitions and layered easing on one
  timeline.
- Rivals: unicorn-studio.
- Evidence: Unicorn home: arrange scenes into multi-shot sequences, ease
  layers on a shared timeline.
- Likely tools: frame renderer plus ffmpeg concat.
- Ours: partial: mockup-studio keyframes (one scene). Status MISSING, unit
  `cap-scene-sequence`.
- Proof: build; proof by a 3-shot clip.

### T36 Custom multi-pass GLSL written from a brief, compile-checked, with

- Technique: Custom multi-pass GLSL written from a brief, compile-checked,
  with controls kept (hackable layers).
- Rivals: unicorn-studio.
- Evidence: Unicorn docs page ai-shader-generator: generate, compile-check,
  refine GLSL ES 3.00; Legend plan reads and edits shader code over MCP.
- Likely tools: model port, WebGL2 compile in headless Chromium.
- Ours: MISSING: shader-library shaders are fixed. Status MISSING, unit
  `cap-shader-author`.
- Proof: build; proof by 3 briefs, stand-in model.

### T37 Agent edits of a scene by chat

- Technique: Agent edits of a scene by chat.
- Rivals: unicorn-studio.
- Evidence: Unicorn home: Unicorn Agent credits and MCP edits.
- Likely tools: LLM tool loop.
- Ours: unit rv-scene-chat is planned. Status PLANNED, unit `rv-scene-chat`.
- Proof: covered by planned unit.

### T38 Own 3D model and font upload

- Technique: Own 3D model and font upload.
- Rivals: unicorn-studio.
- Evidence: Unicorn pricing: 3D model uploads, custom fonts.
- Likely tools: glTF, font loading.
- Ours: unit rv-model-upload is planned. Status PLANNED, unit
  `rv-model-upload`.
- Proof: covered by planned unit.

### T39 Embed targets and runtime budget

- Technique: Embed targets and runtime budget (React, Next, Vue, Svelte,
  Framer, Webflow, HTML, self-host JSON; 62.5 KB gzip runtime).
- Rivals: unicorn-studio.
- Evidence: Unicorn home and docs embed page: 62.5 KB gzipped WebGL2 runtime;
  options scale, dpi, fps, lazyLoad, production.
- Likely tools: small runtime, wrapper packages.
- Ours: partial: shader-library export (html, react, svelte); site-shaders
  export-react, export-svelte. Status MISSING, unit `cap-embed-targets`.
- Proof: build; proof by size gate.

### T40 Remixable template library

- Technique: Remixable template library (140+ scenes).
- Rivals: unicorn-studio.
- Evidence: Unicorn templates page, 140+ remixable.
- Likely tools: template data.
- Ours: packages/page-templates; shader-library looks editor. Status HAVE.
- Proof: read from code; not run.

### T41 Hosted live republish of a published scene without redeploy

- Technique: Hosted live republish of a published scene without redeploy.
- Rivals: unicorn-studio.
- Evidence: Unicorn home: hosted embeds update live after Publish.
- Likely tools: hosted scene store.
- Ours: held by design: no self-serve editor, rounds (4rl). Status HELD, unit
  `owner:4rl`.
- Proof: no build.

### T42 Paper design app

- Technique: Paper design app (HTML and CSS canvas, MCP, design to code).
- Rivals: paper-shaders.
- Evidence: paper.design home: a connected design canvas with agents.
- Likely tools: desktop design tool.
- Ours: not a website technique; outside this group. Status HELD, unit
  `owner:4tj`.
- Proof: no build.

## Build units

Each unit creates one new package folder and changes no existing file, so no
two units share a file. Rules for every unit: line length 80, British
spelling, UAE only (4fq), no price (4ro), no rival name, look or asset in the
product, a model step uses its recorded stand-in (4sm), nothing is called good
(4tr), a live run is filed in `docs/verification/<unit-id>.txt` (4kg). A unit
does not edit `org/rival-gaps`.

### cap-cloth-layer (about 2.5 h)

- Closes: T30.
- Creates: `packages/cloth-layer/**` with its tests and README.
- Changes: nothing shared; imports the cursor cloth sim read-only.
- Tests: a hanging sheet with gravity, wind, pinned corners, pointer folds and
  an image or video texture; solid, wireframe and glass looks.
- Live proof: a 4 s clip of a shop banner as cloth; reduced-motion still;
  filed in `docs/verification/cap-cloth-layer.txt`.
- Needs: nothing.

### cap-depth-relight (about 3 h)

- Closes: T26, T28.
- Creates: `packages/depth-relight/**` with its tests and README.
- Changes: nothing shared.
- Tests: depth map from a photo (model port with recorded stand-in; one real
  fal call at most), parallax by pointer, point and window light, cast shadow
  from the depth map, 2D lighting on flat layers.
- Live proof: one photo lit at three angles and moved by parallax in Chromium;
  spend under USD 1; filed in `docs/verification/cap-depth-relight.txt`.
- Needs: nothing (the fal path is already connected).

### cap-effects-stylise (about 2.5 h)

- Closes: T24.
- Creates: `packages/effects-stylise/**` with its tests and README.
- Changes: nothing shared.
- Tests: guilloche, recursive grid, mondrian blocks, tracking markers (box,
  circle, label) and pixel stretch on the image-effects raster type.
- Live proof: five stills from one UAE shop photo, each different from the
  source and from each other; filed in
  `docs/verification/cap-effects-stylise.txt`.
- Needs: nothing.

### cap-embed-targets (about 2 h)

- Closes: T39.
- Creates: `packages/embed-targets/**` with its tests and README.
- Changes: nothing shared.
- Tests: Vue wrapper, plain script embed with lazy load, scale, dpi and fps
  options, snippets for Webflow and Framer code embeds, and a gzip size gate
  on the runtime.
- Live proof: each target built and loaded in Chromium; the size gate fails on
  a planted bloat; filed in `docs/verification/cap-embed-targets.txt`.
- Needs: nothing.

### cap-env-scenes (about 3 h)

- Closes: T12.
- Creates: `packages/env-scenes/**` with its tests and README.
- Changes: nothing shared; the hold of rows cap06 and cap51 stays (4tr): the
  unit builds the maker and judges nothing.
- Tests: five three.js environment builders (sky dome, water and coast,
  terrain, interior room, abstract), each with time of day, camera path and
  still fallback.
- Live proof: one frame and a 6 s clip per family, phone form measured; filed
  in `docs/verification/cap-env-scenes.txt`.
- Needs: nothing.

### cap-figma-assets (about 2.5 h)

- Closes: T19.
- Creates: `packages/figma-assets/**` with its tests and README.
- Changes: nothing shared.
- Tests: export a look or component as Figma-pasteable SVG frames, a cover
  still and a tokens file, plus a plugin manifest and loader.
- Live proof: files written and validated against the plugin manifest schema;
  running inside Figma waits (4uo); filed in
  `docs/verification/cap-figma-assets.txt`.
- Needs: nothing.

### cap-fx-blur-lens (about 2.5 h)

- Closes: T22.
- Creates: `packages/fx-blur-lens/**` with its tests and README.
- Changes: nothing shared.
- Tests: blur, fast blur, bokeh, radial, zoom, progressive, bloom, halation
  and chromatic aberration as layer effects with controls.
- Live proof: a chain on one photo; each effect changes pixels, none is blank;
  frame budget on a phone-size canvas; filed in
  `docs/verification/cap-fx-blur-lens.txt`.
- Needs: cap-layer-stack merged.

### cap-fx-distort (about 3 h)

- Closes: T23.
- Creates: `packages/fx-distort/**` with its tests and README.
- Changes: nothing shared.
- Tests: liquify, shatter, stretch, polar, swirl, flow, feedback with a
  pointer brush, and a light trail; stable over 60 frames of feedback.
- Live proof: a feedback clip of 3 s and a shatter still on one photo; filed
  in `docs/verification/cap-fx-distort.txt`.
- Needs: cap-layer-stack merged.

### cap-layer-stack (about 3 h)

- Closes: T21.
- Creates: `packages/layer-stack/**` with its tests and README.
- Changes: nothing shared.
- Tests: ordered layers (image, video, text, solid) with blend modes, masks
  and per-layer effect passes in ping-pong buffers; fit, scale and offset
  sizing; one effect interface the later fx units plug into.
- Live proof: three layers over a photo rendered in headless Chromium, frame
  differs from the source, still fallback without WebGL; filed in
  `docs/verification/cap-layer-stack.txt`.
- Needs: nothing.

### cap-mockup-screen (about 2.5 h)

- Closes: T11.
- Creates: `packages/mockup-screen/**` with its tests and README.
- Changes: nothing shared; imports mockup-studio read-only.
- Tests: a screen recording played on a phone, laptop or phone-in-hand model,
  posed and lit, exported to MP4.
- Live proof: a 5 s clip of one real site capture on a phone, probed; filed in
  `docs/verification/cap-mockup-screen.txt`.
- Needs: nothing (rv-mockup-video owns video.ts).

### cap-particle-form (about 2 h)

- Closes: T31.
- Creates: `packages/particle-form/**` with its tests and README.
- Changes: nothing shared; reads site-runtime scenes read-only.
- Tests: particles that form any SVG path or a word (Arabic shaped, never cut
  below the word), scatter from the pointer and return.
- Live proof: an Arabic word and an English word formed and scattered, frames
  captured; reduced motion shows the formed shape; filed in
  `docs/verification/cap-particle-form.txt`.
- Needs: nothing.

### cap-scene-events (about 3 h)

- Closes: T34.
- Creates: `packages/scene-events/**` with its tests and README.
- Changes: nothing shared; speaks to any scene through a small set-parameter
  interface.
- Tests: appear, scroll in view, while scrolling, hover and mouse move bound
  to parameters, a stage timeline, breakpoints, a pointer-scrubbed frame
  sequence.
- Live proof: one look reacting to each event in Chromium with captured
  frames; touch and reduced-motion rules; filed in
  `docs/verification/cap-scene-events.txt`.
- Needs: nothing.

### cap-scene-sequence (about 3 h)

- Closes: T05, T35.
- Creates: `packages/scene-sequence/**` with its tests and README.
- Changes: nothing shared; calls shader-library looks-video read-only.
- Tests: ordered shots with transitions, MP4 and WebM, widths to 3840, a 120
  fps option and stills; limits refuse with a reason.
- Live proof: a 3-shot 10 s clip at 1080 p and a 3840-wide still, both probed;
  filed in `docs/verification/cap-scene-sequence.txt`.
- Needs: nothing.

### cap-scene-variables (about 2.5 h)

- Closes: T33.
- Creates: `packages/scene-variables/**` with its tests and README.
- Changes: nothing shared.
- Tests: typed named variables, variants, set, get, on-change, a manifest, and
  sources (page code, scroll value, audio level, clock).
- Live proof: one look driven by three variants and an audio level in
  Chromium; manifest listed; filed in
  `docs/verification/cap-scene-variables.txt`.
- Needs: nothing.

### cap-sdf-solids (about 3 h)

- Closes: T29.
- Creates: `packages/sdf-solids/**` with its tests and README.
- Changes: nothing shared.
- Tests: raymarched sphere, torus, gem, blob, star, chain link and ribbon
  strip; clay, lacquer, metal, glass (refracts a backdrop) and matcap
  materials; twist, bend, taper.
- Live proof: 7 shapes in 4 materials over a page background, one frame each,
  phone budget measured; filed in `docs/verification/cap-sdf-solids.txt`.
- Needs: nothing.

### cap-shader-author (about 3 h)

- Closes: T36.
- Creates: `packages/shader-author/**` with its tests and README.
- Changes: nothing shared.
- Tests: brief to GLSL ES 3.00 through a model port (recorded stand-in 4sm, no
  Anthropic key 4us), compile and render check in headless Chromium,
  multi-pass, controls kept, refuses blank or heavy output.
- Live proof: three briefs end to end on the stand-in, each compiled, moving
  and non-blank; filed in `docs/verification/cap-shader-author.txt`.
- Needs: nothing.

### cap-shader-extra (about 2.5 h)

- Closes: T32.
- Creates: `packages/shader-extra/**` with its tests and README.
- Changes: nothing shared; registration in library-mcp waits.
- Tests: five new WebGL2 families (metaballs, colour panels, dot orbit,
  pulsing border, gem smoke), each with a settings schema, still fallback,
  reduced motion and loop; unique ids; no copied code.
- Live proof: one real 12 s loop per family through the shader-library live
  path to MP4, probed with ffprobe; filed in
  `docs/verification/cap-shader-extra.txt`.
- Needs: nothing.

### cap-text-presets (about 2 h)

- Closes: T27.
- Creates: `packages/text-presets/**` with its tests and README.
- Changes: nothing shared; imports split-text read-only.
- Tests: 20 named per-glyph in and out presets, retimable, word-level for
  Arabic and other cursive scripts, reduced motion shows the end.
- Live proof: 20 presets rendered as clips in English and Arabic; filed in
  `docs/verification/cap-text-presets.txt`.
- Needs: nothing.

### cap-ui-micro (about 3 h)

- Closes: T14.
- Creates: `packages/ui-micro/**` with its tests and README.
- Changes: nothing shared.
- Tests: switch, checkbox, range, stepper, tooltip, input, selector,
  pagination, breadcrumb, accordion and modal: each with a tuning schema,
  English and Arabic, light and dark, reduced motion, 44 px targets.
- Live proof: each component in Chromium at 390 and 1440 wide, four ways;
  filed in `docs/verification/cap-ui-micro.txt`.
- Needs: nothing.

### cap-ui-motion (about 3 h)

- Closes: T15.
- Creates: `packages/ui-motion/**` with its tests and README.
- Changes: nothing shared.
- Tests: loaders, an AI thinking state, an assistant pill, orbs, glow cards
  and animated chart bars; motion on transform and opacity, reduced motion
  shows the end state.
- Live proof: each in Chromium at two widths, English and Arabic, with a 3 s
  capture per piece; filed in `docs/verification/cap-ui-motion.txt`.
- Needs: nothing.

### cap-video-fx (about 2.5 h)

- Closes: T07.
- Creates: `packages/video-fx/**` with its tests and README.
- Changes: nothing shared.
- Tests: decode a clip to frames, run an image-effects preset per frame with a
  previous-frame buffer (slit scan, trace, VHS), encode H.264.
- Live proof: a 4 s shop clip through three presets; frame count and duration
  checked with ffprobe; filed in `docs/verification/cap-video-fx.txt`.
- Needs: nothing.

Total about 56 worker hours over 21 units. If slots are few, start with
cap-layer-stack (two units wait for it), cap-scene-variables,
cap-scene-events, cap-depth-relight, cap-sdf-solids, cap-shader-extra and
cap-video-fx.

## Notes for the lead

- Planned units already close T10, T13, T37 and T38 and the order link of T04
  (rv-tuner). No new unit repeats them.
- T12 (environments) and T20 sit under rows held by 4tr: the unit builds the
  maker, the hold on judging stays.
- T41 (hosted republish) is excluded by the rounds rule (4rl).
- Many look names in `packages/image-effects/src/looks.json` read like the
  rival's own names. Advised: a check against the rival list (rule 4vy:
  technique, never copy). This unit changed nothing there.
