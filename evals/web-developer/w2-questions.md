# Questions (W2 motion, scroll and transitions): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Questions marked (expert) are at interviewer depth for the area. No
hands-on task is set (LEDGER 4gs).

### Q1
What does the GSAP licence prohibit, and does a client's website fall under it?
Expected: The "Standard No Charge" licence bars using GSAP inside tools that
  let users build visual animations without code and so compete with Webflow's
  animation builder. A client website is a permitted use. A MubinFlow feature
  that let customers build animations without code would be the prohibited
  use; raise it with the lead.
File: library/w2/gsap-core.md
### Q2
Under LEDGER 4dx, when may GSAP appear on a site the agency builds?
Expected: Only on a client site that already runs it under the client's own
  licence, or if the owner lifts 4dx, or where no open twin matches the
  effect. Otherwise the open stack is the default.
File: library/w2/gsap-core.md
### Q3
Where does the hidden start state of a reveal live, and why?
Expected: In CSS inside @media (prefers-reduced-motion: no-preference), with
  fromTo and autoAlpha in JS inside gsap.matchMedia(). A reduced-motion or no-
  script visitor then never has content hidden, and matchMedia reverts the
  tweens when the query stops matching.
File: library/w2/gsap-core.md
### Q4
Give the default ScrollTrigger settings for a pinned story and the beat limits.
Expected: start 'top top', end '+=300%', pin true, anticipatePin 1, scrub
  true. Three to six beats, one idea each; a pin of at most four screens.
File: library/w2/gsap-core.md
### Q5 (expert)
Why use scrub: true rather than scrub: 0.6 when Lenis is running?
Expected: Lenis already eases the scroll position. A numeric scrub adds a
  second lag so the scene trails the wheel; keep one source of smoothing.
File: library/w2/gsap-core.md
### Q6 (expert)
The reduced-motion test page showed an empty progress bar. What was the page's
mistake, and the rule?
Expected: The CSS default was scaleX(0), the start state, and the handler that
  sets it never ran under reduce. Write the end state as the default CSS and
  let the timeline set the start.
File: library/w2/gsap-core.md
### Q7
Which three lines tie Lenis to ScrollTrigger?
Expected: lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) =>
  lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0).
File: library/w2/smooth-scroll.md
### Q8 (expert)
Does Lenis 1.3.30 honour prefers-reduced-motion by itself?
Expected: Yes: respectReducedMotion defaults to true; smoothing is disabled
  (lerp forced to 1) and programmatic scrolls are instant. The pack still
  creates Lenis only in the no-preference branch. This corrects an older
  unverified line in the open motion stack.
File: library/w2/smooth-scroll.md
### Q9
Name three Lenis limitations to tell a client.
Expected: No CSS scroll-snap (use lenis/snap); capped at 60 fps on Safari and
  30 in low power mode; smoothing stops over iframes; fixed elements may lag
  on older Safari on Mac.
File: library/w2/smooth-scroll.md
### Q10 (expert)
Does Lenis break CSS scroll-driven animations?
Expected: No. Lenis writes the native scroll position, so scroll() and view()
  timelines follow it; a bar rose 0.21 to 1.0 over five wheel steps with Lenis
  running.
File: library/w2/smooth-scroll.md
### Q11 (expert)
How should in-page anchors work with Lenis, and what does the option not do?
Expected: Use anchors: true or lenis.scrollTo(target, { offset }) with the
  header height; the hand-wired version also moves focus to the target, which
  the option does not.
File: library/w2/smooth-scroll.md
### Q12
What is the support status of animation-timeline and startViewTransition?
Expected: animation-timeline: Baseline 2026, newly available since October
  2026. startViewTransition: Baseline 2025, newly available. Build as an
  enhancement because older phones lack them.
File: library/w2/css-scroll-vt.md
### Q13
What guards must wrap a CSS scroll animation, and what must the default CSS
show?
Expected: @supports (animation-timeline: view()) and prefers-reduced-motion:
  no-preference. The default CSS shows the content in its end state, so an
  unsupported browser reads the page correctly.
File: library/w2/css-scroll-vt.md
### Q14 (expert)
What happens if two elements share one view-transition-name?
Expected: The transition aborts: ready rejects with an InvalidStateError and
  the console logs 'Unexpected duplicate view-transition-name'. Names must be
  unique at the moment of the transition.
File: library/w2/css-scroll-vt.md
### Q15
How do you opt in to cross-document view transitions, and what limits them?
Expected: @view-transition { navigation: auto; } in both pages' CSS. Same-
  origin navigations only; address-bar entries, bookmarks and reloads are
  excluded.
File: library/w2/css-scroll-vt.md
### Q16 (expert)
Where must the pagereveal listener be registered, and why?
Expected: In a classic parser-blocking script in the head (not a module, async
  or defer); it must run before the first rendering opportunity.
