# Scroll: native only, read and never taken over

Use when a client or a reference site wants the eased, weighty scroll
of award sites, when a 3D scene is driven by scroll, or when someone
reports that scrolling "feels laggy" or "stuck" on a rich page.

Decision rule: the page keeps its own scroll. We never hijack native
scrolling (4sh item 103, 4se). No library takes the wheel, the touch
or the keyboard; a scene reads the scroll position and follows it.
[judgment]

Verified: 2026-12-20.

## What we do instead

Default: native scroll, read and followed. Depart when: never to a
scroll takeover; a scene that needs eased motion smooths its own number.

- Read the position: `scrollY` over `scrollHeight - innerHeight` gives
  progress 0..1 on a `scroll` listener (passive) or once per frame in
  the render loop. Position, sticky, anchors, find-in-page and the
  keyboard stay the browser's.
- Smooth the value, not the page: a damped follow on the number the
  scene reads, for example
  `value += (target - value) * (1 - Math.exp(-dt * 4))`, one frame loop
  for scroll, rect reads and draws so the canvas never drifts from the
  DOM. The visitor's scroll is untouched.
- Velocity for effects: the change of `scrollY` between frames, clamped.
- CSS first: `animation-timeline: scroll()` or `view()` for reveals and
  progress bars, with `scroll-behavior: smooth` on anchors only under
  `prefers-reduced-motion: no-preference`. [S611]

## Reduced motion

No damped follow, no scrub, no pin: each section is a still and the
page scrolls normally. The page must be a normal page when every
effect is absent. [judgment]

## Anchors that move focus

A link to `#two` jumps natively; set `scroll-padding-top` to the fixed
header's height (read it from CSS, not a guess) and move focus to the
target:

```js
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  const t = a && document.querySelector(a.getAttribute('href'));
  if (!t) return;
  t.setAttribute('tabindex', '-1');
  t.focus({ preventScroll: true });
});
```

## Nested scrollers and modals

A modal, map or code box that scrolls inside the page scrolls natively;
lock the page behind a modal with `overflow: hidden` on the root and
restore it on close.

## Limits to tell the client

- A scene that follows scroll can lag when the main thread is busy; it
  cannot fix a slow page. Cut the scene before the speed budget.
- Scroll snap, where used, is CSS scroll-snap with `proximity` first.

## Fits and does not fit

Fits: a camera-led 3D page or a choreographed story where the scene
  reads scroll progress.
Does not fit: a custom scroller, a wheel-step page, a transform-based
  scroller. A GSAP ScrollSmoother is out (4dx, 4ep).
Name why this choice fits the brief; no technique here is a default
(LEDGER 4gx).

## Failure modes

Trap: a smoothing source on the page itself (see below).

- Two smoothing sources: a damped follow and `scroll-behavior: smooth`
  on the same movement. Smooth only anchors in CSS.
- Progress read before fonts load, so the page height is stale: read it
  again on `document.fonts.ready` and on resize.
- Scroll position lost on route change in a framework app: call
  `scrollTo({ top: 0, behavior: 'instant' })` after navigation.
