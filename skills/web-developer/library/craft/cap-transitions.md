# Page transitions with a scene that never restarts

Verified: 2026-12-14

Read this when a site has a 3D background, a sound bed or a morphing
hero and every page change makes it blink, restart or go silent. Code
for each router is in [cap-transitions-routers.md](
cap-transitions-routers.md). The same three-page site was built four
ways in `lab/cap-transitions/` and checked with one script
(`tools/shoot.mjs`), so the numbers below compare like with like.

## What the reference does

Lusion keeps one document for the whole visit. We clicked a project
link, marked the canvas and the document: after the route changed to
`/projects/devin_ai` the mark was still there, the document origin
time was unchanged and the page held three canvases [S39620]. So the
scene is a long-lived object and the router only swaps the content
above it. Technique only: no code, design or asset was taken.

Honest gap: the capture shows persistence, not the page-to-page
choreography. At 2.5 s after our click the frame still showed the home
scene, so we cannot quote Lusion's timings; ours are our own.

## Which one to use

- Content site, no framework, 3D optional: **cross-document VT**. The
  canvas restarts (clock and pose carried over); the morph is native.
- Persistent canvas or audio on an Astro site: **Astro ClientRouter**.
  Same node persists; the same CSS names give the morph.
- Persistent canvas on plain HTML pages: **Taxi.js on a Vite MPA**.
  Same node persists; morph via Motion or `enableViewTransitions`.
- React app on the App Router: **layout plus `template.tsx`**. Same
  node persists; a morph is not built in, add View Transitions by hand.

Rules of thumb:

- If sound must not stop, a cross-document site cannot do it. Pick a
  router.
- If the site is mostly text and images and the scene is decoration,
  cross-document VT is the least code and the most robust; Firefox and
  old Safari just navigate normally.
- Astro gives the most for the least: persistence, announcer, scroll
  restore and View Transitions in one component [S39622].
- Taxi suits agency-style hand-written pages and custom leave and enter
  choreography [S39623]. You own scroll restore.
- In Next, put the persistent parts in the layout and the enter in
  `template.tsx` [S39624]; the exit has to be played from the click.

## The persistent scene contract

One module (`shared/scene.js`) serves all four variants:

- `createScene(canvas, { route, resumeAt })` builds the renderer once.
- `setRoute(route)` sets targets only. The loop damps camera and colours
  towards them (`1 - exp(-2.4 dt)`), so a page change is a glide, never
  a rebuild. Route data (`palette`, `cam`) lives in one table.
- `time()` feeds an on-screen readout. If it resets in a screenshot,
  the canvas restarted: use this as the test.
- A tier switch picks the quality (`shared/tier.js`): `full` animates,
  `lite` is a phone (22 shapes, pixel ratio 1.5), `still` renders one
  frame and one more per route, `none` hides the canvas and shows a CSS
  gradient. `still` is chosen for reduced motion or two or fewer cores.

## Checks every variant must pass

Run `node tools/shoot.mjs <variant> <url>`; it writes shots and
`evidence.json`. We read these fields:

- Canvas mark survives the navigation (`mark: orig`), except in the
  cross-document variant where a new document is expected.
- Focus lands on `main` or its heading after a router navigation.
- A live region reads "Work · Atelier Demo" (title plus site name).
- Scroll: scroll to 380, go forward, press back, expect 380.
- Reduced motion: no slide, no curtain, no morph; the swap is instant
  and the scene draws one frame per route.
- Sound: press the button, navigate, read `audio.currentTime`
  (`tools/audio-check.mjs`). It must keep rising.

## Measured results

See the shot folders under `lab/cap-transitions/shots/<variant>/`.

Order below: VT, Astro, Taxi, Next.

- Same canvas node: no (new page), yes, yes, yes.
- Scene clock continues: yes (carried), yes, yes, yes.
- Back restores scroll 380: yes (browser), yes, yes after fix, yes.
- Focus after nav: none needed; main (our code); heading (Taxi);
  main (our code).
- Announcement: browser; Astro; Taxi; Next.
- Audio after nav: resumes with a gap; continuous; continuous;
  continuous.
- Shared morph seen: yes, yes, no (curtain), no (curtain).

## Phone and reduced motion

- Phone (375 wide): `lite` tier, morph 0.5 s, page-in delay 60 ms, the
  scene offset to the right is dropped so shapes sit behind the text,
  and a dark scrim keeps copy readable.
- Reduced motion: every transition rule is neutralised in CSS
  (`animation: none`) and the routers skip their tweens
  (`if (reduce) return done()`); the camera snaps and `still` redraws.
- No WebGL: the canvas is hidden and `body.no-gl` paints a gradient; the
  transitions still work because they never needed the canvas.

## Pitfalls

- Unique names: two elements with one `view-transition-name` on a page
  cancel the whole transition.
- Do not name large text blocks: they snapshot as images and soften.
- Route data in one table. Our first draft held colours in three files.
- Audio needs a press. Never autoplay; show state with `aria-pressed`.
- Headless GPUs are slow: swiftshader ran the scene at a few frames a
  second, so mid-transition shots show timing only roughly. Use the
  3 s slow mode for cross-document filmstrips.

## Side by side with the reference

We reach the behaviour: persistent scene, no restart, morph, back and
forward, focus, announcements, reduced motion. We do not reach the
look: Lusion's scene has authored models and lighting inside a framed
panel; ours is 40 capsules with a room environment. The recipe teaches
the router and persistence layer, not the art.
