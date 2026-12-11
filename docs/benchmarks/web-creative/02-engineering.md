# Creative web engineering: assets, budgets, fallbacks, access, SEO, RTL

Read 2026-12-11. [judgment] = my call, to be measured in the build.
"re-read" = a search summary only.

## 3D asset pipeline

- Format: glTF 2.0 binary (.glb) is the delivery format. Geometry
  compression: Draco or Meshopt; they shrink different data and are
  not substitutes (re-read: Khronos and a sample repo).
- Textures: KTX2 with Basis Universal. ETC1S for colour and emissive
  (small), UASTC for normal and packed data maps (larger, better
  quality). Khronos artist guide: github.com/KhronosGroup/
  3D-Formats-Guidelines/blob/main/KTXArtistGuide.md (re-read).
- One sample on a public model: 5.03 MB source, 3.29 MB with Draco,
  3.40 MB with Meshopt, 2.65 MB with ETC1S textures, 13.44 MB with
  UASTC textures. One model, one tool version: illustrative only.
- Why KTX2: it stays compressed in graphics memory; a 2048 x 2048
  PNG decodes to about 16 MB of raw RGBA (2048 x 2048 x 4 bytes, 22 MB
  with mipmaps), a block-compressed copy is a fraction [judgment,
  arithmetic]. Memory, not download size, is what kills phones.
- Tool: `@gltf-transform/cli` (MIT) does prune, dedupe, resize,
  Draco or Meshopt, and KTX2 (it calls the `toktx` tool from the KTX
  Software; check its licence in the build: Apache-2.0 per project
  [unverified]). Run it in the build, never by hand on the client's file.
- Budgets for a hero scene, mobile [judgment]: model 1.5 MB or less
  after compression; textures 4 MB or less on the wire; no texture
  over 2048 on one side (1024 for background items); 100k triangles
  or fewer on screen; 30 draw calls or fewer; one HDR environment
  of 256 KB to 1 MB (use a small KTX2 or a procedural light).
- The landing-page JS budget in `performance-budget.md` (100 KB
  compressed) does not hold for a 3D page. Write a second budget in
  the build file: scene code lazy-loaded after first paint, three
  tree-shaken, and the poster shown at once. Measure; do not guess.
- Licence of every model, texture, HDRI and font is recorded in the
  hand-off (below). CC0 sets (such as @pmndrs/assets) need an owner
  allow; client-made or team-made assets carry no such question.

## Frame and memory budgets on mid-range phones

No device was tested in this unit. Starting numbers [judgment]:

- Target 60 fps on a flagship, 30 fps floor on a mid-range Android
  (about 4 GB RAM). Render on demand where the scene is still
  (`frameloop="demand"` in R3F); never draw a hidden canvas.
- Cap device pixel ratio at 1.5 on mid tier (2 on flagship); this is
  the biggest single saving.
- GPU memory: keep under about 150 MB on mid-range [judgment].
  Dispose geometries, materials and textures on route change; a
  scene that grows on every visit gets killed by the browser.
- Measure: Chrome DevTools performance and memory on a real mid
  Android over USB (needs the client's or the owner's phone; the agent
  has none), `stats-gl` in development, Lighthouse for Web Vitals.
  A person runs the real-device pass; the agent reports the number.
- Tiers: `detect-gpu` (MIT) gives a coarse tier from the GPU name;
  use it with a frame-time probe in the first second, then step down:
  full scene, then no post-processing, then fewer particles, then a
  still or video loop.
- Web Vitals still count: LCP 2.5 s, INP 200 ms, CLS 0.1
  (`performance-budget.md`). A canvas must have fixed dimensions so
  it adds no layout shift; the poster image is the LCP element.

## Fallbacks without WebGL

Order of fallback [judgment]:

1. Feature test: create a context in try-catch; on failure or a
   `webglcontextlost` event, swap in the fallback.
2. Fallback A: a poster image plus a short muted video loop (mp4 and
   webm, under 1.5 MB) rendered from the same scene by the team.
