# Award-level techniques, with open tools and a test of done

Use to plan or build a site that must reach the owner's minimum
standard (`LEDGER.md` 4el). It turns the 26 sites studied in
[part A](award-teardown-a.md), [part B](award-teardown-b.md) and
[part C](award-teardown-c.md) into techniques. Never a copy of a site,
its code or its assets; every tool is open (`LEDGER.md` 4dx: no GSAP).
Versions and licences are in the [open motion stack](open-motion-stack.md).

Verified: 2026-12-11

## 1. The idea comes first

- Write the idea in one sentence a visitor could repeat. The two-day
  "voice turns the blades" site reached award level on an idea alone.
  [S233] Done when the sentence exists and the page still says it with
  the 3D turned off.
- One object, one line of type, one action is a full hero. [S236]
  Done when the first screen holds no more than those three.
- The site is one world: type, colour, 3D, sound and illustration share
  one set of tokens. [S233] Done when a stranger could not tell which
  asset came from which tool.

## 2. Ways to use 3D, lightest first

Pick the lightest option that carries the idea. [judgment]

- **Rendered object turns as you scroll.** Blender image sequence on a
  canvas, or an AV1 loop scrubbed by `currentTime`. Done when it is 60
  frames or fewer, under 1.5 MB, and the still is right with script off.
- **Product in a clean room.** Blender render, loop, poster. Done when
  the poster is the LCP and tells the story alone.
- **Object behind big type.** R3F, one small glb, DOM text moved by
  Motion. Done when the hero is under 1 MB before the lazy scene.
- **Exploded view.** R3F, named nodes in the glb, Motion values. Done
  when each part has a label in HTML text.
- **A world you move through.** R3F, a Theatre.js camera path, Lenis
  for scroll. Done when the keyboard and find-in-page still work.
- **Portal or mask reveal.** CSS `clip-path` or a shader plane. Done
  when reduced motion shows the end state.
- **Try it on a surface.** Canvas 2D or an R3F plane with a texture.
  Done when the tool works with one finger.
- **Particle or shader field.** three.js points and one fragment
  shader. Done when frame time is under 16 ms on the test phone, or the
  fallback shows.

## 3. Offline render, light delivery

- Blender renders the realism; the browser only plays it. [S236]
- Routes: AV1 and H.264 loops with poster; scrubbed image sequence;
  dotLottie for flat artwork. [judgment]
- A loop is 1.5 MB or less and muted with `playsinline`
  ([fallbacks](scene-fallbacks-and-rtl.md)). Done when the loop starts
  on a throttled phone profile without a blank frame.

## 4. Motion

- **Scroll-linked**: CSS `animation-timeline: view()` or `scroll()`
  first; Motion for values the CSS cannot reach. [S215] Done when the
  page reads correctly with the property ignored.
- **Page change**: View Transitions for same-document changes; a plain
  link must still work. [S216] Done when a no-support browser lands on
  the right page with no flash.
- **One easing set**: two curves and three durations in the tokens;
  every move uses them. [judgment] Done when a search of the code
  finds no other curve.
- **Text reveal**: our own splitter that never cuts an Arabic word
  into separate letters; the whole word is one unit. [judgment]
  Done when an Arabic line animates without a broken join.
- **Micro-motion** points at the next action only. Done when each
  small move has a purpose written beside it.
- **Smooth scroll** (Lenis) only where the scroll drives a camera.
  [S212] Done when it turns itself off under reduced motion.
- **Cursor effects** only for `pointer: fine`. Done when a touch phone
  shows none.

## 4a. Open tools for the effects the sites use

- Timeline and stagger: Motion sequences or anime.js 4.
- Scroll scrub and pin: CSS scroll timelines, `position: sticky`.
- Smooth scroll: Lenis. Text split: our splitter.
- Path draw and morph: anime.js 4, or CSS `stroke-dashoffset`.
- 3D: three.js, R3F and drei; sequencing with Theatre.js core.
- Flat animation: dotLottie, Rive. [S212]
- Full map: [GSAP to open tools](gsap-to-open-map.md).

