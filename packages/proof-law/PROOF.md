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
- Signature moment, "the redline" (home page, pinned section, no
  script): a draft clause is struck down phrase by phrase as the page
  scrolls, and the plain sentence settles in. It is the firm's
  principle ("say it once") shown, not told. CSS scroll-driven
  animation on a named view timeline, `@supports` guarded; the default
  state is the finished edit, so reduced motion and older browsers
  read the result (a test pins this). English and Arabic have their
  own clause; the strike runs from the reading side. On phones the
  masthead stops being sticky (it wrapped to 6 to 11 rem) and the
  pin is 200vh.
- The ruling line (article): a brass rule is drawn down the margin
  as the article is read (CSS only).
- Smaller motion: hairline rules draw on entry, a 2 px reading line,
  14 px fades on the Web Animations API (721 bytes of script, the
  only script), page cross-fade by `@view-transition`. Nothing moves
  under reduced motion; content shows without script.
- Tests (63): scale maths, WCAG maths, every text pair (17 pairs, AA
  4.5 for text, 3 for focus ring and control edge), stylesheet rules,
  language and direction, link resolution, build output.

## Measured

site-judge (127.0.0.1, unthrottled, software GL), 4 runs per page:
LCP 60 to 116 ms, CLS 0, 60 fps mean and 59.5 or more at the 5th
percentile (the redline scrolls at 60), no sideways scroll, both
languages, home and article. The judge's byte counts are unreliable
(they swing between runs); page weight below is from the files:
English home 21 KB html + 58 KB font + 0.7 KB script = 80 KB; Arabic
home 22 KB + 58 KB + 94 KB fonts + 0.7 KB = 175 KB. Hero: no image,
text LCP.

Throttled phone profile (`pnpm ... perf`: Chromium CDP, CPU 4x,
1.6 Mbps down, 750 kbps up, 150 ms RTT, 390x844 at 3x, touch), one
run per page:

| page | LCP ms | CLS | worst INP ms |
|---|---|---|---|
| en home | 424 | 0 | 80 |
| en expertise | 424 | 0 | 80 |
| en article | 420 | 0 | 24 |
| ar home | 460 | 0.0019 | 32 |
| ar expertise | 440 | 0.0001 | 16 |
| ar article | 480 | 0.0096 | 32 |

INP is the worst interaction duration (PerformanceObserver `event`,
threshold 16 ms) over in-page clicks, six Tab presses and PageDown.
It is a lab figure on a throttled desktop engine, not a real phone.
Arabic CLS is small but not zero: the Naskh swap moves a line;
fallback size-adjust values are estimates (Georgia and Tahoma are
absent here, so the fallback was never seen).

Reduced-motion form: pass (also checked by eye: redline shows the
finished edit). No-WebGL form: pass (no WebGL used).

## Website sheet (maker's scores; a second reviewer will re-score)

2026-12-11, scorer: maker. Devices: 1440x900 and 390x844; the
phone profile is throttled (see above), the desktop is not.
throttled.

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | 4 | The redline shows the principle on the page (was 3) |
| 2 | Craft | 3 | One grid, hairlines, no stray values; plain, not rich |
| 3 | Motion | 4 | Scroll-driven redline, no script, still form (was 3) |
| 4 | 3D or depth | N/A | none asked |
| 5 | Type | 3 | Newsreader and Naskh matched by role; no opsz axis |
| 6 | Detail | 3 | Hung numerals, bdi, ruling line; no custom marks |
| 7 | Performance | 4 | Throttled LCP 420-480 ms, CLS 0.0096 max, INP 80 max |
| 8 | Accessibility | 3 | Contrast tested; skip link; no screen reader run |
| 9 | Arabic | 2 | Built right to left; no person has read it (stop) |
| 10 | Mobile | 3 | No sideways scroll at 390; 60 fps; single column |

Line 9 was 3 in the first pass; it is 2 because no person read it.
Changes since the first sheet: concept and motion rise on the
redline; performance rises because it is now measured throttled with
INP. Type, craft and detail stay 3: no optical-size axis (the file is
132 KB), no custom marks, no second reading of the Arabic.

