# Proof WP5: law firm site, type and Arabic (matrix W13, W16)

An invented commercial law firm in Abu Dhabi ("Harbour Wynne
Advocates"; no real brand, person or client). Three pages (home,
expertise, one article) in English and Arabic from one source.

Run: `pnpm --filter @payroll/marketing-proof-law build`, `test`,
`typecheck`, `judge`. Output goes to `dist/` and to
`.cache/proof-law` at the repo root; neither is in git.

## What was built

- Type and grid from two numbers (`src/scale.ts`): base 18 px and
  ratio 1.25 give the scale (steps -2 to 6), the 12-column grid, the
  one-unit gutter and the page margin (ratio squared units).
- Two faces, both OFL, loaded from the build (no downloaded media is
  committed; the font files are copied from the pinned packages at
  build time): Newsreader (Latin) and Noto Naskh Arabic. Weights are
  matched by role: body 400, light lede 300 (Arabic 400), heading 500
  (Arabic 600, its strokes are thinner). Arabic runs 1.1 times larger
  with leading 1.85 against 1.55. Digits are Western throughout and
  come from Newsreader inside Arabic text. Subset woff2, swap, and a
  size-adjusted fallback for each face.
- Arabic as a first language: `dir="rtl"`, logical CSS only (a test
  fails on any left or right outside transform-origin), mirrored
  arrows, `bdi` around the phone, email and reference number, separate
  URLs under `/ar/`, hreflang pairs. `?lang=ar` on any page switches
  to the other URL (the judge's switch).
- Motion: a hairline rule draws as it enters and a 2 px reading line
  tracks the article (both CSS scroll-driven, `@supports` guarded),
  14 px fades on the Web Animations API (721 bytes of script), page
  cross-fade by `@view-transition`. Nothing moves under reduced
  motion; the content shows without script.
- Tests (60): scale maths, WCAG maths, every text pair (17 pairs, AA
  4.5 for text, 3 for focus ring and control edge), stylesheet rules,
  language and direction, link resolution, build output.

## Measured (site-judge, 127.0.0.1, unthrottled, software GL)

| page | run | LCP ms | CLS | KB | sideways | fps |
|---|---|---|---|---|---|---|
| home | desktop en / ar | 88 / 80 | 0 / 0 | 70 / 110 | no | 60 |
| home | phone en / ar | 60 / 68 | 0 / 0 | 70 / 110 | no | 60 |
| article | desktop en / ar | 80 / 80 | 0 / 0 | 70 / 110 | no | 60 |
| article | phone en / ar | 76 / 116 | 0 / 0 | 70 / 110 | no | 60 |

Reduced-motion form: pass. No-WebGL form: pass (there is no WebGL).
Hero: no image, text LCP. Fonts: Latin 58 KB, Arabic 94 KB. INP was
not measured (the judge does not record it). The judge does not
throttle, so LCP is a floor, not a phone-on-4G figure.

## Website sheet (maker's scores; a second reviewer will re-score)

Page: site root and `insights/supply-agreements.html`, built
2026-12-11, scorer: maker. Devices: 1440x900 and 390x844, not
throttled.

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | 3 | "Law written to be read": brevity, dated advice |
| 2 | Craft | 3 | One grid, hairlines, no stray values; plain, not rich |
| 3 | Motion | 3 | Quiet and exact; little of it, no signature moment |
| 4 | 3D or depth | N/A | none asked |
| 5 | Type | 3 | Newsreader and Naskh matched by role; no opsz axis |
| 6 | Detail | 3 | Hung numerals, bdi, mirrored arrows; no custom marks |
| 7 | Performance | 3 | LCP 60-116 ms, CLS 0, 110 KB; unthrottled, no INP |
| 8 | Accessibility | 3 | Contrast tested; skip link; no screen reader run |
| 9 | Arabic | 3 | Mirrored, own scale and leading; reader: none yet |
| 10 | Mobile | 3 | No sideways scroll at 390; 60 fps; single column |

- Scored lines 9, mean 3.0 (pass line 3.0, no line under 2).
- Lines 1, 2, 3 each 3 or more: yes. Lines 7 to 10 each 3 or more: yes.
- Stops hit: none found by the maker.
- Verdict: `hold`. Needed from a person: a native Arabic reader for
  line 9 (the Arabic copy was written by the maker and is unchecked,
  per 4cx), a screen-reader pass for line 8, and a throttled phone run
  for line 7. The pass line is met on the numbers, with no margin: no
  line scores above 3, so this is a competent proof, not a standout
  one.

## Where it falls short

- The brief's "better than Lovable, Figma and Wix" bar (4eo) is not
  shown: this is a restrained build with no signature interaction.
- Fallback metrics (`size-adjust` and overrides) are estimates;
  Georgia and Tahoma are absent in this container, so the fallback
  was not seen, and CLS 0 reflects loading from localhost.
- Rows and blocks marked for reveal stay hidden in a full-page
  screenshot taken without scrolling; scrolling shows them.
- Dependencies added (all dev, pinned): `@fontsource-variable/newsreader`
  5.3.1 and `@fontsource-variable/noto-naskh-arabic` 5.3.1 (OFL-1.1),
  `playwright-core` 1.63.0 (Apache-2.0, already in the repo), `esbuild`
  0.28.2, `tsx` 4.23.15, `@types/node` 22.20.7. `site-runtime` is not
  used: its reveal pulls in Motion (81 KB); a 721-byte reveal replaced
  it.
