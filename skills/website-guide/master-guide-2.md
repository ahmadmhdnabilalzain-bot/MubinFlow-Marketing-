# The master guide (part 2: layout, motion, loading, performance)

Verified: 2026-12-14

Part 2 of the owner's master guide (LEDGER 4jg). Read [part 1](
master-guide.md) first for how each item is checked, the tools
(`site_workspace`, `site_check`, `web_capture`, `site_look`) and how
you report each G id. Every item binds.

## Layout and adaptive UX

### G22. Asymmetric editorial composition
- Do: break the predictable template and keep order: clean blocks,
  overlapping scale, varying heights, on a visible grid (CSS Grid,
  Subgrid, container queries).
- Check: pictures: two neighbouring sections never share a structure
  (L3); at least one overlap or offset; the alignment lines are findable.

### G23. Visual rhyming
- Do: repeat one or two subtle shapes, light angles or textures across
  accents, so the page reads as one object; balance optically.
- Check: name the motif in the notes and point at it in three frames.

### G24. Accessible foundations
- Do: AVIF or WebP media; `prefers-reduced-motion` honoured everywhere;
  semantic HTML5 landmarks (`header`, `nav`, `main`, `footer`, one
  `h1`), ARIA only where native elements fall short. An AI touchpoint
  streams its answer into an `aria-live="polite"` region, with a stop
  control and a visible waiting state.
- Check: `site_check` structure (landmarks, headings, labels); search
  media for `.jpg` or `.png` as the delivered file; reduced-motion
  pictures of every moving section.

## 3D, depth and motion

### G25. Multi-plane depth and parallax
- Do: at least three layers that shift at different depths as the page
  scrolls or the pointer moves (three, CSS `perspective` and
  `translateZ()`); transform and opacity only; no depth effect under
  reduced motion.
- Check: two scroll frames: each layer's offset differs; `site_check`
  `layout-animation`: none (M4).

### G26. Sticky storytelling
- Do: pin dates, headers or visuals with CSS `position: sticky`;
  tie progress to scroll with scroll-driven animation
  (`animation-timeline: scroll()` or `view()`) and a JS fallback;
  native scroll, read and never taken over; `IntersectionObserver`
  for step states. Never GSAP ScrollTrigger (T1; map
  (`skills/web-developer/frameworks/gsap-to-open-map.md`)).
- Check: read imports and the lockfile for `gsap`: zero; keyboard,
  find-in-page and anchors still work (M6).

### G27. Purposeful microinteractions
- Do: subtle hover, light-shift and state changes that answer the
  visitor without slowing the page; CSS transitions and keyframes,
  Motion, View Transitions, `@property` for animated gradients. Name
  the properties moved; never `transition: all` (M7).
- Check: read the CSS (`site_check` has no id for it): no
  `transition: all`, no animated layout property; each transition
  lists transform, opacity, clip-path or a registered property.

### G28. Custom shaders and GPU effects
- Do: a shader may light, bend or grade a real picture, film or model
  (a displacement over a photograph is fine). It never draws the liquid,
  smoke, object or scene itself (5bc). Particles move over a real
  picture, never form one. GLSL through three or R3F; WebGPU only as an
  upgrade over a WebGL path; every scene has its poster fallback (T5,
  fallbacks (`skills/web-developer/frameworks/scene-fallbacks-and-rtl.md`)).
- Check: shader code compiles with no console error in the capture;
  the blocked-scene picture shows the poster and the headline.

### G29. Physics-based motion
- Do: elements chase the cursor or scroll by lerp or spring with
  momentum, weight and bounce, never a rigid timer. One `requestAnimationFrame`
  loop, frame-rate independent (`1 - exp(-k * dt)`), paused off screen
  and when the tab is hidden; off under reduced motion.
- Check: code: no `setTimeout` or `setInterval` drives motion; the loop
  stops on `IntersectionObserver` and `visibilitychange`.

### G30. Scroll-driven frame sequences
- Do: a 3D animation as compressed WebP or AVIF frames (or an
  efficient video) drawn on a canvas, tied to scroll by scroll-driven
  animation or one rAF loop; no GSAP scrub. First frame is the poster;
  frames load in steps; reduced motion shows one designed still.
- Check: read the frame count and bytes against scroll and frame
  budgets (`skills/web-developer/frameworks/scroll-and-frame-budgets.md`);
  first paint
  shows the poster; reduced-motion picture.

### G31. DOM-to-WebGL syncing
- Do: hide the HTML image (keep it in the DOM for text, search and
  fallback) while a three plane draws it at the same coordinates.
  Read each element's rect once, on load and on resize
  (`ResizeObserver`), then add the native scroll offset; never call
  `getBoundingClientRect()` in a scroll handler (M4). Not OGL, not
  Curtains. If WebGL fails the image shows.
- Check: code: rect reads only in resize paths; blocked-scene picture
  shows the images in place.

### G32. Seamless page transitions
- Do: intercept link clicks so the browser never hard-reloads: client
  routing (an SPA router in the Vite build) with the View
  Transitions API (`document.startViewTransition`, or cross-document
  `@view-transition`); the 3D canvas and any audio sit outside the
  routed content and persist. Move focus to the new `h1`, update the
  title and restore scroll. Not Barba, not Taxi. Reduced motion: swap
  at once, still no reload.
