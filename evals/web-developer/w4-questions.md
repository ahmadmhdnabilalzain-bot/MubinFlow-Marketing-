# Questions (rich sites, W4): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Questions marked [Expert] ask for the reason or the arithmetic, as an
interviewer would; no hands-on task is set (LEDGER 4gs).

### Q1
In what order does a rich page load, and when does scene code start?
Expected: HTML with the headline and price, the poster, the one font file
  the headline needs, a tiny tier module, then scene code on idle after
  `load`. A configurator route may start the scene at `load`.
File: library/rich/loading-order.md

### Q2 [Expert]
A full-screen poster loads fast, yet the field LCP element is the `h1`.
Why, and what do you do?
Expected: LCP ignores elements that cover the full viewport and images of
  low entropy. Read the reported element, make the headline paint early
  (font preload, tuned fallback), and do not promise a poster time.
File: library/rich/loading-order.md

### Q3
Name the four LCP subparts and their ideal shares.
Expected: Time to first byte about 40 percent, resource load delay under
  10, resource load duration about 40, element render delay under 10.
  Fix the largest first.
File: library/rich/loading-order.md

### Q4
Where does `fetchpriority="high"` go, and what did lazy-loading the hero
cost in the test?
Expected: On the LCP `img` in the HTML, never `loading="lazy"`. Lazy cost
  about 310 ms on a throttled link (1180 to 1196 ms against 872 ms).
File: library/rich/loading-order.md

### Q5
When is a preload right for an image, and how many resources get `high`?
Expected: When the HTML does not name it (set from CSS or script). One or
  two `high` resources a page; a hint on everything ranks nothing.
File: library/rich/loading-order.md

### Q6
Why must the shell never import three.js, drei or a model loader?
Expected: Scene bytes would compete with the poster. Built: shell 65 KB
  gzip, scene chunk 249 KB gzip loaded after hydration; barrel imports pull
  the library into the shell.
File: library/rich/loading-order.md

### Q7
Build for no WebGL: what must happen before any scene code is requested?
Expected: Create the canvas context once, test it, and if null go to the
  loop rung; do not request three.js. The same context is handed to the
  renderer; no throwaway probe.
File: library/rich/loading-order.md

### Q8 [Expert]
three.js 0.187 loaded unbundled shows a late request. What is it, why, and
which preload is wrong?
Expected: `three.module.js` imports `three.core.js`, found only after the
  first file is fetched and parsed (679 ms against 4149 ms throttled).
  Bundle, or inject `modulepreload` for all modules at idle. A static
  preload in the head fought the poster.
File: library/rich/loading-order.md

### Q9
Poster formats and the cap for phone width?
Expected: AVIF with a WebP fallback, JPEG last; cap 90 KB. Measured on one
  poster: JPEG 59.4 KB, WebP 18.3, AVIF 13.7. Set width and height.
File: library/rich/loading-order.md

### Q10
Rules for the video rung?
Expected: Created after `load`, muted, loop, `playsinline`, WebM then MP4,
  1.5 MB cap, `preload="none"` below the fold. Muted autoplay is allowed.
File: library/rich/loading-order.md

### Q11
Where is `content-visibility: auto` wrong?
Expected: On the section with the LCP element, the first view, or an anchor
  target; give the others `contain-intrinsic-size`.
File: library/rich/loading-order.md

### Q12
How does the page pick its rung, and what does a missing `deviceMemory`
mean?
Expected: Reduced motion or data saver gives the poster; weak memory or
  cores gives reduced; else scene. Absent values (non-Chromium) mean unknown
  and default to mid; the frame probe corrects it.
File: library/rich/loading-order.md

### Q13 [Expert]
Three probe designs were tried for no-WebGL devices. Which requested
three.js wrongly and why?
Expected: Trying the context inside the scene module, and injecting module
  preloads before the probe. Right order: probe the real context, preload,
  then import.