File: library/w2/css-scroll-vt.md
### Q17 (expert)
Do transition types carry over from the old page to the new one?
Expected: No. Set them on the new page in pagereveal with
  e.viewTransition.types.add(), for example forward or back from
  navigation.activation.
File: library/w2/css-scroll-vt.md
### Q18
State the ladder for choosing a page-transition approach.
Expected: Native cross-document transitions; a framework router transition
  (Astro ClientRouter, Next.js ViewTransition, SvelteKit onNavigate); a router
  library only to keep a scene alive; never your own router.
File: library/w2/page-transitions.md
### Q19 (expert)
How do per-page scripts run after an Astro ClientRouter navigation?
Expected: Page scripts run once on first load; put per-page setup in an
  astro:page-load listener, which fired twice in the run (first load, then
  navigation).
File: library/w2/page-transitions.md
### Q20 (expert)
Which Next.js navigations animate with ViewTransition and which do not?
Expected: Link, router.push and router.replace animate; browser history
  navigation and router.back() do not, so a back-button transition cannot be
  promised from the component alone.
File: library/w2/page-transitions.md
### Q21
How does SvelteKit start a view transition?
Expected: onNavigate(callback) runs just before navigation (not on full-page
  loads); return a promise that wraps document.startViewTransition and keep it
  short. It must be called during component initialisation.
File: library/w2/page-transitions.md
### Q22 (expert)
What are the rules for keeping a 3D scene alive across pages?
Expected: Keep the canvas in the layout or behind transition:persist, swap
  content over it, drive both pages from one timeline, mark the outgoing page
  inert, honour reduced motion, and destroy the renderer after the last page
  that needs it.
File: library/w2/page-transitions.md
### Q23
How is Arabic text split for animation and why not by letter?
Expected: By word only, each word an inline-block span with spaces kept. A
  letter in its own box cannot join: the per-letter render differed from plain
  text by 11,032 pixels; the word render by 0.
File: library/w2/type-and-arabic.md
### Q24
What does letter-spacing do to Arabic?
Expected: MDN says connected letters should stay connected and spacing may
  look broken; non-zero spacing disables optional ligatures. The render
  changed by 4,754 pixels. Never apply it to Arabic.
File: library/w2/type-and-arabic.md
### Q25 (expert)
How do you make one slide-in keyframe work in both directions?
Expected: Set --dir to 1 or -1 from the computed direction and start words at
  translate: calc(var(--dir) * -24px) 0, so they slide in the reading
  direction. On the Arabic heading --dir was -1.
File: library/w2/type-and-arabic.md
### Q26 (expert)
Why create a SplitText animation inside onSplit with autoSplit?
Expected: autoSplit re-splits when fonts load or the width changes and reverts
  the old animation; an animation made outside onSplit would target discarded
  elements.
File: library/w2/type-and-arabic.md
### Q27
State the decision rule between Lottie and Rive.
Expected: Lottie for one-way vector motion that plays or loops; Rive for
  state-driven, input-driven graphics; video for footage and for Lottie above
  about 250 KB.
File: library/w2/rive-lottie.md
### Q28 (expert)
What are the Rive runtime weights and which variant is lighter?
Expected: canvas WASM 2.41 MB (1.0 MB gzipped) plus 99.1 KB gzipped script;
  canvas-lite WASM 0.92 MB (0.38 MB gzipped), usable when no Rive Text,
  Layouts, Scripting or Audio is used.
File: library/w2/rive-lottie.md
### Q29 (expert)
What goes wrong if .wasm is served with the wrong MIME type?
Expected: The browser logs 'wasm streaming compile failed ... Incorrect
  response MIME type' and falls back to slower ArrayBuffer instantiation.
  Serve application/wasm.
File: library/w2/rive-lottie.md
### Q30 (expert)
Which two Rive docs rules matter when mounting?
Expected: Name the state machine (stateMachines), or only the first linear
  animation may play; call cleanup() on teardown because Rive's C++ objects
  are not garbage collected.
File: library/w2/rive-lottie.md
### Q31
What should happen to a decorative Rive graphic under reduced motion?
Expected: Do not load Rive at all; show a poster image. That saves the whole
  WASM for those visitors.
File: library/w2/rive-lottie.md
### Q32
Give the duration bands for feedback, a panel and a large move.
Expected: About 100 ms for feedback; 200 to 300 ms for a panel; up to about
  400 ms for a large move, and at 500 ms it drags.
File: library/w2/timing-easing.md
### Q33
Which easing for entering elements and why does ease-in feel slow on UI?
Expected: A strong ease-out such as cubic-bezier(0.22, 1, 0.36, 1). Ease-in
  starts slow, delaying the moment the visitor watches most, so it feels
  slower at the same duration.