- Scored lines 9, mean 3.22 (pass line 3.0, no line under 2).
- Lines 1, 2, 3 each 3 or more: yes. Lines 7 to 10: no (line 9 is 2).
- Stops hit: "Arabic unread" (no person has read the Arabic copy).
- Verdict: `hold`. The stop above fails the pass line until read.
  Needed from a person: a native Arabic reader for line 9 (the
  Arabic copy was written by the maker and is unchecked, per 4cx),
  a screen-reader pass for line 8, and a real-phone run for line 7.
  The mean passes, line 9 does not; whether the redline reaches the
  4eo bar is for the second reviewer to say.
## Where it falls short

- Only one signature moment, on one page; expertise is plain.
- Fallback metrics are estimates and were never seen here.
- Rows and blocks marked for reveal stay hidden in a full-page
  screenshot taken without scrolling; scrolling shows them.
- Dependencies added (all dev, pinned): `@fontsource-variable/newsreader`
  5.3.1 and `@fontsource-variable/noto-naskh-arabic` 5.3.1 (OFL-1.1),
  `playwright-core` 1.63.0 (Apache-2.0, already in the repo), `esbuild`
  0.28.2, `tsx` 4.23.15, `@types/node` 22.20.7. `site-runtime` is not
  used: its reveal pulls in Motion (81 KB); a 721-byte reveal replaced
  it.

## Round 48 (RES1): machine checks only

Date 2026-12-11. Nothing in the site was changed. Arabic check:
`packages/arabic-check` (OCR data fetched with `pnpm --filter
./packages/arabic-check data`), run on every Arabic page served from
127.0.0.1 by `checks/run.mjs`. Results and crops are in
`checks/arabic/`. Site-judge was run again (`--no-video --ar-path
/ar`); its numbers are in `checks/judge/pack.json`.

### Machine Arabic check

| page | verdict | words unread | errors | in `checks/` |
|---|---|---|---|---|
| expertise | unsure | 13 | none | `arabic/expertise` |
| home | failed | 20 | none | `arabic/home` |
| insights-supply-agreements | failed | 16 | none | `arabic/insights-…` |

Errors and large-size failures:

- home: failed on read-back at 32 px or more: `يسلّم المورّد البضاعة في تاريخ
  التسليم.`
- insights-supply-agreements: failed on read-back at 32 px or more: `البند
  الذي لم يناقشه أحد هو سيُتنازع عليه.`

How to read it (the tool's own verdicts stand; these are limits, not
excuses):

- Every page reports the skip link ("skip to content") as unread at
  14 to 20 px: it is off screen until focused, so its screenshot is
  clipped. Many large-size failures are crops where the text was
  clipped, mid-animation or not yet painted (some crops are blank), so
  OCR had little to read. Whether any of these is a real defect is
  not settled by this run.
- The tool takes at most 40 Arabic blocks per page; longer pages are
  only partly covered.
- OCR counts vary between runs (the same page gave 81, 88 and 89
  findings).
- The tool crashes on Arabic inside inline SVG (`innerText` is absent
  on SVG elements). `checks/run.mjs` serves the HTML with a one-line
  shim for that; nothing else is changed.

### Site-judge, re-run

| run | fps mean | fps p5 | LCP ms | CLS | page MB | INP ms |
|---|---|---|---|---|---|---|
| desktop-en | 60 | 59.9 | 72 | 0 | 0.08 | 16 |
| desktop-ar | 60 | 59.5 | 72 | 0 | 0.12 | 16 |
| phone-en | 60 | 59.9 | 60 | 0 | 0.02 | 32 |
| phone-ar | 60 | 59.5 | 60 | 0 | 0.08 | 24 |
| phone-en-throttled | | | 432 | 0 | 0.08 | 32 |
| phone-ar-throttled | | | 492 | 0.0002 | 0.18 | 40 |

Phone runs have no frame rate in the judge's own output (shown n/a).
Within run-to-run noise of the numbers above in this file; no
measure moved enough to re-score lines 1 to 8 or 10.

### Line 9 (Arabic), re-scored

The machine half now exists and did not pass: no page of this site is
`passed` on every check apart from those marked passed in the table.
The reader panel half is not run (no model key, 4eg). Line 9 needs
both (website standard), so it stays below 3: score stays 2, capped.
Mean and verdict are unchanged.
