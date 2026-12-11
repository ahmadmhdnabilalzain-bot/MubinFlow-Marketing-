# Proof: Ember & Ghaf, a specialty coffee roaster (matrix W07, W14)

Round 41, unit WP4. An invented business (no real brand, person or
client). Three pages (home, menu, visit) in English and Arabic from
one source (`src/content.ts`), plus a bilingual 404. Scored by the
maker; a second reviewer re-scores (website standard, "Who scores").

Build and look:

    pnpm --filter ./packages/proof-cafe build
    P="$PWD/packages/proof-cafe"
    pnpm --filter ./packages/site-judge judge \
      "$P/dist" --out "$P/.cache/judge"
    pnpm --filter ./packages/proof-cafe exec tsx scripts/throttled.ts

## What it is

- **The idea.** One thing to look at: the bag, lit by your pointer.
  Ember (the roast) and ghaf (the desert tree) are the name and the
  two colours. The rest of the site is quiet around it.
- **Interactive 3D (W07).** A stand-up pouch modelled in code
  (`src/bag-model.ts`, about 4,000 vertices), written to a GLB by
  `src/glb.ts` (169 KB, budget 1.5 MB, refused before parsing if
  over), loaded with Three.js, mounted with the runtime's
  `mountBlock`. A lamp follows the pointer; the bag leans towards it,
  sways at rest and turns as the page scrolls. Label and kraft paper
  are painted on canvases at load, so no image file ships. The
  poster (SVG, same numbers as the model) is in the HTML and is the
  first paint.
- **Forms (W14).** full, phone (touch or under 700 px), still
  (reduced motion: one calm frame, no loop), static (no WebGL, data
  saver, low memory: the poster stays and Three.js never loads).
  Each is tested in a real browser.
- **Adaptive resolution.** If frames run slower than 50 a second the
  hero lowers its pixel ratio a step (floor 0.55, never back up). On
  a real GPU it does not trigger. Under the judge's software GL it
  settled at 0.72 to 0.85 of the display ratio.
- **Type.** Fraunces (display) and Inter (text); in Arabic, Noto Kufi
  Arabic and Noto Sans Arabic with their own Latin digits, so the
  numbers match the script. Weights matched (640 and 400 to 700).
  All four are OFL variable fonts from `@fontsource-variable`, copied
  from node_modules into the build; the largest file is 166 KB.
- **Page changes.** Cross-document View Transitions (CSS only, no
  script) from the runtime's `pageTransitionCss`, sliding towards the
  end edge: right in English, left in Arabic.
- **Rest of the page.** Reveals on scroll and counters on the three
  figures (runtime), smooth scroll on desktop only, a menu filter
  (real buttons with `aria-pressed`), a drawn map, a 404.

## Numbers

Site-judge (software GL, desktop 1440 by 900, phone 390 by 844, home
page, video on). Throttled phone: 390 by 844, CPU 4x, 1.6 Mbps down,
150 ms round trip, own script `scripts/throttled.ts` (INP from
PerformanceObserver `event`, durationThreshold 16, after a key press,
a Tab and a click).

| run | fps mean | fps p5 | LCP ms | CLS | page KB |
|---|---|---|---|---|---|
| desktop en | 55.7 | 30 | 124 | 0.0001 | 1160 |
| desktop ar | 55.8 | 30 | 128 | 0.0058 | 1290 |
| phone en | 57.1 | 59.5 | 56 | 0 | 1210 |
| phone ar | 57.7 | 59.5 | 104 | 0 | 1190 |

Desktop scroll recording: 55.7 and 55.8 frames a second against the
45 asked for. Idle, hero in view: 58 to 60 frames a second. The p5 of
30 on desktop is the first frames while Three.js loads.

Throttled phone profile, every page:

| page | LCP ms | CLS | INP ms |
|---|---|---|---|
| home en | 388 | 0.030 | 16 |
| menu en | 404 | 0 | 16 |
| visit en | 384 | 0 | 24 |
| home ar | 448 | 0.046 | 40 |
| menu ar | 464 | 0.009 | 16 |
| visit ar | 444 | 0.009 | 16 |

Budgets (bytes from `dist/`, gzip -9 for the wire figure):

- First load, English home: HTML 14 KB, client script 15 KB plus a
  105 KB shared chunk (gzip 40 KB), fonts 85 KB. About 0.22 MB.
- Lazy scene (written budget: 1.1 MB raw, 0.35 MB gzip): Three.js
  743 KB, GLTFLoader 47 KB, hero 5 KB, bag.glb 169 KB. Raw 0.96 MB,
  gzip 0.29 MB. Loads after the page `load` event and only when the
  form is not static.
