# Open twins: Motion and sticky pins for the GSAP effects

Use when you need the effect of a GSAP scroll reveal or pinned story
without GSAP (LEDGER 4dx), or when a client asks why the agency does
not ship GSAP. Pairs with [GSAP core](gsap-core.md) and the
older [GSAP to open map](../../frameworks/gsap-to-open-map.md), which names the
twins; this file holds the built and measured code.

Decision rule: the lightest tool that holds the effect. CSS first
([CSS scroll and View Transitions](css-scroll-vt.md)), then
Motion for scripted timelines and scroll-linked values, then a
GSAP-free pin made of `position: sticky`.

Verified: 2026-12-13. Run in Chromium 158 with Playwright, motion
allowed and reduced; no console error in any run.

## Motion, what it is and what it costs

Motion (the `motion` package, MIT, 15.0.2, modified 2026-12-08) gives
`animate`, `stagger`, `scroll` and `inView`. Its `scroll()` links an
animation or a callback to scroll progress, on the window or a
container, with offsets. [S610][S607][S636]

Bundled whole and gzipped: `animate` 29.7 KB; `animate` plus
`scroll` 32.4 KB. GSAP core plus ScrollTrigger measured 44.5 KB. The
saving is real but small: the choice is by feature and licence, not
by weight. [judgment]

## Reveal, Motion version

Decision rule: a scripted reveal only when CSS `animation-timeline`
cannot do it (a stagger across a list, a sequence with a callback).
Check reduced motion before starting, not after.

Default: the same CSS start state as the GSAP reveal
([GSAP core](gsap-core.md) "Reveal that survives reduced
motion"), then:

```js
import { animate, stagger } from 'motion';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (!calm.matches) {
  animate('[data-reveal]',
    { opacity: [0, 1], transform: ['translateY(24px)', 'none'] },
    { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: stagger(0.08) });
}
```

Measured: with motion allowed, the three items were mid-fade at the
first read and at opacity 1 after 1.5 s; with reduce, opacity 1 at
the first read and the animation never started.

Depart when: the stagger is long (more than six items at 80 ms is
half a second of waiting); cap the total at 400 ms by shrinking the
step. Trap: the easing array `[0.22, 1, 0.36, 1]` is a cubic-bezier
(a strong ease-out); the string `'ease-out'` is weaker and reads as
sluggish at the same duration. [S632]

## Pinned story without GSAP

Decision rule: a tall wrapper, a `position: sticky` child, and
`scroll()` mapped to the wrapper. No pin spacer, no script
measuring: the browser pins. Keyboard and find-in-page work because
the page is ordinary scroll.

The wrapper is 400 vh tall, so the story has 300 vh of travel (the
sticky child fills one screen).

```js
import { animate, scroll } from 'motion';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wrap = document.querySelector('.story-wrap');
if (!calm.matches && wrap) {
  scroll(animate('.story .bar', { scaleX: [0, 1] }, { ease: 'linear' }),
    { target: wrap, offset: ['start start', 'end end'] });
  scroll(animate('.story .a', { opacity: [1, 0] }, { ease: 'linear' }),
    { target: wrap, offset: ['start start', '50% end'] });
}
```

The markup is a `.story-wrap` holding one `.story` section with
`position: sticky; top: 0; height: 100vh`, and the beats inside it.

Measured: six wheel steps of 450 px moved the bar's scale from 0.208
to 1 in step with scroll (450 of 2160 px of travel is 0.208), the
first beat faded out by the second step, and the frame rate held at
60 with no error. Under reduce the script did not run; both beats
showed stacked and the bar was full width, because the CSS default
is the end state. That is the right fallback.

Depart when: a beat needs another beat's progress (a sequence of
overlapping tweens with labels). A timeline with labels is where
GSAP earns its place; a second `scroll()` per beat, as above, is
fine to about four beats. Trap: two `scroll()` calls on one wrapper
with different offsets is the Motion way to stagger beats; do not
read `scrollY` yourself in a scroll listener.

## Sideways story without GSAP

A tall wrapper, a sticky child and `scroll()` mapped to the track's
travel give the sideways section of award sites with no pin library.
The CSS stacks the panels by default and turns them into a row only on
wide screens without reduced motion; the script does the same test.
The CSS and a measured run are in [scroll recipes](
scroll-recipes.md) "Sideways scroll with snap".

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

Measured: scroll positions of 500 to 3,500 px (500 px steps) moved the
track by the same amounts to -3,840 px at 4,000 px (the page was
5,280 px tall); with reduce the panels stacked, page height 3,600 px,
nothing clipped; at a 390 px phone width the page was 4,000 px tall
with no sideways overflow. The frame rate held at 60.

## Twin map, by effect

- Timeline and stagger: Motion `animate`, `stagger`. Built here.
- Scroll reveal: CSS `animation-timeline: view()`. Built in the CSS
  file.
- Pin and scrub: sticky wrapper plus `scroll()`. Built here.
- SplitText: the Arabic-safe splitter in
  [type motion](type-and-arabic.md). Built there.
- Draw, ride and morph: CSS dash offset and `offset-path`, built in
  [GSAP plugins](gsap-plugins.md); snap and batch reveals are in
  [scroll recipes](scroll-recipes.md).
- Flip: View Transitions for cross-page and same-page moves, or
  Motion `layout` in React. View transitions built in the CSS file;
  Motion `layout` [docs only, not run here].
- Smooth scroll: Lenis, in [smooth scroll](smooth-scroll.md).
- Cursor followers: `pointermove` and a CSS transform, in
  [cursor and hover](cursor-micro.md).

anime.js is a second open option for SVG morph and path draw; the
registry lists 5.0.1 as latest and 4.5.0 is the version the stack
pins until a build tests the new one. [S607][S637] Not run in this
unit.

## Fits and does not fit

Fits: Any new build under 4dx; list staggers; a sticky-pinned story of up to
  about four beats.
Does not fit: Overlapping beats that need labels and shared progress; a client
  site already built on GSAP (leave it).
Fallback when it does not fit: GSAP only if the client holds it. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- A scripted scroll listener that reads layout on every event. Use
  `scroll()` or a CSS timeline.
- Both Lenis and a CSS `scroll()` timeline assumed to conflict: they
  do not. Lenis writes the native scroll position, so CSS timelines
  follow it (checked: bar scale rose 0.21 to 1.0 over five wheel
  steps with Lenis running). [S608]
