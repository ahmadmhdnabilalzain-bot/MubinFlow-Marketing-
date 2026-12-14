# GSAP core, ScrollTrigger and Flip: the senior method

Use when a reference site, a designer or a client asks for a scroll
story, a pinned sequence, a filter that reflows, or when you open a
client's site that already runs GSAP. It is the method for judging
and rebuilding that work; the open twins are in
[open twins](open-twins.md).

Decision rule: build in the open stack by default (LEDGER 4dx). Reach
for GSAP only when the client's site already holds it, or the owner
lifts 4dx, or the effect has no open twin of the same quality (a pin
and scrub across many sections with callbacks, Flip across nested
transforms). Whichever tool, the method below is the same.

Verified: 2026-12-13. Every pattern here was built and run, below.

Map: licence, line 34; reveal, line
71; pinned story, line
115; reflow, line
192; failures, line 245.

## What the code run proved

Each pattern is a small page under the agent's scratchpad, served
locally and opened with Playwright and Chromium 158 (headless,
software rendering, 1280 by 720, device scale factor 1). Each was run
with motion allowed and with `prefers-reduced-motion: reduce`. The
console held no error in any run. Frame rate was timed with
`requestAnimationFrame` over 1.5 to 2.5 s of scrolling: 60 frames a
second, 95th percentile frame 16.7 to 16.8 ms. Headless software
rendering is not a phone: treat these as a floor check that the code
does not stall, never as a budget. [judgment]

## Licence, as published today

- The GSAP licence is "Standard No Charge", effective 2025-04-30 and
  last modified 2025-05-30. Permitted uses: GSAP on any website, web
  app or digital interface, by any person or company. [S600]
- Prohibited: using GSAP inside a tool that lets users build visual
  animations without code and so competes with Webflow's animation
  builder. Webflow may end the licence at its discretion if the terms
  are broken, and may amend the terms by posting them; a user who
  rejects a revision may keep using the versions released before it.
  [S600]
- The licence FAQ says commercial use is covered, that the former
  members-only plugins (SplitText, MorphSVG) are included, and that
  AI-written GSAP code is not a prohibited use. [S600]
- The npm licence field reads "Standard 'no charge' license" with a
  link, not an open-source identifier; version 3.15.1, modified
  2026-12-11. [S607]
- Reading for us: a client's website is a permitted use. A MubinFlow
  module that let a customer build animations with no code would be
  the prohibited use: raise it with the lead before any such feature.
  Verdict in [repos](repos-w2.md): study only under 4dx; use on a
  client site that already holds it. [judgment]

## Sizes, measured

Bundled with esbuild, minified, then gzipped, on 2026-12-13:

- GSAP core: 69.5 KB minified, 27.3 KB gzipped.
- Core plus ScrollTrigger: 113.0 KB, 44.5 KB gzipped.
- Core plus SplitText: 77.0 KB, 30.3 KB gzipped.
- Core plus Flip: 94.1 KB, 35.9 KB gzipped.
- Lenis: 21.7 KB, 6.1 KB gzipped, for comparison. [S608]

Decision rule: ScrollTrigger earns its 17 KB over core only for a
scene with pin, scrub or snap. A plain reveal on scroll is CSS
(see [CSS scroll and View Transitions](css-scroll-vt.md)).

## Reveal that survives reduced motion

Decision rule: all GSAP setup lives inside one `gsap.matchMedia()`.
GSAP collects every tween and trigger made in the handler and
reverts them when the query stops matching. [S604]

Default: the hidden start state lives in CSS, inside the
no-preference media query, so a visitor who prefers reduced motion
never has content hidden and a visitor without script never either.

```css
@media (prefers-reduced-motion: no-preference) {
  .js [data-reveal] { opacity: 0; }
}
```

```js
import { gsap } from 'gsap';

const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const items = gsap.utils.toArray('[data-reveal]');
  gsap.fromTo(items, { y: 24 }, {
    autoAlpha: 1, y: 0, duration: 0.6,
    ease: 'power3.out', stagger: 0.08,
  });
});
```

Measured: with motion allowed, the three items were mid-fade at the
first read and at opacity 1 with no leftover transform after 1.5 s;
with reduce, opacity was 1 at the first read and no inline transform
was written.

Depart when the element is the page's largest paint: a hidden-then-
revealed hero heading delays LCP by the length of the tween plus
script load. Give the LCP element a CSS-only entrance or none.

Trap: `gsap.from` on elements the CSS never hid shows them for a
frame, then snaps them hidden, then animates. Use `fromTo` with the
CSS start state, as above. GSAP's default ease is `power1.out`, which
suits most UI; name an ease anyway so a reviewer can read intent.
[S605]

## The pinned, scrubbed story

