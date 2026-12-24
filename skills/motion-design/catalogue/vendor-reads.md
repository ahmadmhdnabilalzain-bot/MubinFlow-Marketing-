# Catalogue: vendor reads for every kind

Verified: 2026-12-14

For each kind of the [catalogue](index.md), the page of the vendor or
standards body that states whether the property or API it needs works
across browsers, read on the date above. "Widely available" and
"newly available" are the words of MDN's Baseline label; the first
means every major browser for 30 months or more. Timings, distances
and easing stay judgment: no vendor page gives a number for a good
reveal. Support is not permission to skip the reduced-motion rule in
each kind file.

## Correction read today

Scroll-driven timelines (`animation-timeline`, `view()`, `scroll()`,
`animation-range`) are now Baseline 2026, newly available since
October 2026: Chrome 115, Firefox 159, Safari 26 [S17806][S17807].
Kinds 28, 29, 31 to 34, 44, 46 and 47 no longer need an observer for
Safari or Firefox on current versions; keep the observer or a still
state for older devices, behind `@supports (animation-timeline:view())`.

## Choosing

- Where a row says widely available, use the property without a guard.
- Where it says newly available, use it with a fallback that shows the
  content in its final state, tested on a device a version or two back.
- Where it says limited (kinds 6, 7, 9, 74), use it only as a layer
  over a working plain version; a UAE phone may be an older Safari.

## Table: kind, what was read, sources

- 1 Hover lift: @media hover and pointer, transform: widely available [S17815]
- 2 Press squish: pointer events, :active, transform: widely available
  [S17815]
- 3 Underline sweep: transition-property, transform: widely available [S17817]
- 4 Toggle switch: transition timing, reduced-motion query: widely available
  [S17817][S903]
- 5 Checkbox tick draw: stroke-dasharray: widely available; pathLength: SVG
  [S17813]
- 6 Menu dropdown reveal: popover: newly (Jan 2025); @starting-style: newly
  (Aug 2024); transition-behavior: limited [S17809]
- 7 Accordion height: grid-template-rows 0fr to 1fr: widely; interpolate-size:
  limited (Chrome 129 only) [S17809][S17811]
- 8 Modal scale-in: dialog: widely; @starting-style: newly (Aug 2024) [S17809]
- 9 Bottom sheet slide: touch-action: widely; overscroll-behavior: limited
  (Chrome 144, Firefox 150, Safari 16) [S17811][S17815]
- 10 Toast: transform and @starting-style as above; live-region wording is our
  judgement [S17809]
- 11 Tab indicator slide: transform and transition: widely available [S17817]
- 12 Skeleton shimmer: gradient, background-position, reduced-motion query:
  widely available [S903]
- 13 Progress ring loader: stroke-dasharray: widely available [S17813]
- 14 Press ripple: pointer events: widely available [S17815]
- 15 Magnetic button: pointer events, hover query: widely available; none on
  touch [S17815]
- 16 View Transition cross-fade: startViewTransition: newly (Oct 2025)
  [S17808]
- 17 Shared element morph: view-transition-name: newly (Oct 2025) [S17808]
- 18 Curtain wipe: clip-path: widely available [S17812]
- 19 Slide push: @view-transition cross-document: newly (Dec 2026) [S17808]
- 20 FLIP list reorder: element.animate (Web Animations): widely available
  [S902]
- 21 Grid filter (GSAP Flip, not used): plugin settings as read earlier
  [S906][S907]
- 22 Card expand to panel: view-transition-name: newly (Oct 2025) [S17808]
- 23 Stagger list entry: animation-delay and timing function: widely available
  [S17817]
- 24 Drag to dismiss: pointer events and touch-action: widely available;
  spring() [S17815][S926]
- 25 Number count-up: requestAnimationFrame: widely available [S17814]
- 26 Preloader counter: requestAnimationFrame: widely available [S17814]
- 27 Reveal on enter: IntersectionObserver: widely available [S920]
- 28 Reveal with view() timeline: Baseline 2026 (Oct 2026): Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]
- 29 Scroll progress bar: scroll() timeline: as 28 [S17806][S17807]
- 30 Sticky pin with steps: position: sticky: widely available [S17811]
- 31 Text fill on scroll: background-clip: widely available; timeline as 28
  [S17812][S17806]
- 32 Parallax layers (CSS): perspective: widely available; timeline as 28
  [S17810][S17806]
- 33 Horizontal scroll section: position: sticky: widely available; timeline
  as 28 [S17811][S17806]
- 34 Image sequence scrub: canvas: widely available; timeline as 28
  [S17814][S17806]