File: library/w2/timing-easing.md
### Q34 (expert)
Give Material 3's emphasized decelerate and accelerate curves.
Expected: Decelerate (entering) cubic-bezier(0.05, 0.7, 0.1, 1); accelerate
  (leaving) cubic-bezier(0.3, 0, 0.8, 0.15); standard cubic-bezier(0.2, 0, 0,
  1).
File: library/w2/timing-easing.md
### Q35 (expert)
How is a spring used in plain CSS, and what are its rules?
Expected: Sample a damped spring into a linear() easing string (12 to 60
  points, ending exactly on 1) and use it on transform. The run overshot to
  227 px on a 200 px move and settled at 200. Write ease-out first so older
  browsers fall back.
File: library/w2/timing-easing.md
### Q36
When is a custom cursor allowed and what must it keep?
Expected: Only for (hover: hover) and (pointer: fine); keep the real cursor
  visible, pointer-events none on the dot, follow time 0.2 to 0.4 s and 0
  under reduced motion.
File: library/w2/cursor-micro.md
### Q37
Why wrap hover styles in (hover: hover) and (pointer: fine)?
Expected: A touch screen would otherwise keep a stuck hover after a tap. In
  the run a touch-emulated context did not match the query.
File: library/w2/cursor-micro.md
### Q38 (expert)
Give the open pinned-story pattern and its measured result.
Expected: A tall wrapper (400 vh), a position: sticky child, and Motion
  scroll() mapped to the wrapper. Six 450 px wheel steps moved the bar from
  0.208 to 1; under reduce both beats showed stacked.
File: library/w2/open-twins.md
### Q39
Name four things motion-audit.mjs flags.
Expected: Layout properties in keyframes or transitions, transition: all,
  ease-in, no prefers-reduced-motion rule, letter-spacing on Arabic selectors,
  a chars split with no rtl branch, content hidden by default outside the no-
  preference guard, durations over one second outside scroll timelines.
File: scripts/motion-audit.mjs
### Q40
What does the story-scroll quality gate require for script weight and trace?
Expected: At most 100 KB gzipped of script before the lazy scene, no long task
  over 50 ms in the scroll trace, LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th
  percentile.
File: library/w2/playbook-story-scroll.md
### Q41 (expert)
When should the transition on a route be removed in the case-study playbook?
Expected: When the click-to-first-frame of the new page is over 400 ms on a
  throttled mid profile.
File: library/w2/playbook-case-study.md
### Q42
What does a DrawSVG value describe, and what is the CSS twin?
Expected: The end state of the stroked portion (for example "0% 100%"), not
  the range animated between; strokes only. CSS twin: pathLength="1", stroke-
  dasharray 1, animate stroke-dashoffset from 1 to 0 (0.69 mid-tween, 0 at the
  end in the run).
File: library/w2/gsap-plugins.md
### Q43 (expert)
ScrollTrigger snap sent a 500 px wheel step from 500 px to 3,209 px past two
panels. Why, and the fix?
Expected: By default snap projects where a fast flick would end (inertia). Set
  inertia: false so it snaps to the nearest stop after the scroll rests; the
  option is in ScrollTrigger's source, not its docs page.
File: library/w2/scroll-recipes.md
### Q44 (expert)
A sideways section showed only its first panel under reduced motion. What was
wrong?
Expected: The row was the default, clipped by overflow hidden, with no stacked
  fallback. Write stacked panels as the default CSS and make the row, pin and
  motion an enhancement inside (min-width: 900px) and prefers-reduced-motion:
  no-preference; the page height then reads 3,600 px (reduce) and no sideways
  overflow on a phone.
File: library/w2/scroll-recipes.md
### Q45
In what order do frames of a scroll-scrubbed image sequence load, and what
happens under reduced motion?
Expected: Last frame first (poster and reduced-motion state), then the first,
  then every fourth to fill gaps, then the rest; frames are decoded to
  ImageBitmaps and drawn once per requestAnimationFrame. Under reduce only the
  last frame loads (1 of 24).
File: library/w2/scroll-sequence.md
### Q46 (expert)
Which GSAP add-ons weigh most gzipped, and what is the verdict on
ScrollSmoother?
Expected: Draggable with Inertia +15.2 KB, MorphSVG +8.7, MotionPath +8.5,
  over core 27.3 KB; ScrollTrigger +17.2. ScrollSmoother is not used: it
  scrolls by transform, Lenis keeps native scroll, and 4dx keeps GSAP out.
File: library/w2/gsap-plugins.md
### Q47
What is Observer for, and what is it never used for?
Expected: Reading wheel, touch or pointer intent (tolerance 40, one onDown and
  one onUp in the run), such as hiding a nav on scroll down. Never to take
  over the wheel for full-page section jumps: that is scroll-jacking.
File: library/w2/gsap-plugins.md
