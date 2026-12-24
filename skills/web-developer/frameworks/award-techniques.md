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
  frames or fewer (aim 1.5 MB), and the still is right with script off.
- **Product in a clean room.** Blender render, loop, poster. Done when
  the poster is the LCP and tells the story alone.
- **Object behind big type.** R3F, one small glb, DOM text moved by
  Motion. Done when the hero shows at once, before the lazy scene (aim 1 MB).
- **Exploded view.** R3F, named nodes in the glb, Motion values. Done
  when each part has a label in HTML text.
- **A world you move through.** R3F, a Theatre.js camera path, native
  scroll read. Done when the keyboard and find-in-page still work.
- **Portal or mask reveal.** CSS `clip-path` or a shader plane. Done
  when reduced motion shows the end state.
- **Try it on a surface.** Canvas 2D or an R3F plane with a texture.
  Done when the tool works with one finger.
- **Particles or light over a picture.** Only particles that come out of
  a real picture or model (5bd), never as decoration and never forming
  it (three.js points and one fragment shader). Done when the test phone
  holds 30 frames a second or better (33 ms a frame), or the fallback
  shows.

## 3. Offline render, light delivery

- Blender renders the realism; the browser only plays it. [S236]
- Routes: AV1 and H.264 loops with poster; scrubbed image sequence;
  film-model loops for artwork (5bd). [judgment]
- A loop is compressed (aim 1.5 MB) and muted with `playsinline`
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
- **Scroll-driven camera**: the scene reads native scroll; no library
  takes it over. Done when reduced motion shows stills.
- **Cursor effects** only for `pointer: fine`. Done when a touch phone
  shows none.

## 4a. Open tools for the effects the sites use

- Timeline and stagger: Motion sequences or anime.js 4.
- Scroll scrub and pin: CSS scroll timelines, `position: sticky`.
- Smooth scroll: not used (native). Text split: our splitter.
- Lettering path draw and morph (5bd): anime.js 4, or CSS
  `stroke-dashoffset`.
- 3D: three.js, R3F and drei; sequencing with Theatre.js core.
- Moving artwork: film-model loops (5bd); dotLottie and Rive only for
  lettering and menu icons. [S212]
- Full map: [GSAP to open tools](gsap-to-open-map.md).

## 5. Loading and performance

- **Poster first, scene later.** The LCP element is a real image.
  Done when the scene starts after the first paint. [judgment]
- **A budget in the build file**: first view only, hero 1 MB and first
  load 3 MB; the lazy scene its own number. Zajno's own home loaded
  65 MB, 57 MB of it video: that is the failure. [S233] Done when the numbers
  are measured.
- **Static shell, one island.** The page is HTML; the scene is one
  lazy island. [S233] Done when the shell works with script off.
- **Compress**: Draco or meshopt on geometry, KTX2 on textures,
  AVIF or WebP on images ([3D assets](3d-asset-rules.md)).
- **Spend frames only on view**: pause the loop off screen with an
  `IntersectionObserver`; `frameloop="demand"` for still scenes.
- **Cap pixel ratio** at 1.5 on a mid phone, 2 on a flagship.
- **No preloader.** Shaders and fonts resolve behind the poster; only
  a short opening that can be skipped and holds nothing back is
  allowed ([G36](../checklists/master-guide-2.md)). [judgment]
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

## 12. The beat table for a scroll film

A scroll film is a list of numbered beats, each with a scroll range,
one change on screen and one line of words. Write it before any
build; the table is the contract the designer, the motion maker and
the QA read. [judgment]

1. **Fix the scroll length first.** Scroll length is section height
   minus one viewport. A 600 svh section gives 500 svh of travel; 1 %
   of it is 5 svh.
2. **Cut the length into 6 to 9 beats that sum to 100 %.** No gaps, no
   overlaps; each beat is at least 8 % (40 svh here), or a thumb flick
   skips it. The hero and the end hold are the longest.
3. **One change per beat**: an object, a camera move, a line of type.
   If a beat needs two, split it.
4. **Map each range to frames** for a scrubbed sequence. 60 frames over
   the whole length is 0.6 frame per 1 %, so a 12 % beat gets about 7;
   the table shows each frame range.
5. **Write the still for each beat.** With motion off, the page is the
   stack of these stills, each with its words in HTML.

Phone beat count. A thumb flick moves about one screen, so a beat
shorter than 60 svh of travel is skipped. Method: beats on a phone =
travel in svh divided by 60, rounded down, never fewer than 4. A 500
svh section gives 400 svh of travel: 400 / 60 = 6.7, so 6 beats; the
desktop 8-beat table folds its two weakest neighbours together until
six remain. Write the phone table beside the desktop one. [judgment]

Example for a 6-beat espresso machine film (invented client Qahwa
Atelier), 48 frames, 400 svh of travel (0.48 frame per 1 %):