- 35 Clip-path image reveal: clip-path: widely available [S17812]
- 36 Line mask reveal: overflow and clip-path: widely available [S17812]
- 37 Snap carousel with scale: scroll-snap-type, -align, -stop: widely
  available [S921][S17811]
- 38 Header hides on scroll down: position: sticky: widely available; passive
  listener [S17811]
- 39 Zoom-through hero: will-change and transform: widely available [S17810]
- 40 Marquee loop: CSS animation and transform: widely available [S17817]
- 41 GSAP pin and scrub (not used): ScrollTrigger; [S905][S907]
- 42 GSAP batch reveal (not used): ScrollTrigger.batch [S905]
- 43 Native scroll, read: scroll position read per frame [S909]
- 44 Scroll-linked counter: @property: newly (Jul 2024); timeline as 28
  [S17816][S17806]
- 45 Sticky card stack: position: sticky: widely available [S17811]
- 46 Section colour shift: view timeline as 28 [S17806][S17807]
- 47 Path draw on scroll: stroke-dasharray: widely available; timeline as 28
  [S17813][S17806]
- 48 Split panels open: clip-path and transform: widely available [S17812]
- 49 Scroll velocity skew: requestAnimationFrame: widely available [S17814]
- 50 Snap sections with dot index: scroll-snap: widely available;
  IntersectionObserver [S17811][S920]
- 51 Word stagger: Intl.Segmenter by word [S916]
- 52 Arabic word stagger: Intl.Segmenter by word; never by letter [S916]
- 53 Character stagger: Latin only; by grapheme with Intl.Segmenter [S916]
- 54 Scramble decode: requestAnimationFrame: widely available [S17814]
- 55 Variable weight hover: font-variation-settings: widely available [S17816]
- 56 Kinetic type rows: transform and animation: widely available [S17817]
- 57 Typewriter by clip: clip-path: widely available [S17812]
- 58 Gradient sweep text: background-clip: widely available [S17812]
- 59 Odometer digits: transform: widely available; digit font rules: our
  judgement [S17817]
- 60 Blur focus-in: filter: widely available; backdrop-filter newly (Sep 2024)
  [S17812]
- 61 Outline draw: stroke-dasharray, -webkit-text-stroke: widely available
  [S17813]
- 62 Marker highlight: background-size, mix-blend-mode: widely available
  [S17812]
- 63 Pointer tilt card: pointer events, perspective: widely available
  [S17815][S17810]
- 64 Card flip: backface-visibility, transform-style: widely available
  [S17810]
- 65 CSS 3D carousel: perspective, transform-style: widely available [S17810]
- 66 Cursor spotlight: pointer events, hover query: widely available [S17815]
- 67 Particle field: canvas, OffscreenCanvas: widely available;
  devicePixelRatio: newly [S17814]
- 68 Shader hover warp: WebGL; three.js docs [S17814][S924]
- 69 Ripple displacement: WebGL; three.js docs [S17814][S924]
- 70 Noise gradient background: canvas: widely available [S17814]; the
  entry draws with WebGL, not a conic gradient
- 71 Turntable with drag orbit: three.js; pointer events [S924][S17815]
- 72 Depth layers follow cursor: pointer events, transform: widely available
  [S17815]
- 73 Burst on success: canvas, requestAnimationFrame: widely available
  [S17814]
- 74 SVG path morph: CSS d(): Chrome 52, Firefox 97, no Safari [S17813][S919]
- 75 Cursor follower: pointer events, pointer query: widely available [S17815]
- 76 Logo wipe reveal: clip-path: widely available [S17812]
- 77 Lower third slide: transform and clip-path: widely available [S17812]
- 78 Before and after wipe: clip-path: widely available [S17812]
- 79 End card button pulse: CSS animation: widely available [S17817]
- 80 Kinetic headline on beats: requestAnimationFrame: widely available
  [S17814]
- 81 Caption with word highlight: Intl.Segmenter; background-clip
  [S916][S17812]
- 82 Price pop with spring: spring(); linear() easing: widely available
  [S926][S17817]
- 83 Stat count card: requestAnimationFrame: widely available [S17814]
- 84 Ken Burns push-in: transform, will-change: widely available; editly Ken
  Burns [S17810][S17804]
- 85 Slide transition between clips: editly transitions; HyperFrames render
  [S17804][S17801]
- 86 Seamless looping gradient: @property: newly (Jul 2024) [S17816]
- 87 Lottie pop-in on view: lottie-web README; IntersectionObserver
  [S925][S920]