3. Fallback B: the poster alone (also for `Save-Data`, slow
   connections and `prefers-reduced-data`).
4. Every claim, price, phone number and call to action lives in
   HTML text, never only in the scene.
5. Test with WebGL disabled in the browser and with a throttled
   mobile profile; both screenshots go in the `qa-report`.

## `prefers-reduced-motion`

The rule is in `reduced-motion-and-lottie-weight.md`; for 3D add:

- Under `reduce`: no autoplay camera moves, no scroll-hijack, no
  parallax; show the still pose or a slow 2 to 4 degree sway at
  most; Lenis off (it turns smoothing off by itself from 1.3.26,
  re-read; verify in the build).
- Under `reduce`, scroll-driven scenes become a static sequence of
  stills, each with its text.
- A play or pause control for anything that moves over 5 seconds
  (WCAG 2.2.2, in the pack). Never more than three flashes a second.
- Test with the OS setting on; screenshot every state.

## Accessibility of canvas content

- A canvas is one unlabeled image to a screen reader. Give it
  `role="img"` and a real `aria-label` for a decorative or
  illustrative scene; mark pure decoration `aria-hidden="true"`.
  [judgment, W3C ARIA practice]
- If the scene carries meaning or controls (a product viewer), keep a
  real HTML control set beside it: buttons for rotate, colour and
  zoom, reachable by keyboard, with visible focus. Do not make the
  canvas the only way to operate anything.
- Keep the real text (headlines, body, forms) in HTML above or beside
  the canvas, with contrast checked against the live background.
  In-canvas text is for display words only and repeated in HTML.
- Do not trap the keyboard; do not hijack the scroll wheel; keep
  native scroll position (Lenis does) so find, anchors and the
  keyboard keep working.
- Do not claim the site meets WCAG; list what was checked.

## SEO with heavy client-side scenes

- Search engines read the HTML. Put the content in server-rendered
  or pre-rendered HTML (Next.js, Astro or static output); the scene
  is an enhancement mounted after hydration. `headless-and-spa.md`
  and `prerender-and-passkeys.md` already cover rendering choices.
- One h1, real headings, links as `<a href>`, an alt or label on the
  scene, schema and canonical per `structured-data-redirects.md`.
- Every route must be a real URL that loads without the scene.
  Transitions that keep the canvas alive must still update the URL,
  title and focus.
- Do not lazy-load the LCP poster. Lazy-load the scene code.
- Check: fetch the page with scripts off and read it; run URL
  Inspection in Search Console (needs the client's property, a client
  step). The statement that Google renders client-side pages was not
  re-read here: confirm in the build from Google's own guide.

## Arabic and right-to-left text in 3D and canvas

- Canvas 2D: `ctx.direction = 'rtl'` with a loaded font shaped and
  ordered Arabic correctly (proved: `tool-canvas-svg-webgl.md`).
- WebGL: draw the Arabic on a 2D canvas, upload as a texture. Never
  one glyph, box or texture per letter: joining breaks (same file).
- Three text libraries: `troika-three-text` (MIT) has only basic
  RTL layout and no full shaping; Arabic joining depends on its
  font parser and may be incomplete (re-read, GitHub issue).
  `three-text` (extruded geometry) uses HarfBuzz via harfbuzzjs and
  states RTL support (re-read; licence not read: check). MSDF
  atlases of presentation forms are a third route, tested per font.
- Rule for the build [judgment]: Arabic display words in a scene are
  built as a picture or as geometry made with proper shaping
  (`skills/blender/three-d-arabic-text.md`), never typed into an
  unshaped text object. Body Arabic stays HTML. Every Arabic word in
  a scene is read by a person (`LEDGER.md` 4cx: no native speaker
  on the team, so the attested-usage check applies).
- Layout mirrors: an RTL page mirrors scene composition, scroll
  direction cues and carousels; numbers and Latin names keep their
  direction. `bilingual-rtl-pages.md` has the page rules.