Decision rule: pin a section and scrub a timeline to it only when the
sequence has three or more beats that must be read in order, and each
beat holds a single idea. Fewer beats: a reveal. More than six: split
the story into two pins with plain content between. [judgment]

Default: `start: 'top top'`, `end: '+=300%'` (three screens of
scroll), `pin: true`, `anticipatePin: 1`, `scrub: true`. [S601]

Smooth-scroll sync: Lenis drives the scroll position; GSAP's ticker
drives Lenis, so the scrub reads the position Lenis just wrote. Turn
lag smoothing off, as the Lenis README says. [S608]

```js
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  gsap.timeline({
    scrollTrigger: {
      trigger: '.story', start: 'top top', end: '+=300%',
      scrub: true, pin: true, anticipatePin: 1,
    },
  })
    .to('.story .a', { autoAlpha: 0, y: -40 })
    .from('.story .b', { autoAlpha: 0, y: 40 }, '<0.2')
    .to('.story .bar', { scaleX: 1, ease: 'none' }, 0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
});
```

Measured: eight wheel steps of 300 px moved the progress bar from
0.16 to 1 in order, the section stayed `position: fixed` while pinned
and released at the end, and the page ended at the full scroll
length. Reduced motion: no Lenis class on the page, no pin, normal
scroll. Frame rate held at 60 with no console error.

Rules for the scrub:

- One source of smoothing. Lenis already eases the position, so use
  `scrub: true`. Add a number (`scrub: 0.6`) only without Lenis; both
  together stack two lags and the scene trails the wheel. [judgment]
- Animate `transform` and `opacity` only; the story above moves
  `autoAlpha`, `y` and `scaleX`. Never animate `top`, `width` or
  `margin` in a scrub. [S601]
- Write the end state as the default CSS. Reduced motion skips the
  handler, so the page shows whatever the CSS says. In the test page
  the bar was `scaleX(0)` by default and so stayed empty under reduce:
  a bug of the page, not of GSAP. Fix by making the default the end
  state and letting the timeline set the start. [judgment]

Depart when the pin sits inside a section taller than the viewport on
phones: replace the pin with stacked beats, each its own reveal.
Pinning a taller-than-screen element hides its lower half.

Trap: ScrollTrigger measures positions at creation. Fonts and images
that load later move the page, so a trigger fires early or late.
Refresh after fonts and images settle (`ScrollTrigger.refresh()`),
and reserve image boxes with width and height. [S601]
[docs only, not run here]

Open twin: sticky pin plus Motion `scroll()`, run and measured in
[open twins](open-twins.md).

## Flip: reflow without a jump

Decision rule: Flip when the same elements change place or size
between two layout states, such as a filter, a sort or a card that
expands. Record state, change the DOM, play from the old state. [S603]

Default: `absolute: true` (grid and flex otherwise fight the move)
and `scale: false` so text and images are resized by width and
height, not stretched. [S603]

```js
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

export function filterGrid(grid, showFn) {
  const items = gsap.utils.toArray(grid.children);
  const state = Flip.getState(items);
  items.forEach((el) => {
    el.hidden = !showFn(el);
  });
  return Flip.from(state, {
    duration: 0.5, ease: 'power2.inOut',
    absolute: true, scale: false,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0 },
      { opacity: 1, duration: 0.3 }),
    onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.2 }),
  });
}
```

Measured: in a four-card grid, filtering to the cards marked `a`
left two visible, moved to the left edge slots (x of 8 and 118), the
hidden pair left the layout, and no console error appeared.

Depart when the move crosses pages: use a view transition with a
`view-transition-name` on the matching elements. Depart when the card
holds text and the shape changes a lot: use `scale: true` only for
images; for text, crossfade. [S603]

Trap: Flip reads the layout at the moment you call it. Call
`getState` before any class or attribute that changes layout, and
do not change it twice before `from`.

## React

In React, wrap GSAP in `useGSAP()` from `@gsap/react` with a `scope`
ref. It reverts every tween, trigger and SplitText made in the hook
on unmount; React strict mode runs effects twice in development, and
without the revert the animations double. [S606]
[docs only, not run here: no React app was built in this unit]

## Fits and does not fit

Fits: A client site that already runs GSAP; a pin across many beats with
  labels; Flip across nested transforms.
Does not fit: A plain reveal (CSS does it); a site with no GSAP licence
  decision (4dx); a no-code animation builder (prohibited use); a content
  page.
Fallback when it does not fit: the open twin, then CSS. Name why this choice
  fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- GSAP and a second animation engine on one page. One engine.
- Hidden content with no CSS guard for reduced motion or no script.
- ScrollTrigger inside a container that Lenis also scrolls, with the
  trigger reading the wrong scroller. Give the page one scroller.
- A scrub driving layout properties on a mid phone: frames drop.
- A pin with no keyboard path. Tab through the page before sign-off.
