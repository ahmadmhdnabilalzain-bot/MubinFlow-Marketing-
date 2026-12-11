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

## Measured (site-judge)

| run | fps mean | fps p5 | LCP ms | CLS | page MB |
|---|---|---|---|---|---|
| desktop-en | 60 | 59.5 | 152 | 0 | 0.16 |
| desktop-ar | 59.7 | 59.5 | 96 | 0.0002 | 0.25 |
| phone-en | 60 | 59.9 | 56 | 0 | 0.18 |
| phone-ar | 60 | 59.9 | 52 | 0.0014 | 0.24 |

Desktop scroll recording: 50 fps line met (59.5 at the 5th
percentile). No sideways scroll. Reduced-motion and no-WebGL forms
pass. INP not measured (no input test was run).

## Sheet

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | 3 | A flacon opens like a room at dusk; scroll is the pour |
| 2 | Craft | 3 | Layout holds at both sizes; hero copy overlaps the flacon on phone |
| 3 | Motion | 3 | All native view timelines; one pin; no scroll script in native mode |
| 4 | 3D or depth | N/A | Layered 2D frames, no 3D asked |
| 5 | Type | 3 | Cormorant 500 and Amiri 700; one scale |
| 6 | Detail | 3 | Skip link, focus ring, wash driven by `--pin` |
| 7 | Performance | 3 | LCP 152 ms worst, CLS 0.0014 worst, hero 2 KB, page 0.25 MB; INP not measured |
| 8 | Accessibility | 3 | Reduced-motion form, skip link, focus-visible; no screen-reader pass |
| 9 | Arabic | 2 | Real RTL, Amiri; no native reader checked it (4cx) |
| 10 | Mobile | 3 | No sideways scroll; pin shortened to 1.6 screens |

Mean of 9 scored lines: 26 / 9 = 2.89. Pass line 3.0 missed by 0.11,
because line 9 is 2: the Arabic has not been read by a native reader,
so it cannot score higher. Lines 7 to 10: line 9 under 3. Verdict
sought: `hold` (needs an Arabic reader and a real phone).

## Known weaknesses

- Phone hero text sits over the flacon.
- Header bar overlaps the story line while it scrolls under it.
- Frames are vector, so the look is flat compared with photography.
