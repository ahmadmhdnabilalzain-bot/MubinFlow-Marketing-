# GSAP plugins, with open twins

Use when a reference site draws a line, moves an object along a path,
morphs a shape, flicks a card, reads scroll intent or scrolls to an
anchor, and you need to know whether the effect is worth its weight
and what replaces it. Pairs with [GSAP
core](gsap-core.md), which holds the licence and the pin-and-scrub
method.

Decision rule: each plugin earns its place only for the one job it
does best, and each job has an open twin (CSS or Motion). Under LEDGER
4dx the twin is the default; the GSAP version is how you read a
reference site and how you work on a client site that holds GSAP.
All plugins named here are inside the one free npm package. [S600]

Verified: 2026-12-13. Each snippet was run in Chromium 158 with
Playwright, motion allowed and reduced, no console error. ScrollSmoother
was not run.

Map: plugin sizes, line 25; line drawing and
paths, line 39; drag and intent, line
132. Sideways scroll, snap and batch
reveals are in [scroll recipes](scroll-recipes.md).

## What each plugin adds

Gzipped weight over GSAP core (27.3 KB), bundled with esbuild:

- ScrollTo: +1.3 KB. DrawSVG: +1.6 KB. CustomEase: +3.1 KB.
- Observer: +3.6 KB. MotionPath: +8.5 KB. MorphSVG: +8.7 KB.
- Draggable with Inertia: +15.2 KB.
- ScrollTrigger: +17.2 KB. ScrollSmoother adds a further 4.6 KB on top
  of ScrollTrigger.

Rule: a plugin that adds under 4 KB for a job the page really has is
cheap; MotionPath, MorphSVG and Draggable need a real feature to
justify them. [judgment]

## Draw, ride and morph

DrawSVG reveals the stroke of a path, line, rect or ellipse. Its value
names the end state of the stroke, such as `"0% 100%"`, not the range
to animate between. It works on strokes only. [S649]

```js
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(DrawSVGPlugin);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function drawIn(path) {
  if (calm.matches) return gsap.set(path, { drawSVG: '100%' });
  return gsap.fromTo(path, { drawSVG: '0%' },
    { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' });
}
```

Measured on a 503-unit path: 400 ms into a 1.2 s tween the dash was
`72.4px 431.1px` (partway drawn), at the end `503.4px 0.1px` (whole
path); with reduce, `drawSVG: '100%'` was set at once and no tween
ran.

Open twin, run: give the path `pathLength="1"`, `stroke-dasharray: 1`
and animate `stroke-dashoffset` from 1 to 0. Mid-way the offset read
0.69 and at the end 0; with reduce, 0 (fully drawn). [S649]

```css
.draw { stroke-dasharray: 1; stroke-dashoffset: 0; }
.ride { offset-path: path('M10,150 C100,10 200,10 300,100 S380,150 390,100');
  offset-rotate: auto; offset-distance: 100%; }
@media (prefers-reduced-motion: no-preference) {
  .draw { animation: draw 1.2s cubic-bezier(0.65, 0, 0.35, 1) both; }
  .ride { animation: ride 1.5s linear both; }
}
@keyframes draw { from { stroke-dashoffset: 1; } }
@keyframes ride { from { offset-distance: 0%; } }
```

MotionPath moves an element along an SVG path, with `align` to put it
on the path and `autoRotate` to point it along it. [S650]

```js
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

export function along(el, path) {
  return gsap.to(el, {
    motionPath: { path, align: path, alignOrigin: [0.5, 0.5],
      autoRotate: true },
    duration: 1.5, ease: 'none',
  });
}
```

Measured: the dot's centre ended at (390, 100), the path's end point.
The CSS twin above (`offset-path` with `offset-distance` from 0% to
100%) ended at (389, 99) with the same path, and with reduce sat at
the end, because the default CSS puts it there.

MorphSVG morphs one path into another even with a different number of
points; `type: 'rotational'` often reads better than the default for
rotated shapes, and `smooth` or `shapeIndex` repair a poor morph.
[S651]

```js
import { gsap } from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

gsap.registerPlugin(MorphSVGPlugin);

export function morph(from, to) {
  return gsap.to(from, {
    morphSVG: { shape: to, type: 'rotational' },
    duration: 0.8, ease: 'power3.inOut',
  });
}
```