File: library/rich/loading-order.md

### Q14 [Expert]
Subsetting Arabic: which option must stay, and what was measured?
Expected: Layout features (`--layout-features='*'`). Same line measured
  516 px in full and subset fonts, 633 px unjoined when features were
  dropped. Subset 28.5 KB against 760 KB full.
File: library/rich/fonts-arabic-english.md

### Q15
Which font file is preloaded on the Arabic page, and what attribute is
needed?
Expected: The Arabic file only (preload ignores `unicode-range`), with
  `crossorigin` or it is fetched twice.
File: library/rich/fonts-arabic-english.md

### Q16
`swap`, `optional` and tuned `swap`: what shift scores were measured?
Expected: 0.0231 with plain `swap` (button moved 30 px), 0 with `optional`,
  0.0016 with `size-adjust` tuned. Headline: tuned swap; body: optional.
File: library/rich/fonts-arabic-english.md

### Q17 [Expert]
Why not take `size-adjust` from the font header?
Expected: Average width fields mislead: header ratio was 99 percent, the
  measured sentence ratio 123.2 percent. Measure a real sentence at the real
  size in both faces; tools are a first value only.
File: library/rich/fonts-arabic-english.md

### Q18
Arabic text on a canvas texture: what first?
Expected: Await `document.fonts.load` for the face and string, then draw
  with `direction` rtl, then flag the texture. Measured 507.9 px before and
  516.1 px after, equal to the DOM.
File: library/rich/fonts-arabic-english.md

### Q19 [Expert]
A phone reports ratio 3. What does capping do, in numbers?
Expected: Cost followed pixels (20 to 26 ms per megapixel in software
  rendering). Ratio 3 draws nine times the pixels of 1 (2.96 million
  against 0.33 million). Cap 1.5 mid, 2 flagship.
File: library/rich/threads-and-budgets.md

### Q20
A scene that rests: how is it made free?
Expected: `frameloop="demand"` with `invalidate()` for mutations; stop the
  loop off screen. Measured 120 frames in 2 s against 0; 37 against 0.
File: library/rich/threads-and-budgets.md

### Q21 [Expert]
A tap starts 400 ms of work. Fix and result? Why is `await` alone not
enough?
Expected: Chunk it and `await scheduler.yield()` (fallback `setTimeout`):
  INP 400 ms to 16 ms. Only a task boundary yields; an awaited resolved
  promise does not.
File: library/rich/threads-and-budgets.md

### Q22 [Expert]
When do you move the renderer to a worker, and what must you relay?
Expected: When the scene is the main experience and the main thread has
  work you cannot remove. Measured 208 against 52 frames over ten 300 ms
  blocks. Relay pointer and resize by message, keep the poster fallback,
  read the worker's own trace thread.
File: library/rich/threads-and-budgets.md

### Q23
State the mid-tier budget row.
Expected: 100 draw calls, 150,000 triangles, 96 MB textures, largest 2048,
  1 shadow light, 0 post passes, pixel ratio 1.5.
File: library/rich/threads-and-budgets.md

### Q24 [Expert]
Five 2048 square textures: resident size raw and as ASTC 4 by 4, mid tier?
Expected: Width times height times bytes times 4/3 for mips: 21.3 MiB each,
  106.7 MiB raw (over 96), 26.7 MiB as ASTC (passes). Judge by resident,
  not file size.
File: library/rich/threads-and-budgets.md

### Q25 [Expert]
What do you do on `webglcontextlost`, and what makes it more likely?
Expected: `preventDefault`, stop the loop, remove the live class so the poster
  shows. Memory pressure and undisposed geometries, materials, textures or
  renderers on route change make it likely.
File: library/rich/threads-and-budgets.md

### Q26 [Expert]
What does the field beacon hold and when is it sent?
Expected: Rung, LCP, INP and CLS with attribution, long frames with script
  names, fps and slow frames. One beacon on page hide with a sent guard
  (two were sent without), never on `unload`, no identifiers.