- Model: 169 KB against 1.5 MB (phone 800 KB).

## The sheet (maker, website sheet)

Scorer: maker (not independent). Build: `dist/` from this commit.
Devices: desktop 1440 by 900, phone 390 by 844, throttled profile.

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | 3 | the bag, lit by the pointer |
| 2 | Craft | 3 | holds; no gallery-level set piece |
| 3 | Motion | 3 | light, scroll turn, reveals, slides |
| 4 | 3D or depth | 3 | Three.js, code-made GLB, 4 forms |
| 5 | Type | 3 | Fraunces, Inter; Kufi, Sans Arabic |
| 6 | Detail | 3 | 404 in both, filter, focus, map |
| 7 | Performance | 4 | below; wire figures |
| 8 | Accessibility | 3 | below; no screen reader |
| 9 | Arabic | 2 | capped: no person read it; stop |
| 10 | Mobile | 3 | no sideways; targets 44 px; budget |

Line 3 note: one scene and no scroll story; a reviewer may say 2.

Line 7 (measured, throttled phone): LCP 0.39 to 0.46 s (limit 2.5 s),
INP 16 to 40 ms (200 ms), CLS 0.046 at worst (0.1), hero 0.96 MB raw
and 0.29 MB on the wire (1 MB), first load 0.22 MB (3 MB), lazy scene
on its own written budget. A 4 is defended on the wire figures. On
raw bytes the hero is 4 percent under the limit, which a reviewer may
read as "no room"; then the line is 3.

Line 8 (checks run): ten text pairs from the palette tested against
WCAG AA (`tests/contrast.test.ts`); one h1, one main, a skip link,
labelled nav and a text alternative for the poster and the map on all
six pages; the canvas is `aria-hidden` and the poster carries the
label; reduced motion gives the still form, no reveals and no page
slide; keyboard path home, menu, visit, language switch and filter
buttons, with a visible focus ring; every control 44 px or more on a
phone. Not checked: a screen-reader pass, a full WCAG 2.2 audit with
an external tool, focus order beyond the pages listed.

Line 9: the Arabic is DOM text, shaped, in a loaded face, mirrored
(`dir="rtl"`, logical CSS only, tested: no left or right property in
the sheet), with the page slide, arrows and layout mirrored. The
wording was drafted by the model and no person has read it
(LEDGER 4cx). "Arabic unread" is a hard stop in the standard, so this
line is capped at 2 and the stop applies whatever the rest scores.

Line 10: first screen at 390 holds the headline and the one action;
the bag sits just under it (the stage is the second block on a phone).
Not a composition of its own, so not a 4.

## Totals

- Scored lines: 10. Mean: 3.0 (3+3+3+3+3+3+4+3+2+3 = 30).
- Lines 1, 2, 3 each 3 or more: yes.
- Lines 7, 8, 9, 10 each 3 or more: **no**, line 9 is 2.
- Stops hit: Arabic unread.

## Verdict

`hold`. Everything that can be measured meets the pass line: mean 3.0,
LCP under 2.5 s (0.46 s), CLS under 0.1 (0.046), 45 frames a second on
desktop (55.7). It cannot pass until a person reads every Arabic word;
it is not a pass on a guess. Needs: a native Arabic reader for the six
pages and the 404, and a screen-reader pass on the menu filter.

## Not done, and why

- Screen-reader pass and Arabic read: need a person.
- Real GPU and a real phone: the numbers are software GL. Frame rate
  under software GL is lower than on a phone; read it as a comparison.
- The model is not meshopt-compressed; at 169 KB it did not need it.
- `mountClipReveal` (runtime) never fired for elements clipped to
  `inset(100% 0 0)` in this build: the observer saw no intersection
  for 1.6 s after the card was scrolled to. The page uses the
  runtime's `reveal` instead. Reported to the lead as a runtime defect.

## What the brief got wrong or left open

- `pnpm --filter ... judge` runs in the filtered package's folder, so
  relative `--out` paths land in `packages/site-judge/`. Use absolute
  paths.
- site-judge only loads the index page, so the menu and visit pages
  were looked at by `scripts/pages-shots.ts` and the browser tests.
- `pnpm-lock.yaml` changes with any new workspace package; it is the
  one file outside this folder that this unit touches.
- Dependencies added (all pinned): `@fontsource-variable/fraunces`,
  `inter`, `noto-kufi-arabic`, `noto-sans-arabic` at 5.3.1, fonts
  under OFL-1.1 (dev only, copied into the build). `three` 0.187.0,
  `esbuild`, `playwright-core` and `tsx` are the versions already in
  the workspace. No MIT, ISC, BSD or Apache-2.0 dependency was added.