- Check: video of a page change: no white flash (M3); the canvas
  survives; search the lockfile for `barba` and `taxi`: zero.

## Cursor, audio and touch

### G33. Interactive lerp cursor
- Do: a lerp ring or dot that scales, shifts blend mode or shows a
  context label ("Drag", "Explore", "View") over interactive media.
  It is added only when `(hover: hover) and (pointer: fine)` and
  reduced motion is not set; `cursor: none` appears only inside that
  condition, set by script when the custom cursor is live. Never on
  touch or under reduced motion; the native cursor stays on form
  fields and links.
- Check: `site_check` `cursor` (native pointer on touch and reduced
  motion); read the CSS: every `cursor: none` sits inside the media
  condition; phone picture shows no custom cursor.

### G34. Magnetic controls
- Do: primary buttons and nav links pull toward the pointer inside a
  radius of 40 to 60 px (one constant), by `transform`; off on touch
  and under reduced motion; keyboard focus never moves the control.
- Check: code: the radius constant is 40 to 60; the effect is gated by
  the G33 condition.

### G35. Audio: Web Audio, muted by default
- Do: optional low-volume clicks or an ambient hum through the Web
  Audio API (not Howler). Muted at load; the audio context starts only
  after the visitor presses a control that names sound (a plain first
  press or scroll is not consent); a visible sound toggle in the header (button,
  `aria-pressed`, a label) that remembers its state; low master gain in
  one named constant; audio persists across page transitions (G32).
- Check: read the code (no `site_check` id): first-load still shows the
  toggle off; no `AudioContext` resume before a user gesture (M5).

## Loading, pacing and atmosphere

### G36. No preloader curtain
- Do: shaders, fonts and textures never pop in unstyled, and no
  preloader, counter or curtain holds the page (4sh item 117); a short
  opening that can be skipped and delays neither the headline nor the
  main action is allowed.
  The headline text and the poster are in the first paint (T5); the scene
  compiles (`renderer.compileAsync`) and `document.fonts.ready` resolves
  behind the poster, and the scene fades in over it when ready, within
  the page budget (LCP 2.5 s or less on a throttled phone; 1 s
  unthrottled is the target for text and poster).
- Check: code: no loading layer that makes the visitor wait; `site_check`
  timing: the poster and headline paint first; a counter fails.

### G37. Visual pacing
- Do: alternate dense, high-energy interactive 3D moments with quiet,
  minimal editorial sections; never two dense sections in a row.
- Check: list each section as dense or quiet in the notes: the list
  alternates; pictures agree.

### G38. The 60 fps GPU budget
- Aim at 60 frames a second and never below 30; a scene under 30 on a
  phone is made lighter until it holds.
- Do: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`
  (lower on a low-end phone); dispose geometries, materials, textures
  and render targets when the scene unmounts; pause the loop off screen.
- Check: search for `setPixelRatio` and `Math.min(` with 2 or less; for
  `.dispose()` on each created resource; a throttled trace in the
  capture shows no long frames (see scroll and frame budgets
  (`skills/web-developer/frameworks/scroll-and-frame-budgets.md`)).

### G39. Mobile gets lighter work
- Do: on touch (`(hover: none)`, `(pointer: coarse)`) replace
  hover-heavy cursor effects and heavy shaders with a light camera
  orbit, touch-drag physics or an optimised media loop. Branch on the
  media query, never the user agent.
- Check: phone picture (`site_look` mobile) shows the lighter path;
  search the code for `userAgent`: zero.

### G40. Grain or vignette
- Do: a subtle film grain at opacity 0.03 to 0.05 (may animate gently),
  or a soft radial vignette, over large grounds to remove flat
  banding; `pointer-events: none`; still under reduced motion; never
  lowering a text pair under G4.
- Check: CSS: opacity inside 0.03 to 0.05; contrast re-measured with
  the layer on.

## Tools the guide names, and what you use

### G41. Substitutions (LEDGER 4jg)
- Do: GSAP, ScrollTrigger, scrub and pin: CSS sticky, scroll-driven animation,
  an rAF lerp of the read scroll value (T1). Barba, Taxi: View Transitions and
  client routing (G32). OGL, Curtains: three. Howler: Web Audio (G35). Spline:
  not used; build the scene in three.
- Check: search imports and the lockfile for `gsap`, `barba`, `taxi`,
  `ogl`, `curtainsjs`, `howler`, `spline`: zero.

## The guide's avoid list, mapped to the never list

The five items repeat the [never list](anti-patterns.md); no copy is
made. A page that shows one fails by that id.

Guide item: never-list id.
- No CSS-demo content: C1.
- No flat SVG clip-art: I1. Mock browser windows: D1. Analytics
  widgets: D2. Pill filter bars: D3.
- No generic SaaS templates: 3-column icon grid L1; centred headline
  with two buttons over a static image L2; alternating rows L3.
- No default UI styling: default shadows S1; neon purple and blue
  gradients S2; pure `#fff` S7 (new).
- No static motion: static scroll M1; lazy `transition: all` fades M7
  (new) and M2; animated layout properties M4.

### G42. Report
- Do: the hand-off notes carry every G id with pass or "not
  applicable" and the evidence, beside the never-list ids.
- Check: count the ids in the notes against this list: none missing.
