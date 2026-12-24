# Page transitions: one world, the camera travels

Verified: 2026-12-14

Read this when a site has a 3D background, a sound bed or a hero scene
and every page change makes it blink, restart or go silent. A page
change should be a camera move between stations of one world, with the
page text rising out and in on top. Code for each router is in
[cap-transitions-routers.md](cap-transitions-routers.md). The same
three-page site was built four ways and checked the same way each
time, so results compare like with like. Start from the starter:
`site_workspace` act `seed` with `templates/cap-transitions-starter`
gives the client-routing version (world, router, words, magnet links, smooth
scroll). Put a real model in `public/models/<name>/` and name it in
`src/config.js`. The build refuses the starter as it stands (`src/world.js`
builds a floor with `CircleGeometry`, 5ad): replace that floor first.

## What the reference does

Lusion keeps one document for the whole visit. We clicked a project
link, marked the canvas and the document: after the route changed to
`/projects/devin_ai` the mark was still there, the document origin
time was unchanged and the page held three canvases [S39620]. So the
scene is a long-lived object and the router only swaps the content
above it. Technique only: no code, design or asset was taken.

Honest gap: the capture proves persistence, not the choreography. Our
frame at 2.5 s after the click still showed the home scene, so we
cannot quote its timings; ours are our own.

## The design that passes the owner's rules

- Real material, not drawn shapes: three CC0 Poly Haven models (a
  camera, a brass lantern, a field radio) lit by a CC0 HDRI, on a sand
  floor that takes real shadows. Licences: `public/models/LICENCE.txt`.
- Typography is the page: a 17vw italic serif headline over the
  canvas, mono captions, an index of projects set as ruled lines.
- No cards, pills, thumbnails or boxed panels. The nav is a hairline
  rule with text links that lean toward the pointer. The sound control
  is a text link too.
- Grain over everything (a grain picture whose transform steps; SVG
  grain is refused at the build),
  fog that dissolves distant stations, a ground colour per page.
- Entrance choreography: words rise out of a clip, one by one; rules
  draw in; small print follows. The exit reverses it, faster.
- Only transform, opacity and clip are animated. Scroll stays native.
  No GSAP.

## Which router

- Content site, no framework, 3D optional: **cross-document VT**. The
  canvas restarts; the clock and camera pose are carried over so the
  flight continues; sound resumes with a gap.
- Persistent canvas or audio on an Astro site: **Astro ClientRouter**.
- Persistent canvas on plain HTML pages: **client routing with
  startViewTransition on a Vite MPA**.
- React app on the App Router: **layout plus `template.tsx`**.

Rules of thumb:

- If sound must not stop, a cross-document site cannot do it. Pick a
  router.
- If the scene is decoration, cross-document VT is the least code and
  the most robust; Firefox and old Safari just navigate normally.
- Astro gives persistence, announcer, scroll restore and View
  Transitions in one component [S39622].
- Own routing suits hand-written pages and custom choreography
  [S39658]. You own scroll restore.
- In Next, put persistent parts in the layout and the enter in
  `template.tsx` [S39624]; the exit has to be played from the click.

## The persistent world contract

`shared/scene.js` and `shared/world.js` serve all four variants:

- `createScene(canvas, { route, resumeAt })` builds the renderer, the
  HDRI, the floor, the sun and the three stations once.
- `setRoute(route)` only sets targets. A damped value `u` runs along
  two Catmull-Rom paths (eye and aim) through the stations, so the
  camera flies a curve, never cuts. Page colour and fog follow.
- Call `setRoute` when the click happens, not after the swap: the
  flight and the text exit then overlap, which makes it one move.
- `time()` feeds a clock readout. If it resets in a screenshot the
  canvas restarted. `canvas.dataset.settled` says when a flight ends;
  wait on it before taking a still.
- A view offset shifts the picture 20% right (desktop) or up (phone) so
  the model never sits under the headline.
- Tiers (`shared/tier.js`): `full` animates with pointer parallax;
  `lite` is the phone (pixel ratio 1.5, no antialias); `still` draws a
  frame per route for reduced motion or two cores; `none` shows a real
  render of the world as a poster: capture each page with the text
  hidden (`site_look` or `web_capture`) and set it behind the page.
- The world is vanilla three.js shared by all four variants. The brief
  asked for R3F: we did not port it, so the Next variant mounts the
  same canvas from a client component rather than a `<Canvas>`.

## Checks every variant must pass

Build and preview with `site_workspace`, then use `site_check` (every width of
the list: 320, 390, 768, 1024, 1440, 1920 px and a phone held sideways) and
`site_look` before and after each navigation:

- Canvas mark survives the navigation (not in cross-document).
- Focus lands on `main` or its heading after a router navigation.
- A live region reads the new title.
- Scroll: scroll to 380, go forward, press back, expect 380.
- Reduced motion: no flight, no word animation; one frame per route.
- Sound: press the sound control, navigate, read `audio.currentTime`;
  it must keep rising.

## Measured results

Order below: VT, Astro, own router, Next (measured on our own builds).

- Same canvas node: no (new page), yes, yes, yes.
- Scene clock continues: yes in all four (home 0.2 s to 9 s after
  three navigations and back and forward).
- Back restores scroll 380: yes (browser), yes, yes, yes. On the phone
  Astro and the router land at 388, 8 px over, cause not found.
- Focus after nav: none needed; `main` (our code); the h1 (router);
  `main` (our code).
- Announcement: browser; Astro, reads the page title; router, reads it;
  Next, its own announcer (not read by our probe).
- Audio after nav: resumes with a gap; continuous; continuous;
  continuous.
- Camera flight seen in a filmstrip: yes, in all four. A shared
  element morph was dropped: the camera move replaces it.

## Phone and reduced motion

- Phone (375 wide): `lite` tier, picture shifted up so the model sits
  above the headline, nav drops to a second row, the year column goes.
- Reduced motion: transitions are neutralised in CSS and in `shared/motion.js`
  (`enter` and `leave` return at once); the scene draws one frame per route and
  snaps its camera.
- No WebGL: the poster render sits behind the page; text and
  transitions work unchanged.

## Pitfalls

- A body background paints above a negative z-index canvas. We lost
  two stations to `body[data-route] { background }`; use the html
  element or a fixed pseudo-element behind the canvas.
- Models load after first paint: start them at scale 0.001 and let a
  damped value grow them in, or they pop.
- Unique `view-transition-name` per page; do not name big text blocks.
- Headless software GL runs a few frames a second, so mid-flight shots
  show timing only roughly; wait for `data-settled` before a still.
- Audio needs a press. Never autoplay; show state with `aria-pressed`.

## Side by side with the reference

Lusion's scene is authored for the brand and fills the frame; ours is
three stock CC0 objects on sand. We match the structure (one world,
camera between scenes, type over canvas, grain) and not the art
direction or the depth of its materials and post effects. Against the
atlas leaders (library/bar/atlas-findings.md) these pages would sit in
tier 2: strong type and real models, no custom object. The recipe
teaches the persistence and travel layer; the art needs a
project-specific model.
