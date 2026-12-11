# Proof W06: scroll story (Maison Oudara, an invented perfume house)

Scored by the maker; a second reviewer must re-score. Build:
`pnpm --filter @payroll/marketing-proof-scroll build`, then
`... judge`. Date 2026-12-11. Chromium 158, software GL, so frame rates
read as a comparison, not as a phone.

## What was built

- Primitives in `packages/site-runtime/src/scroll-timeline/`:
  `mountScrub` (view timeline), `mountStory` (pin plus beats on a
  `contain` range, publishes `--pin`). Native CSS
  `animation-timeline` first; Motion `scroll()` where it is missing;
  final state when motion is reduced. Tests force each rung.
- Five beats: 1 frame-sequence hero (48 SVG frames drawn in code,
  scrubbed on a canvas), 2 opening line (scrub), 3 the pinned notes
  section (three notes and a level bar), 4 two craft cards (scrub),
  5 call to action.
- English and Arabic from one template (`src/page.ts`, copy in
  `src/copy.ts`); logical CSS only; Cormorant (Latin) and Amiri
  (Arabic), both OFL, copied from node_modules at build, not committed.
- No new dependency except two OFL fonts, pinned:
  `@fontsource/cormorant-garamond` 5.3.1, `@fontsource/amiri` 5.3.1.

## Measured (site-judge, second run after the craft pass)

| run | fps mean | fps p5 | LCP ms | CLS | page MB |
|---|---|---|---|---|---|
| desktop-en | 59.7 | 59.5 | 148 | 0 | 0.08 |
| desktop-ar | 59.8 | 59.9 | 132 | 0.0002 | 0.15 |
| phone-en | 60 | 59.9 | 56 | 0 | 0.08 |
| phone-ar | 60 | 59.9 | 72 | 0.0013 | 0.23 |

Desktop scroll recording: 50 fps line met (59.5 at the 5th
percentile). No sideways scroll. Reduced-motion and no-WebGL forms
pass. Screenshots at 390 and 1440 px, both languages, were looked at
frame by frame.

INP, measured with a PerformanceObserver on `event` entries
(durationThreshold 16) while clicking the call to action and pressing
Tab and Enter, three rounds each:

- desktop, en and ar: click 24 ms, key 16 to 24 ms worst.
- phone width, 4x CPU slowdown: click 40 ms, key 32 ms worst.
- Hover events (pointerover) reached 120 to 168 ms under the 4x
  slowdown, right after a scroll jump. They do not count toward INP
  but show a heavy first frame there (about 60 scrubbed words).

## Changes in the craft pass

- Phone hero: the picture takes the top 64 percent and the words sit
  below it on solid ink, so nothing overlaps the flacon.
- Header: solid, blurred bar, so scrolled text no longer shows under it.
- Motion: the opening line now reveals word by word (native timelines).
- Detail: large numerals on the craft cards (40 days, one by one), in
  Arabic-Indic digits in Arabic.

## Sheet

Score, then evidence:

1. Concept 3: a flacon opens like a room at dusk; scroll is the pour.
2. Craft 3: holds at both sizes; overlaps fixed; desktop copy still
   brushes the petals in the last hero frames.
3. Motion 4: all native view timelines, 60 fps, per-word reveal, one
   pin, no scroll script natively, still and Motion rungs tested.
4. 3D or depth: N/A, layered 2D frames, no 3D asked.
5. Type 3: Cormorant 500 and Amiri 700, one scale.
6. Detail 3: skip link, focus ring, wash driven by `--pin`, numerals.
7. Performance 4: LCP 148 ms worst, CLS 0.0013 worst, INP 40 ms
   worst on click and key, hero image 2 KB, page 0.23 MB.
8. Accessibility 3: reduced-motion form, skip link, focus-visible; no
   screen-reader pass.
9. Arabic 2: real RTL, Amiri; no native reader checked it (4cx).
10. Mobile 3: no sideways scroll; pin shortened to 1.6 screens.

Mean of 9 scored lines: 28 / 9 = 3.11. Mean passes. Lines 7 to 10:
line 9 is 2, so the pass line is still missed, by one point on that
line; it cannot be lifted without a native Arabic reader. Verdict
sought: `hold` (needs an Arabic reader, a screen-reader pass, a real
phone).

## Known weaknesses

- Frames are vector, so the look is flat compared with photography.
- Hover events are slow on a throttled phone after a scroll jump.
- Concept and type are competent, not distinctive; no line is 4 on
  looks alone.
