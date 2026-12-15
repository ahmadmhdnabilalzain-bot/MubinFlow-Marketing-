# Motion choreography: entrance, pin and scrub, hand-off

Verified: 2026-12-14

## Technique

CSS scroll-driven timelines first, Motion for what CSS cannot do, an
IntersectionObserver fallback where `animation-timeline` is missing,
all wrapped in `prefers-reduced-motion: no-preference`. No GSAP (see
../../frameworks/gsap-to-open-map.md).

## Evidence [S39115]

- Pebble Life has 4 elements with a scroll `animation-timeline` and a
  sticky scroller; Netlify has 2. Pitch, Appwrite, Stripe Press and
  MORAL show none on the home page (JS or no scroll motion): most
  showcase pages are quiet. MORAL loads GSAP; Pitch is built in Framer.
- Pinned scrollers use `position: sticky` (Pebble top 80, MORAL
  top 60 to 90, Stripe Press header top 40).

## Entrance

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: rise linear both; animation-timeline: view();
      animation-range: entry 5% entry 55%; }
    .reveal:nth-child(2) { animation-range: entry 12% entry 62%; } } }
@keyframes rise { from { opacity: 0; transform: translateY(32px); } }
```
Stagger by shifting the range, not by delay. Fallback: toggle `.in` with
IntersectionObserver (`src/choreo.js`).

## Pin and scrub

```css
.pin-wrap { height: 320vh; view-timeline: --pin block;
  timeline-scope: --pin; }
.pin-stage { position: sticky; top: 52px; height: calc(100vh - 52px); }
.pin-line > span { animation: s1 linear both; animation-timeline: --pin;
  animation-range: contain 0% contain 100%; }
@keyframes s1 { 0%, 24% { opacity: 1; } 34%, 100% { opacity: 0; } }
```
A wrapper taller than the viewport makes `contain 0%` the moment its top
meets the top, `100%` when its bottom meets the bottom: exactly the
pinned span. Budget 100vh of scroll per step.

## Hand-off

The next section enters through a clip-path wipe (see techniques):
`animation-range: entry 0% entry 100%`. The previous section stays put.

## Reduced motion

Static end state, no pinned height:

```css
@media (prefers-reduced-motion: reduce) {
  .pin-wrap { height: auto; }
  .pin-stage { position: static; height: auto; }
  .pin-line > span { position: static; opacity: 1 !important; } }
```
Test with Playwright `reducedMotion: 'reduce'` and take a full-page shot.

## Failure prevented

Reveals that never fire under reduced motion, pins that trap the reader
in 320vh of empty space, motion that depends on a library that failed.

## Phone and RTL

Phone: shorten pins (260vh), `top: 52px`, stage `height: calc(100vh -
52px)`; use `100svh` if the URL bar jumps. RTL: progress bars scale
from `transform-origin: right`; vertical motion needs no change.

## Sources

[S39115] [S39210] `5-choreo.html`, `src/choreo.css`, `src/choreo.js`.
Firefox 159 (27 Oct 2026) shipped `animation-timeline` [S41122];
older browsers still need the fallback, which stays mandatory.