| # | Scroll | Frames | Change | Words (live text) |
|---|--------|--------|--------|-------------------|
| 1 | 0 to 15 % | 0 to 7 | Machine in dark, still | Name, one line |
| 2 | 15 to 32 % | 7 to 15 | Group head lights | Feature one |
| 3 | 32 to 50 % | 15 to 24 | Portafilter locks in | Feature two |
| 4 | 50 to 68 % | 24 to 33 | Steam wand turns | Feature three |
| 5 | 68 to 85 % | 33 to 41 | Cup fills, crema | Craft line |
| 6 | 85 to 100 % | 41 to 48 | Pull back, hold | Price, WhatsApp |

Check: the ranges sum to 100 %; the smallest beat is 15 %, 60 svh; every
frame range is contiguous. Build with `animation-timeline: scroll()`
and a named `animation-range` where supported, or a scroll listener
that sets `video.currentTime` or an image index. [S245] Done when the
page reads correctly with the timeline property ignored.

## 13. Triage of a faulty generated clip

A generated clip is judged before it is graded or compressed.
Generation work is the generation-specialist's; you judge and ask.

1. **Play it frame by frame at 24 fps.** Log each fault as time,
   frame number, class and size. Method: seconds x fps = frame; faulty
   frames over total frames = share. Example: drift from 0:04 to 0:05.5
   of a 10 s clip at 24 fps is frames 96 to 132, 36 frames or 1.5 s,
   15 %.
2. **Classes**: flicker (brightness or texture jumping between
   frames), drift (shape or product changing), text artefact (letters
   in the frame, malformed or not), seam (loop point jump).
3. **Decide by rule.**
   - Text burned into the frame: reject the take at once, whatever
     else is good. Brand and Arabic words are live text on the page.
   - Flicker or drift inside a hero beat, or over 10 % of the clip:
     reject; ask for a regeneration with the same prompt, a fixed
     seed where the tool allows it, and less motion.
   - A fault under 1 s outside a hero beat: trim or cut around it.
   - A refused second attempt: ask the generation-specialist for a
     render from the 3D model instead.
4. **Send the defect note, not a verdict**: the table of faults, the
   frames, the accepted range, and what the next take must do.
5. **Deliver at page size, not source size.** A large clip is a
   source (films are made at 1080p or 720p, never 4K). A phone loop is
   720 by 1280, 6 s, about 2 Mbps: 1.5 MB.
   Arithmetic: 2 Mbps x 6 s = 12 Mbit = 1.5 MB. Poster from the best
   frame. 4K is never made or shipped.
6. **Model and textures**: a 1.4 million polygon model is a source;
   retopologise or decimate, starting from 100,000 triangles and about
   1.5 MB, with Draco or meshopt and KTX2 textures at 1024 or 2048
   ([3D rules](3d-asset-rules.md)). Done when the lazy scene is measured
   against its written budget.

## 14. A lazy WebGL island in a Shopify theme

A scene is an island: the page is whole without it, and it mounts
only when it is wanted. Steps, in order. [judgment]

1. Work on a theme copy in our own development store, never on the
   client's store; the files and the set-up guide go in the zip (4rz).
2. Add a section file for the hero. It holds live text, the poster
   `<img>` (the LCP element, not lazy) and an empty wrapper with the
   model path in a data attribute from a section setting.
3. Put the scene script in the theme's assets as a module and do not
   load it in the head. A small loader in the section waits for the
   page `load` and an idle moment, then checks the gates: no
   `Save-Data`, `prefers-reduced-motion` off, a phone tier that passes
   the memory test, and not an in-app browser. Only then does
   `import()` fetch the scene code and the model.
4. Ship the model and textures as theme assets, as one compressed model
   (aim 1.5 MB); the guide tells the client where the store serves them
   with long cache headers.
5. On any failed gate, or an error, leave the poster and the stack of
   stills; never show a spinner over the hero.
6. Unmount on leave; dispose geometry and textures.
7. Measure the preview: LCP is the poster, the scene adds no
   blocking time, the theme passes its own check, and the page works
   with scripts off. Done when those four are written with the run.

## Choosing

- **Pick the technique by the idea, not the catalogue**: write the
  one-sentence idea first; take one signature technique and a quiet
  base. Two or three effects fight for the same frame budget.
- **Scene, or video loop**: scene when the visitor acts on the object;
  loop when they only watch. The loop is lighter, works with scripts
  off and keeps the first frame fast on a UAE phone. [judgment]
- **Does not fit**: a clinic, law or advice site where trust and a
  clear first step matter more than spectacle; use
  [studied sites](studied-sites.md) patterns 3 and 7.
- **Trap**: skipping the gates (Save-Data, reduced motion, memory
  tier). A technique without its fallback is not done.
