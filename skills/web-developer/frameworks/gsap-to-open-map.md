# GSAP to open tools: the map by technique

Use when a reference site, a designer or a client asks for an effect
known as a GSAP effect, or when you inspect a client's site that
already uses GSAP. The owner's rule: GSAP stays out of our product;
every effect has a named open equivalent of the same quality.

Verified: 2026-12-11

## Why GSAP is out, and when it stays

- GSAP's pricing page says it is free for all users thanks to Webflow's
  support. [S213] Its licence page, read the same day, lists permitted
  uses on any site, bars tools that let people build animations with
  no code and compete with Webflow, and lets the licensor end the
  licence at its discretion. [S214] The terms can change; the owner
  chose to keep it out of what we ship. [judgment]
- A client's site that already runs GSAP keeps it, under the client's
  own licence, until we rebuild it; a rebuild moves it to the open
  tools here (owner's rule, LEDGER 4dx and 4ep). Before that, do not
  rip it out unasked and do not add new GSAP features to it; new work
  on that site uses the open tools here and runs beside it only if the
  page weight allows. Record in the build file that the client holds
  the GSAP licence. [judgment]
- Never copy a named site's code, design or assets. This map is for
  technique only.

## The map

- Timeline, tweens, stagger: Motion `animate` and sequences, or the
  anime.js 4 timeline.
- ScrollTrigger reveal or scrub: CSS `animation-timeline: view()` or
  `scroll()`; Motion `scroll()`.
- ScrollTrigger pin: `position: sticky` in a tall wrapper, with a
  scroll timeline on the child.
- ScrollTrigger snap: CSS `scroll-snap-type`, proximity first.
- ScrollSmoother, smooth scroll: Lenis, only on camera-led 3D pages.
- SplitText (lines, words, characters): our Arabic-safe splitter
  (below).
- Flip (layout move): View Transitions, or Motion `layout`.
- MorphSVG: anime.js 4 SVG morph; CSS `d: path()` for simple shapes.
- DrawSVG: `stroke-dashoffset` in CSS, or anime.js SVG draw.
- MotionPath: CSS `offset-path`, or anime.js path motion.
- Draggable and Inertia: Motion drag with inertia.
- Observer (wheel and touch intent): native pointer events and
  `IntersectionObserver`.
- Camera and object sequencing: Theatre.js core timeline, or R3F with
  Motion values.
- Page transition choreography: View Transitions; Barba or Swup only
  to keep a scene alive across pages.
- Text scramble and counters: a small function on
  `requestAnimationFrame`.

Each line is an equivalent technique, not a drop-in API: rebuild the
effect, then judge it against the reference for feel and timing.
[judgment]

## Pinning without GSAP

Two ways, in order. First, a tall wrapper (for example 300 vh) with a
`position: sticky; top: 0` child and a scroll timeline mapped to the
wrapper's progress: no script, works with the keyboard. Second, for a
sequence that needs frame control, write progress into one CSS custom
property from a scroll listener on `requestAnimationFrame` and let CSS
read it. Under reduced motion, render the stills in order.

## Our Arabic-safe text splitter

Splitting by character breaks Arabic: joined letters change shape by
position, so a letter moved on its own is drawn wrong. Rules:

1. Split Arabic by **word** only, never by letter or glyph. Each word
   is one `<span>` with `display: inline-block`; no space between
   spans is removed. [judgment]
2. Keep `dir="rtl"` on the container; animate with `translate` on the
   logical axis (use `inset-inline` and `transform` that flips with a
   `--dir` custom property of 1 or -1).
3. Latin may be split by character or line; test a mixed line.
4. Keep the full text in an `aria-label` on the parent and mark the
   spans `aria-hidden="true"`, so a reader hears one sentence.
5. Never use `letter-spacing` on Arabic; it breaks the joins.
6. Done when the machine Arabic check compares the animated Arabic
   with the static line and the letters join the same way (see the
   [bilingual pages](../playbooks/bilingual-rtl-pages.md) for the words).

## Failure modes

- Two animation engines on one page because the effect came from a
  tutorial. Catch: one library per page.
- A pinned section with no keyboard path. Catch: tab through it.
- A scrub that plays on a phone at 20 frames a second. Catch: the
  throttled run; swap scrub for a one-shot reveal.

## Choosing

- **Leave a client's GSAP in place, or rebuild**: leave it until a
  rebuild is on the plan; never add new GSAP features. A rebuild moves
  the effects to the open tools in the map.
- **Pick the open tool by the effect**: scroll-linked CSS timelines for
  reveals and progress; Motion for sequences and springs; Lenis only
  where smooth scroll is part of the idea; our splitter for Arabic-safe
  text. If nothing in the map matches, the effect is probably not
  worth its frame budget. [judgment]
- **Pin with `position: sticky`, or a library pin**: sticky for any
  single-section pin; a library pin only when a timeline must hold
  several sections, with a reduced-motion fallback.
- **Does not fit**: copying a named site's code or assets. Technique
  only.
- **Trap**: swapping the library and keeping the same motion budget.
  Re-measure INP and scroll cost after the swap.