File: library/rich/field-measurement.md

### Q27
Why report p75 per rung?
Expected: The pass line is the 75th percentile; scene and poster rungs are
  different pages and one figure hides a bad scene behind good posters.
File: library/rich/field-measurement.md

### Q28 [Expert]
Lighthouse gives a scene page TBT 7,050 ms. What do you quote?
Expected: Not the TBT or score: software WebGL under CPU slowdown. Quote
  LCP and layout shift, test poster and scene rungs separately, and the
  field decides.
File: library/rich/field-measurement.md

### Q29 [Expert]
What does Google's own guidance say about WebGL, and what follows?
Expected: Googlebot does not support WebGL; skip the effect or prerender.
  Everything needed to decide is HTML on its own URL; dynamic rendering is
  only a workaround.
File: library/rich/search-visibility.md

### Q30
Which states of a 3D menu get URLs, and which do not?
Expected: Nameable states (a dish) get real prerendered URLs with titles,
  `h1`, canonical and JSON-LD; camera angle or selected wheel does not.
  No hash routes; links are anchors with `href`.
File: library/rich/search-visibility.md

### Q31
Server rendering a framework scene: the rule?
Expected: The shell and poster are server HTML (239 bytes built); the scene
  is client-only behind a lazy import and visibility gate; no content only
  inside the scene.
File: library/rich/search-visibility.md

### Q32
Structured data for a menu and for a workshop?
Expected: `Restaurant` with `hasMenu`, `Menu`, `MenuSection`, `MenuItem`
  and `offers` in AED; `AutoRepair` or a LocalBusiness subtype. It must
  match the visible page and parse.
File: library/rich/search-visibility.md

### Q33 [Expert]
A pause button changes its label and also has `aria-pressed`. Wrong how?
Expected: Toggle state is then announced twice and wrongly. Use one
  mechanism: a fixed label with `aria-pressed`, or a changing label
  without it. Motion over five seconds needs a pause.
File: library/rich/accessibility-3d-motion.md

### Q34
Name a canvas by its role.
Expected: Decorative: `aria-hidden="true"`. Informative: `role="img"` with
  a label rewritten on each state change; long detail in visible text.
File: library/rich/accessibility-3d-motion.md

### Q35
An orbit works only by dragging. What fails and what fixes it?
Expected: 2.5.7 Dragging Movements and keyboard operation. Add rotate
  buttons or sliders. Targets 44 px in the pack (24 px is the minimum).
File: library/rich/accessibility-3d-motion.md

### Q36 [Expert]
What does reduced motion change in a configurator, as measured?
Expected: Rotation jumped to 30 degrees in the first frame (0.524 rad)
  instead of easing; transitions off; hero to poster rung. Listen for the
  setting's `change` event.
File: library/rich/accessibility-3d-motion.md

### Q37
Default for a scroll reveal, and its reduced-motion behaviour?
Expected: CSS `animation-timeline: view()` in `@supports` and inside
  `prefers-reduced-motion: no-preference`; visible by default. Built: no
  script, no long task, text static under reduced motion.
File: library/rich/playbook-scroll-story.md

### Q38
What does the gate do with a feature that fails twice?
Expected: The scene moves to a later release; the form, poster and HTML
  launch.
File: library/rich/playbook-3d-configurator.md

### Q39
In a 3D menu, where do prices and allergens live?
Expected: In HTML on each dish page and in JSON-LD, signed by the client;
  never only on the canvas.
File: library/rich/playbook-3d-menu.md

### Q40
What does `rich-site-check.mjs` fail a page for?
Expected: Lazy first image, unnamed canvas, no `h1`, thin HTML beside a
  scene, bad JSON-LD, no reduced-motion handling, font preload without
  `crossorigin`, scene library imported by a page script, missing lang or
  title.
File: scripts/rich-site-check.mjs
