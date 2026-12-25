# Scroll recipes: sideways story, snap and batch reveals

Use when a page needs a section that scrolls sideways while the page
scrolls down, sections that snap into place, or a grid that reveals in
waves. Pairs with [GSAP core](gsap-core.md) (the pin-and-scrub method),
[GSAP plugins](gsap-plugins.md) and [open twins](open-twins.md).

Decision rule: build the stacked page first (it is the end state and
the fallback), then enhance for wide screens without reduced motion.
Build only the open twin (LEDGER 4dx); the GSAP version is for reading a
reference and is never copied into a build. Every snippet below was run.

Default: stacked panels in CSS; a row, a pin and snap only at 900 px
and wider with motion allowed; reveal batches of four at 0.1 s.
Depart when the panels must be compared side by side or read with a
form nearby: keep them stacked.

Verified: 2026-12-13. Chromium 158 with Playwright, motion allowed and
reduced, no console error. Sources: [S601][S657][S610].

Map: sideways scroll, line 24; batch
reveals, line 113; failures, line 157.

## Sideways scroll with snap

A section that scrolls sideways while the page scrolls down is a
staple of award sites. The default CSS is a column of stacked panels
(the end state, readable everywhere); the row, the pin and the
motion are an enhancement for wide screens without reduced motion.

```css
.track > * { min-height: 100vh; display: grid; place-items: center; }
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  .stick { position: sticky; top: 0; height: 100vh; overflow: hidden; }
  .track { display: flex; width: max-content; }
  .track > * { width: 100vw; height: 100vh; }
}
```

GSAP version: pin the wrapper, scrub an `x` tween whose distance is a
function (so it recomputes), and snap to the panels.

```js
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function horizontal(wrap, track) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    () => {
      const dist = () => track.scrollWidth - innerWidth;
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: wrap, pin: true, scrub: true, end: () => `+=${dist()}`,
          invalidateOnRefresh: true,
          snap: { snapTo: 1 / (track.children.length - 1), inertia: false,
            duration: { min: 0.2, max: 0.6 }, ease: 'power1.inOut' },
        },
      });
    });
}
```

Measured with four 100 vw panels: scrolling 500 px moved the track
-500 px (linear, scrubbed); the page was 5,280 px tall (3,840 px of
travel plus two screens); the track ended at -3,840 px and the section
released. Under reduce, and at a 390 px phone width, the panels
stacked: page height 3,600 px (reduce at 1280 by 720) and 4,000 px
(390 by 800, one screen each plus the next section), with no
horizontal overflow (scroll width 390). Frame rate 60.

We add no script that moves the visitor's scroll, so no GSAP snap; where
panels must settle, CSS scroll-snap with `proximity`
([smooth scroll](smooth-scroll.md)).

The snap trap in a reference, measured: by default ScrollTrigger snap projects
where a fast flick would end (inertia), so one 500 px wheel step jumped the
scroll from 500 to 3,209 px, past two panels. With `inertia: false`
it snapped to the nearest panel after scrolling rested (1,280 px, one
panel). The `inertia` and `directional` options are read from
ScrollTrigger's source, not from its docs page. [S657][S601]

Open twin, run: a wrapper as tall as the track's travel plus a screen,
a sticky child, and Motion `scroll()` driving `x`. Same page height
(5,280 px) and the same end (-3,840 px); under reduce and on a phone
the CSS leaves the panels stacked.

```js
import { animate, scroll } from 'motion';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');

export function horizontal(wrap, track) {
  if (calm.matches || !wide.matches) return;
  const dist = () => track.scrollWidth - innerWidth;
  wrap.style.height = `${dist() + innerHeight}px`;
  scroll(animate(track, { x: [0, -dist()] }, { ease: 'linear' }),
    { target: wrap, offset: ['start start', 'end end'] });
}
```

Decision rule: sideways scroll only for 3 to 6 panels that are one
idea each; never for a form, a price table or anything the visitor
must compare. Trap: a horizontal row clipped by `overflow: hidden`
with no stacked fallback. An early version of the test page did this
and under reduce showed only the first panel (page height 1,440 px),
hiding the other three. Always write the stacked CSS first.

## Reveal in batches

`ScrollTrigger.batch()` groups elements that enter together and calls
you once with the group, so a grid reveals in waves instead of one
trigger per card.

```js
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function revealBatch(selector) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.set(selector, { autoAlpha: 0, y: 30 });
    ScrollTrigger.batch(selector, {
      start: 'top 90%', interval: 0.1, batchMax: 4,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0,
        stagger: 0.08, duration: 0.6, ease: 'power3.out' }),
    });
  });
}
```

Measured: five cards were at opacity 0 before they came into range and
at 1 afterwards; with reduce, they were at 1 throughout because the
setup ran inside the no-preference branch. Rule: `interval` 0.1 and
`batchMax` 4 keep a wave short; the stagger inside the wave is 80 ms.
Open twin: a CSS `view()` reveal per card (see
[CSS and View Transitions](css-scroll-vt.md)), which needs no script.

## Fits and does not fit

Fits: Three to six one-idea panels read in order; a grid that reveals in
  waves; sections that should settle into place.
Does not fit: Panels to compare side by side; a form or price table; a
  phone-first audience (stack them); a long page where snap would throw the
  reader.
Fallback when it does not fit: stacked panels with reveals. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- A sideways section with no stacked fallback.
- Snap on a long page without `inertia: false`: the page throws the
  visitor past what they were reading.
- Two pin libraries on one page.
- Sideways travel computed once at load: fonts and the viewport change
  it. Use a function for the distance and `invalidateOnRefresh`.
