# Depth questions (D4): web-developer

Keys follow each question. Sources are in `skills/web-developer/sources.md`
(S12300 to S12312). Selection questions give a brief: which approach, why,
and why not the near alternatives (LEDGER 4gx).

## Performance budget and vitals

### Q1 [Expert]
Field LCP is 3.4 s. A trace splits it: first byte 0.5 s, load delay 1.2 s,
load duration 1.1 s, render delay 0.6 s. Which part do you fix first, and
what is the likely cause?

Expected: Load delay (35%, against a healthy under 10%). The image is
  probably not in the HTML (set by CSS or script), lazy-loaded, or low
  priority. Put it in the markup, remove lazy loading, add
  `fetchpriority="high"` to one image, preload if it must stay in CSS.
  A smaller file would not start the request sooner.
File: frameworks/performance-budget.md

### Q2
Name the four parts of LCP and the share each should take on a
well-optimised page. Why not turn the shares into milliseconds?

Expected: First byte about 40%, load delay under 10%, load duration about
  40%, render delay under 10%. They only mean something relative to each
  other; vendor warns against converting them to absolute numbers.
File: frameworks/performance-budget.md

### Q3 [Expert]
A client's page scores 96 in the lab and fails LCP in field data. List
three causes and the first check for each.

Expected: Fast lab network versus real phones (rerun throttled); distant
  origin (first byte from a UAE location); a template or in-app view the
  lab never loads (field by URL group). Write which data each number is.
File: playbooks/core-web-vitals.md

### Q4 [Selection]
A configurator page for a Dubai bike workshop must show a live 3D scene.
Which budget do you write: landing, store or rich, and where does the
heavy scene sit against the vitals?

Expected: Rich budget: first frame inside the landing budget, scene loads
  after first paint behind a poster that is the LCP element. Not the store
  column (it hides the scene cost); not a no-budget page (a paid page).
File: frameworks/performance-budget.md

### Q5 [Expert]
How many images may carry `fetchpriority="high"`, and what do you do with
carousel slides that start off-screen?

Expected: One or two at most, or the hint stops helping. Off-screen slides
  get `fetchpriority="low"` (never lazy on the LCP image). Check priority
  in DevTools afterwards.
File: frameworks/performance-budget.md

### Q6
INP is 380 ms on a filter button. Name the three parts of an interaction
and say which you inspect first.

Expected: Input delay, processing duration, presentation delay. Record the
  real click in the performance panel and read the three for the worst
  interaction; the biggest part decides the fix.
File: playbooks/core-web-vitals.md

### Q7 [Expert] [Selection]
A handler updates a cart total, then sends analytics, then recalculates
shipping. INP is poor. What do you change, and what do you leave together?

Expected: Do only the visual update first, yield, then run analytics and
  the rest after the next frame. Keep the cart total and its label in one
  task; yielding between them shows a wrong total. Not "yield everywhere".
File: playbooks/core-web-vitals.md

### Q8
A banner slides in after load and CLS is 0.22. Two fixes?

Expected: Reserve its space with `min-height`; animate with `transform`
  instead of moving layout. Also set image ratios and keep bfcache
  eligibility.
File: playbooks/core-web-vitals.md

### Q9 [Selection]
LCP is good, a store's filter feels slow, and the page has no banner
shifts. Where do you work: LCP, INP or CLS, and why not the others?

Expected: INP: taps are the experience. LCP is already good; CLS has no
  evidence of a problem. Check the three parts of the slow interaction.
File: playbooks/core-web-vitals.md

## Motion

### Q10 [Expert]
Why is `transform` cheaper to animate than `top`, in terms of the
rendering pipeline?

Expected: `top` is a layout property: layout, paint and composite re-run.
  Paint-only properties skip layout. `transform` and `opacity` are
  compositor-only and skip both.
File: frameworks/motion-design.md

### Q11 [Selection]
A marketing page wants a scroll progress bar and fade-in on scroll. Which
tool, and why not Motion or a video?

Expected: CSS scroll-driven animation (`animation-timeline: scroll()` or
  `view()`), guarded by `@supports`, finished state for old browsers. Motion
  adds weight the job does not need; video cannot follow scroll.
File: frameworks/motion-design.md

### Q12 [Selection]
A configurator needs spring feel and shared-element moves between steps.
CSS scroll-driven, Motion or Lottie?

Expected: Motion (MIT): springs, layout animation, one API. Scroll-driven
  CSS has no springs; Lottie plays a fixed file and cannot react to input.
  Never GSAP (4dx).
File: frameworks/motion-design.md

### Q13 [Expert]
What does `prefers-reduced-motion: reduce` mean, and what do you do with a
parallax hero under it?

Expected: The visitor turned on a device setting to remove or replace
  motion; scaling and panning large objects can trigger vestibular
  disorders. Replace parallax with a still or a short fade; keep meaningful
  state such as a progress bar in a still form.
File: frameworks/motion-design.md

### Q14
What goes wrong if scroll-driven CSS has no `@supports` guard?

Expected: Browsers without it show the start state forever, so content may
  look missing. Guard and give the finished state.
