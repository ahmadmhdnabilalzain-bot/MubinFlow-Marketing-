# Scene fallbacks, reduced motion, and Arabic in motion

Use for any page with WebGL, 3D, scroll scenes or animated text. The
site must work fully at first launch for every visitor: the fallbacks
are built with the scene, not added after a complaint.

Verified: 2026-12-11

## The fallback ladder

1. **Scene** on a capable device.
2. **Reduced scene**: no post-processing, fewer particles, pixel ratio
   capped at 1.5 on mid tier (2 on flagship), `frameloop="demand"`
   when still. [judgment]
3. **Video loop**: a muted `playsinline` loop rendered from the same
   scene by the team, 1.5 MB or less (mp4 and webm), with a poster.
4. **Poster alone**: the still hero. Used for no WebGL, `Save-Data`,
   slow connections and reduced motion. [judgment]

Steps:

1. Test for WebGL in a try-catch when creating the context; on
   failure or a `webglcontextlost` event, move down the ladder.
2. Probe frame time in the first second with `detect-gpu` (MIT) as a
   coarse tier; step down when frames run over 33 ms. [S212]
   [judgment]
3. Keep every claim, price, phone and call to action in HTML text.
4. Test with WebGL disabled, with a throttled mobile profile, and with
   the OS reduced-motion setting on. Screenshot each state into the
   `qa-report`. Done when all three load a complete, usable page.

## Reduced motion

Under `prefers-reduced-motion: reduce`: [S192]

- No autoplay camera moves, no scroll-hijack, no parallax; a still
  pose, or at most a 2 to 4 degree sway. Lenis is off.
- A scroll scene becomes a stack of stills, each with its words.
- Anything moving over five seconds has a visible pause control
  (WCAG 2.2.2). [S225] No more than three flashes a second.
- Smooth page transitions drop to an instant swap.

## Slow phones and weak networks

- Load the poster first and the scene on idle or on tap; show a
  tap-to-start control on `Save-Data`.
- Cap the work: draw only while visible (`IntersectionObserver`),
  never a hidden canvas; dispose on route change.
- No real-device tool exists: report the emulated phone run of
  `packages/web-capture` and say it is emulated. [judgment]

## Canvas access and search

- A meaningful canvas has `role="img"` and an `aria-label`; a purely
  decorative one is `aria-hidden="true"`. If it carries controls (a
  product viewer), real HTML buttons sit beside it with visible focus.
- Keep native scroll position; never trap the keyboard.
- Content lives in server-rendered or pre-rendered HTML; every route is
  a real URL that works without the scene. Do not lazy-load the LCP
  poster; lazy-load the scene code. [judgment]
- List what was checked; never write that the site meets WCAG.

## Arabic and right-to-left in motion

1. **Words in a scene** are a picture or shaped geometry, never an
   unshaped text object. On a canvas 2D surface, set `direction`
   to `rtl` with a loaded font; in WebGL, draw the Arabic on a 2D
   canvas and upload it as a texture. Never one glyph per letter.
   [judgment]
2. **Display Arabic in the scene** is repeated in HTML for readers and
   search. Body Arabic is HTML only.
3. **Mirror the composition** on the Arabic page: scene layout,
   scroll cues, carousels and progress bars run right to left.
   Numbers and Latin names keep their own direction.
4. **Animate text by word**, never by letter (see the
   [text splitter](gsap-to-open-map.md)); no `letter-spacing`.
5. **Slide and wipe on the logical axis**, so an enter from the start
   edge comes from the right on the Arabic page.
6. **Length**: Arabic often runs longer; test the motion with the real
   strings and the font file's licence recorded.
7. **Every Arabic word passes the automated checks** before launch:
   OCR read-back, glyph shaping and the three-reader panel (attested
   usage). Done when the result is logged beside the string.

Guidance for builders, not legal advice; accessibility claims are
limited to what the checks showed.