## 5. Loading and performance

- **Poster first, scene later.** The LCP element is a real image.
  Done when the scene starts after the first paint. [judgment]
- **A budget in the build file**: hero 1 MB, page 3 MB, the lazy scene
  its own number. Zajno's own home loaded 65 MB, 57 MB of it video:
  that is the failure. [S233] Done when the numbers are measured.
- **Static shell, one island.** The page is HTML; the scene is one
  lazy island. [S233] Done when the shell works with script off.
- **Compress**: Draco or meshopt on geometry, KTX2 on textures,
  AVIF or WebP on images ([3D assets](3d-asset-rules.md)).
- **Spend frames only on view**: pause the loop off screen with an
  `IntersectionObserver`; `frameloop="demand"` for still scenes.
- **Cap pixel ratio** at 1.5 on a mid phone, 2 on a flagship.
- **No preloader as decoration.** If a preloader shows, it is under
  one second or it is a poster. [judgment]
- Done when the throttled phone profile hits the targets in the
  [performance budget](performance-budget.md).

## 6. Type and layout

- Two faces: one with character for display, one quiet for text. The
  sites studied mostly used a display face, a mono or a grotesk. [S236]
- Type is a layout material: oversized words behind or beside the
  object, set in HTML so it stays text. [S236]
- Rhythm: one grid, a clear break per beat; empty space on purpose.
- Done when the type renders with no flash of unstyled text and the
  text scales with the user's zoom to 200%.

## 7. Interaction details

- Every control has hover, focus and pressed states; focus is visible.
- Buttons feel quick: the response starts within 100 ms of the press.
  [judgment]
- Forms are plain and labelled; no motion on an input.
- Done when a keyboard-only pass reaches every control in order.

## 8. Sound

- Sound is an answer to a gesture, never an opening. [S233] Muted by
  default; a tap starts it; a visible switch stops it. [judgment]
- The microphone, if the idea needs it, is asked for on a tap, with a
  no-permission way to try the same thing. [judgment]
- Sound adds to the idea or it is cut. Done when the page works whole
  with the sound off and a switch is in the first tab stops.

## 9. The phone version

- A separate composition, not a shrunk one: fewer objects, one camera
  angle, bigger touch targets, no hover. [judgment]
- Four of the 14 pages loaded scrolled sideways at 390 px; the
  standard counts that as a fail. [S236]
- Done when a 390 by 844 load has no sideways scroll, the first
  screen holds the idea, and the throttled run is inside the budget.

## 10. What an Arabic version needs

- The whole composition mirrors: layout, camera path, panel order,
  the direction a horizontal story moves. [judgment]
- Arabic is text in the DOM. In a scene, Arabic words are drawn on a
  2D canvas or as DOM over the scene, never as 3D extruded letters
  that break the joins ([scene rules](scene-fallbacks-and-rtl.md)).
- Shaping and fonts: a loaded Arabic face with the right weights; one
  display face and one text face, as in English. Done when the OCR
  read-back and the shaping check pass on the page.
- Words are written, not translated; attested usage only; numerals
  follow the client's style. Strings run longer, so test the motion
  with the real ones.
- Done when `dir="rtl"`, `lang="ar"` and `hreflang` are set, the
  layout has no physical margins, and nothing breaks mirrored. None of
  the 14 pages loaded had an Arabic page; this is where we pass them.
  [S236]

## 11. Access and fallbacks

- The fallback ladder (scene, reduced scene, loop, poster) is built
  with the scene ([ladder](scene-fallbacks-and-rtl.md)).
- Reduced motion shows the end state; no autoplay camera move;
  anything moving over five seconds has a pause control. [S225]
- A canvas has a text equivalent: the same claim in HTML, and the
  canvas is `aria-hidden` when it only decorates. [judgment]
- Done when each state has a screenshot in the `qa-report`.
