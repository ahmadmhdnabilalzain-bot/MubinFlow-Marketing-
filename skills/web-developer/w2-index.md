# Motion, scroll and transitions: the W2 index

Use when a site needs motion beyond a fade: a scroll story, smooth
scroll, a page transition, animated type (English or Arabic), Rive or
Lottie, a custom cursor, or when a duration or an ease must be set.
This is the entry to the unit; read the file for the job, not all of
them.

Verified: 2026-12-13. Every code pattern in these files was built and
run in a small page under the agent's scratchpad, opened with
Playwright and Chromium 158 (screenshots at device scale factor 1,
console checked, frame rate timed with `requestAnimationFrame`, motion
allowed and reduced). Each file says what was measured.

## By job

- A reveal, a pin, a Flip, a licence question about GSAP:
  [GSAP core](library/w2/gsap-core.md).
- Draw, ride, morph, drag, intent, scroll-to, CustomEase:
  [GSAP plugins](library/w2/gsap-plugins.md).
- Sideways scroll, snap, batch reveals:
  [scroll recipes](library/w2/scroll-recipes.md).
- An object that turns as the visitor scrolls, drawn on a canvas:
  [scroll-scrubbed image sequence](library/w2/scroll-sequence.md).
- The same effects without GSAP, with Motion and a sticky pin:
  [open twins](library/w2/open-twins.md).
- Smooth scroll, anchors, Lenis limits, reduced motion:
  [smooth scroll](library/w2/smooth-scroll.md).
- CSS scroll timelines, view transitions on one page and between
  pages, direction-aware transitions:
  [CSS and View Transitions](library/w2/css-scroll-vt.md).
- Astro, Next.js, SvelteKit, router libraries, a scene that stays:
  [page transitions](library/w2/page-transitions.md).
- Split text, Arabic shaping, right to left, type reveals:
  [type motion](library/w2/type-and-arabic.md).
- Rive or Lottie, their weight and how to mount them:
  [Rive and Lottie](library/w2/rive-lottie.md).
- Cursor, hover, press, magnetic buttons:
  [cursor and micro-interactions](library/w2/cursor-micro.md).
- Durations, curves, springs, stagger, a review method:
  [timing and easing](library/w2/timing-easing.md).

## Playbooks, brief to launch

- A landing page that tells a story as it scrolls:
  [story-scroll landing](library/w2/playbook-story-scroll.md).
- A portfolio or case-study site with page transitions:
  [case study with transitions](library/w2/playbook-case-study.md).

## Reference and tools

- Libraries with licence, last activity and verdict:
  [open-source libraries](library/w2/repos-w2.md).
- The motion audit script, `scripts/motion-audit.mjs`, with its test
  `scripts/motion-audit.test.mjs`: run it over the page's CSS and JS
  before sign-off (`node skills/web-developer/scripts/motion-audit.mjs
  page.css page.js`).
- Sources S600 to S658 are in [sources](sources.md).
- Earlier files this unit extends, by reference:
[open motion stack](frameworks/open-motion-stack.md),
[GSAP to open map](frameworks/gsap-to-open-map.md),
[motion and micro-interaction
  design](frameworks/motion-design.md),
[scene fallbacks and RTL](frameworks/scene-fallbacks-and-rtl.md),
[scroll and frame budgets](frameworks/scroll-and-frame-budgets.md).

## Corrections to earlier files (not made here)

- The [open motion stack](frameworks/open-motion-stack.md) says Lenis
  turning off under reduced motion is unverified. The 1.3.30 README
  says it is on by default (`respectReducedMotion`).
- The same file lists the support of CSS scroll-driven animations as
  Chrome 115, Firefox 159 and Safari 26. MDN now marks
  `animation-timeline` Baseline 2026, newly available.
- [GSAP to open map](frameworks/gsap-to-open-map.md) says the GSAP
  licence lets the licensor end it at its discretion: it can, if the
  terms are broken, and the licence also lets a user keep earlier
  versions; see [GSAP core](library/w2/gsap-core.md).