Measured: the triangle path's width went from 100 to 60, the target's
width, and its `d` attribute changed. Depart when the two shapes have
the same command structure: then a CSS `d: path()` transition or
an anime.js path morph may do it with no plugin (neither was run
here). [S637]

Trap: DrawSVG on a path that has a `transform` scale: the stroke width
scales with it. Add `vector-effect: non-scaling-stroke` or draw before
scaling. [judgment]

## Drag, intent and scroll-to

Draggable with InertiaPlugin gives flick-and-glide drag with bounds
and edge resistance. [S654][S655]

```js
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(Draggable, InertiaPlugin);

export function drag(el, area) {
  return Draggable.create(el, {
    type: 'x,y', bounds: area, inertia: true, edgeResistance: 0.8,
  })[0];
}
```

Measured: a drag that ended far outside a 600 by 400 area left the box
inside it (right edge at 602 against the area's 602, bottom inside),
after the inertia settled. Use for a draggable gallery or a sticker
board; depart to native `overflow-x: auto` with scroll snap for a
plain carousel, which is keyboard-accessible for free. Trap: a
draggable element with no keyboard alternative.

Observer reports the direction of wheel, touch or pointer intent
without moving the page. [S652]

```js
import { Observer } from 'gsap/Observer';
import { gsap } from 'gsap';

gsap.registerPlugin(Observer);

export function intent(onNext, onPrev) {
  return Observer.create({
    target: window, type: 'wheel,touch', tolerance: 40,
    preventDefault: false,
    onDown: onNext, onUp: onPrev,
  });
}
```

Measured: one 200 px wheel down fired `onDown` once and one wheel up
fired `onUp` once (tolerance 40, `preventDefault` false). Use it for a
nav that hides on scroll down and shows on scroll up. Do not use it to
take over the wheel for full-page section jumps: that is scroll-
jacking, and the pack's rule is never. [judgment]

ScrollTo scrolls the window or a scroller to an element with an offset
for a fixed header. [S653]

```js
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

export function goTo(target, header = 80) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return gsap.to(window, {
    scrollTo: { y: target, offsetY: header, autoKill: true },
    duration: calm ? 0 : 1, ease: 'power2.inOut',
  });
}
```

Measured: scrolling to `#two` with an 80 px offset ended at 2,000 px,
80 px above the section's top (2,080), and with reduce the duration
was 0. `autoKill` stops the tween if the visitor scrolls. Open twin:
`scroll-padding-top` on the root with a native anchor and
`scroll-behavior: smooth` in the no-preference query. Move focus to the
target ([smooth scroll](smooth-scroll.md)).

CustomEase turns a cubic-bezier string or an SVG path into a named ease.
Run: `'0.22, 1, 0.36, 1'` (the pack's strong ease-out) sampled 0.40 at
10%, 0.96 at 50% and 1 at the end; a hand-drawn curve that overshoots
sampled 1.04 at 30%. Use it to share one curve between GSAP and CSS.
(The CustomEase docs page did not load for this unit; the behaviour is
from the run.)

CustomEase and the snippet's eases need no plugin in CSS: write
`cubic-bezier()` or `linear()` ([timing and easing](timing-easing.md)).

ScrollSmoother: a transform-based smooth scroller with `data-speed` and
`data-lag` for parallax and lag. It needs a wrapper and a content div
and moves the content by transform, so sticky, find-in-page and anchors
behave differently; its docs list `normalizeScroll` for mobile address
bars. [S656] Verdict: do not use; native scroll stays
([smooth scroll](smooth-scroll.md)), and 4dx keeps GSAP out.
[docs only, not run here]

## Fits and does not fit

Fits: Reading a reference site; one job per plugin on a client site that holds
  GSAP (a drawn line, a flick-and-glide card, scroll intent).
Does not fit: A job CSS does (dash offset, offset-path); a page whose plugin
  weight (up to 15 KB) buys one small effect; ScrollSmoother anywhere.
Fallback when it does not fit: the CSS twin. Name why this choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- A plugin registered but never used: its weight ships for nothing.
- Two scroll engines (ScrollSmoother and another). One: native.
- Draw, morph or ride tweens that run with no reduced-motion branch.