File: frameworks/motion-design.md

## 3D assets

### Q15 [Expert]
Which glTF Transform command do you run first, and what does it tell you?

Expected: `inspect`: whether the scene is geometry-heavy, texture-heavy or
  has too many draw calls, so you fix the real cost. Then `validate`.
File: frameworks/3d-asset-rules.md

### Q16 [Expert] [Selection]
A bike model is animated and has many small parts. Draco or meshopt, and
what must you test?

Expected: Meshopt: it compresses animation data and decodes fast; Draco is
  for static high-polygon geometry. Test both on the real file and keep the
  smaller one that decodes quickly.
File: frameworks/3d-asset-rules.md

### Q17 [Selection]
A 3D model's textures are WebP and the page crashes on mid phones. Why,
and what replaces them?

Expected: WebP shrinks the download but the GPU holds it decompressed.
  KTX2 stays compressed in GPU memory: ETC1S for colour, UASTC for data
  maps.
File: frameworks/3d-asset-rules.md

### Q18
A car configurator offers 12 paint colours and two wheel shapes. How many
model files?

Expected: One body, material swaps for paint, and the two wheel shapes as
  separate small parts. Never a whole model per colour.
File: frameworks/3d-asset-rules.md

## Layout and accessibility

### Q19 [Expert]
A hero uses `100vh` and the call-to-action is hidden under the browser
toolbar on a phone. Which unit and why? When is `dvh` wrong?

Expected: `svh`; `vh` equals `lvh` today and ignores the toolbar. `dvh`
  follows the toolbar and changes while scrolling, so layout that must stay
  still should not use it.
File: frameworks/responsive-layout.md

### Q20 [Selection]
A price card appears in a sidebar and a main column. Media query or
container query, and what does the wrapper need?

Expected: Container query: wrapper has `container-type: inline-size`
  (and a name once there are several), rule uses `@container`. A media
  query sees the viewport, not the slot. Check the client's browsers.
File: frameworks/responsive-layout.md

### Q21 [Expert]
Why can a container query not restyle the container itself?

Expected: The rule applies to descendants; the container needs a child to
  style. Changing the container's own width inside the query loops.
File: frameworks/responsive-layout.md

### Q22 [Selection]
A booking page takes payments and has a custom date picker. Is the axe
sweep enough for sign-off?

Expected: No: add a keyboard walk and a screen-reader pass by a person or
  service (say plainly if none ran). Automated tools find only part of the
  problems. An overlay widget is not an option.
File: frameworks/accessibility-aa.md

### Q23 [Expert]
The consent banner is sticky and covers a focused field. Which criterion,
and what are two fixes?

Expected: 2.4.11 focus not obscured (WCAG 2.2 AA). Make the banner
  non-sticky or add scroll padding so focus lands clear of it.
File: frameworks/accessibility-aa.md

### Q24 [Selection]
A client wants a stylised look that only 70% of their analytics browsers
support in a container query. Fluid `clamp()`, container query or media
query?

Expected: Fluid `clamp()` where smooth change is enough; media query for the
  shell; container only with a fallback layout that still works. Check the
  client's analytics first.
File: frameworks/responsive-layout.md

## Colour and CSS foundations

### Q25 [Expert]
Write one CSS value that makes a lighter hover colour from `--brand` and
keeps its hue. Where would it fail?

Expected: `oklch(from var(--brand) calc(l + 0.1) c h)`. Fails in old
  browsers, email clients and builder exports that do not read relative
  colour; use fixed values there.
File: frameworks/colour-tokens-oklch.md

### Q26 [Selection]
A brand has three colours and the client will hand the file to another
agency. Hand-written ramps or derived relative colours?

Expected: Hand-written oklch ramps: easy to review and hand over. Derived
  tokens suit a design system with many states and a developer to own it.
File: frameworks/colour-tokens-oklch.md

### Q27 [Expert]
Why mix tints in `oklab` and not `srgb`?

Expected: Mixing in srgb greys the middle of two bright colours; oklab
  keeps it lively and lightness even. `color-mix(in oklab, ...)`.
File: frameworks/colour-tokens-oklch.md

### Q28 [Expert]
A WordPress plugin's CSS overrides your button style despite lower
specificity on your side. What is the clean fix, and what trap remains?

Expected: Declare `@layer` order and put the plugin CSS in a low layer so
  your rules win without `!important`. Trap: unlayered rules beat layered
  ones, so a stray unlayered sheet outranks everything.
File: frameworks/html-css-foundations.md

### Q29 [Selection]
A five-section clinic landing page: Tailwind, plain CSS with layers, or a
preprocessor?

Expected: Plain CSS with layers: fewest moving parts. Tailwind suits a
  developer-owned design system; a preprocessor only if the team already
  uses one.
File: frameworks/html-css-foundations.md

### Q30 [Selection]
You want balanced headings in English and Arabic. Which property, and what
do you test?

Expected: `text-wrap: balance` on headings only (`pretty` for body text);
  test Arabic headings because line breaking differs by script; the page
  must read the same if it is ignored.
File: frameworks/html-css-foundations.md
