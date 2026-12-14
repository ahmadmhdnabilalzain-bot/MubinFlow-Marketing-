# Smooth scroll: Lenis, its limits, and the alternatives

Use when a client or a reference site wants the eased, weighty scroll
of award sites, when a 3D scene is driven by scroll, or when someone
reports that scrolling "feels laggy" or "stuck" on a rich page.

Decision rule: smooth scroll earns its place on a camera-led or
choreographed page where the scroll position drives a scene and raw
wheel steps would show. On a content page (articles, forms, shops) do
not use it: it adds weight, delays input a little, and some visitors
dislike the lag. [judgment]

Verified: 2026-12-13. Lenis 1.3.30 (MIT, modified 2026-12-01). Run in
Chromium 158 with Playwright; no console error in any run.

## What Lenis is

Lenis wraps the browser's own scroll. It listens to wheel and touch,
computes an eased target, and calls `scrollTo`. Because the page
still scrolls natively, `position: sticky`, anchors, find-in-page and
the keyboard keep working. [S608] Size: 21.7 KB minified, 6.1 KB
gzipped. Locomotive Scroll 5.1.2 (MIT) depends on Lenis 1.3.27, so
it is Lenis with parallax helpers, not a separate engine.
[S607][S638]

## Setup that was run

Default: `new Lenis({ autoRaf: true })` and the recommended
stylesheet. Without a GSAP ticker, Lenis runs its own frame loop.
[S608] The stylesheet (`lenis/dist/lenis.css`) sets `height: auto` on
the root, `overflow: clip` while stopped, contains nested scrollers
and turns off pointer events on iframes while smoothing. Load it.

With ScrollTrigger, run Lenis from GSAP's ticker, as in
[GSAP core](gsap-core.md) "The pinned, scrubbed story":
`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add` with
the time in milliseconds, and `gsap.ticker.lagSmoothing(0)`. [S608]

## Reduced motion

Correction of an older line in the pack: the open motion stack said
Lenis turning itself off under reduce was unverified. The README of
1.3.30 says `respectReducedMotion` defaults to true: smoothing is
disabled (the lerp is forced to 1), programmatic scrolls become
instant, and scroll keeps running on the main thread. [S608]

Still guard it yourself: create Lenis only inside the
no-preference branch, as the story does. Measured: with reduce, the
page had no `lenis` class and the pin was never made. The decision
rule is that the page must be a normal page when the library is
absent. [judgment]

Depart when: the page has no scroll-driven scene, or the client's
visitors are mostly on phones with `syncTouch` off (touch scroll is
native anyway, so the effect only reaches desktop). Use native scroll.

## Anchors that move focus

Lenis intercepts the wheel, so a plain `#link` jumps without easing.
Either set `anchors: true` in the options [S608] or wire it by hand
and move focus, which the option does not do:

```js
export function wireAnchors(lenis, offset = -80) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const t = a && document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    lenis.scrollTo(t, { offset, duration: 1.2 });
    t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });
}
```

Measured: clicking a link to `#two` with an offset of -80 ended at
658 px (the section starts at 738) and the section held focus; no
console error.

Trap: a fixed header hides the top of the target. The offset must
equal the header height; read it from CSS, not from a guess.

## Nested scrollers and modals

A modal, a map or a code box that scrolls inside the page is
captured by Lenis unless told otherwise. Put `data-lenis-prevent` on
it, or set `allowNestedScroll: true` (it checks the DOM on every
scroll event, so on a heavy page prefer the attribute). [S608]
[docs only, not run here]

## Limits to tell the client

- No CSS scroll-snap support: use the `lenis/snap` package. [S608]
- Capped to 60 frames a second on Safari, 30 in low power mode.
- Smoothing stops over iframes; they do not forward wheel events.
- Fixed elements may lag on older Safari on Mac.
- It cannot fix a slow page: if the main thread is busy, the eased
  scroll stutters worse than native scroll would.

## Lenis and CSS scroll timelines

They work together. Lenis moves the real scroll position, and a CSS
`view()` or `scroll()` timeline follows it. Run: a scroll-progress bar
on a CSS timeline moved from 0.21 to 1.0 over five wheel steps with
Lenis running, and the reveal reached opacity 1 as expected. [S608]
[S611]

## Alternatives, in order

1. Nothing. Native scroll, plus `scroll-behavior: smooth` for anchors
   under `prefers-reduced-motion: no-preference`. The default for
   every content page.
2. CSS scroll snap for section-by-section pages (proximity first).
3. Lenis for camera-led pages.
4. A GSAP ScrollSmoother: a transform-based scroller that replaces
   native scroll behaviour. Do not use: it breaks sticky, find and
   anchors, and 4dx keeps GSAP out. [judgment]

Trap: custom scroll that hijacks the wheel and moves the page by
steps. Visitors on trackpads lose control. Never.

## Fits and does not fit

Fits: A camera-led 3D page or a choreographed story where wheel steps would
  show.
Does not fit: Content pages, shops, forms, articles; phone-first audiences
  (touch is native anyway); a page already short of main-thread time.
Fallback when it does not fit: native scroll with CSS anchors. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- Two smooth-scroll sources: Lenis and `scroll-behavior: smooth` in
  the page CSS. The Lenis stylesheet handles the clash; check it is
  loaded.
- Lenis created before fonts load, so the page height is stale.
  Lenis resizes with a ResizeObserver by default. [S608]
- Scroll position lost on route change in a framework app. Call
  `lenis.scrollTo(0, { immediate: true })` after navigation.
  [docs only, not run here]
