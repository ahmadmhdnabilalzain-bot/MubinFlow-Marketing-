# Proof: clinic site from a brief (matrix W01, W24)

An invented dental clinic in Jumeirah, Dubai ("Sadaf Dental"; no real
brand, person or client). Four pages (home, services, doctors, book)
in English and Arabic from one source (`src/content-*.ts`, one
`Bi = { en, ar }` per string), built to plain static HTML.

## Run it

    pnpm --filter @payroll/marketing-proof-clinic build
    pnpm --filter @payroll/marketing-proof-clinic typecheck
    pnpm --filter @payroll/marketing-proof-clinic test

`dist/` and `.judge/` are git-ignored (package `.gitignore`).

## The brief the site was built from

Goal: a visitor books a first visit. One job per page, one primary
action above the fold at 390 and 1440 px, proof near the action,
no dead end. Prices shown as "from" figures; no claim of licence,
certification or regulator acceptance. Arabic is a right-to-left
build (`dir="rtl"`, logical CSS properties), not a mirror of the
English; no native reader has checked the Arabic text (4cx).

## What is built

- Pages: `/`, `/services/`, `/doctors/`, `/book/`, and the same
  under `/ar/`. `?lang=ar` on an English page redirects to its
  Arabic twin (site-judge uses that switch).
- One primary action per page (`data-action="primary"`): "Book a
  visit" on home, services and doctors; "Request this visit" on
  book. Other calls to action (closing band) sit below the fold and
  are styled differently.
- Booking form: name, UAE mobile (05x, +9715x, 009715x, Arabic-Indic
  digits accepted, stored as +9715xxxxxxxx), service, day (today to
  60 days), time window, optional email, consent. States: idle,
  per-field error with a summary and focus on the first error,
  errors clear as fields are fixed, sending (button disabled,
  `aria-busy`), success with a reference, failure that keeps the
  answers with a retry. Nothing is sent. `?simulate=error` and
  `?simulate=error-once` force the failure state; `?slow` lengthens
  the sending state.
- Type: Fraunces 500 (display) and IBM Plex Sans 400/600 (body);
  Arabic in IBM Plex Sans Arabic 400/600. All OFL, copied from
  `@fontsource/*` into `dist/assets/fonts` at build, not committed.
  Fluid type scale and spacing tokens in `src/css/tokens.css`.
- Motion: hero text rise, a slow breathing pearl, and a scroll
  reveal on cards using `animation-timeline: view()` where
  supported. All of it is off under `prefers-reduced-motion`.
- Signature moment (round 41 follow-up): the hero pearl settles in
  and its smile draws itself once (stroke draw, 1.4 s), and on the
  home page the three-step line draws as it scrolls into view
  (`animation-timeline: view()`, mirrored for rtl). No script. Under
  `prefers-reduced-motion`, and where scroll timelines are missing,
  both show their finished state at once.
- No JavaScript outside the booking page (4 KB, bundled by esbuild).

## Checks run

| check | result |
|---|---|
| `tsc --noEmit` | pass |
| vitest (40 tests: 17 validation, 7 form in a browser, 16 one-action) | pass |
| one-action rule: 4 pages x 2 languages x 390 and 1440 px | pass |
| `node tools/check-lines.mjs` | pass |
| site-judge, 4 pages (home, services, doctors, book) | ran |
| throttled phone run, 8 pages (`scripts/measure.ts`) | ran |

The one-action test counts `[data-action=primary]` elements fully
inside the first viewport (exactly 1), checks no other filled button
shows there, the button is at least 44 px tall, no sideways scroll,
and `dir` matches the language.

## Site-judge numbers (software GL, desktop 1440 and phone 390)

| page | LCP ms (4 runs) | CLS (worst) | page KB (worst) | fps mean |
|---|---|---|---|---|
| home | 56 to 76 | 0.0001 | 100 | 60 |
| services | 48 to 64 | 0 | 100 | 60 |
| doctors | 44 to 56 | 0.0001 | 120 | 60 |
| book | 64 to 88 | 0.0001 | 120 | 60 |

Hero payload: no image (the hero is an inline SVG, 1.5 KB). Fonts
are the largest cost: about 46 KB (English) and 92 KB (Arabic).

### Throttled phone run (`scripts/measure.ts`)

Playwright with CDP: 390 by 844 touch, CPU 4x, 1.6 Mbps down,
150 ms round trip. INP: a `PerformanceObserver` on `event` with
`durationThreshold` 16, counting only our own keys, clicks, typing
and a select, not the harness hover during load.

| page | LCP ms | CLS | worst INP ms |
|---|---|---|---|
| / | 704 | 0 | under 16 |
| /services/ | 684 | 0 | under 16 |
| /doctors/ | 660 | 0 | under 16 |
| /book/ | 696 | 0 | 24 |
| /ar/ | 1032 | 0 | under 16 |
| /ar/services/ | 728 | 0 | under 16 |
| /ar/doctors/ | 720 | 0 | under 16 |
| /ar/book/ | 784 | 0 | 40 |

Limits: the site-judge figures above are unthrottled; the table
here is the throttled one. INP is from a scripted run on 4x CPU, not
a real device. Arabic pages measured a CLS of 0.0313 before the
Arabic 600 weight and the digit face were preloaded; it is 0 now.

## Website sheet (maker's scores; a second reviewer will re-score)

Page or site: `packages/proof-clinic/dist`, build 2026-12-11, scorer:
the maker (web-developer worker). Devices: 1440 by 900 and 390 by 844.

Scores 0 to 4; evidence per line.

- 1 Concept, 4: one job per page, one tested primary action; calm,
  unhurried voice.
- 2 Craft, 3: consistent tokens and rhythm; plain by choice, no
  photography.
- 3 Motion, 3: one signature moment (the smile draws, the step line
  draws on scroll), CSS only, 60 fps, finished state under reduced
  motion.
- 4 3D or depth, N/A: none asked.
- 5 Type, 3: Fraunces and Plex Sans; Plex Sans Arabic, matched
  weights.
- 6 Detail, 3: form states, focus rings, bidi-safe numbers, skip link.
- 7 Performance, 4: throttled LCP 660 to 1032 ms, CLS 0, worst INP
  40 ms, 120 KB worst page, no hero image.
- 8 Accessibility, 3: keyboard path and error focus tested; no
  automated scan or screen-reader pass run.
- 9 Arabic, 2: real rtl layout and logical properties, but no person
  has read the text; the standard allows 3 only after a reader
  read every word (corrected from 3 in the first version).
- 10 Mobile, 3: no sideways scroll, 44 px targets, primary action
  and form submit inside 390 by 844.

Changes that moved a score: line 7 from 3 to 4 (throttled run and
INP now measured). Line 3 stays 3: the signature moment strengthens
it but is one quiet effect. Line 9 lowered from 3 to 2.

- Scored lines: 9. Mean: 3.1 (28 over 9 lines; pass line 3.0).
- Lines 1, 2, 3 each 3 or more: yes.
- Lines 7, 8, 9, 10 each 3 or more: no, line 9 is 2.
- Stops hit: "Arabic machine translated or unread". The Arabic is
  unread by any person, so the hard stop applies until a reader
  reads every word.

Verdict: `return`. Cure: a native reader reads every Arabic string
(`src/content-*.ts`, the `ar` side) and the note is recorded; then
line 9 can be re-scored. Still not checked: an automated
accessibility scan and a screen-reader pass (line 8).

## Matrix status

- W01: proof built, one-action test passes at 390 and 1440 px in two
  languages. Concept self-scored 4; waits for the second reviewer.
- W24: one of three briefs (clinic) built. The cafe and law firm
  briefs are other units; no side-by-side against another builder
  was run, so W24 stays not met.

## Dependencies

No new runtime dependency. Dev only: `@fontsource/fraunces`,
`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-sans-arabic`, all
5.3.1 and licensed OFL-1.1 (the fonts' licence, not MIT: the brief
allows OFL fonts), used at build to copy files. `esbuild`,
`playwright-core`, `tsx` and `@types/node` reuse the pins already in
`packages/site-runtime`.

## What the brief got wrong or left open

- site-judge has no throttle and records no INP; `scripts/measure.ts`
  in this package covers both until the judge does.

## Round 51 (PF1)

Fault: on the Arabic doctors page four letters (the initials in the
doctor monograms: ل, ع, م, س) were drawn in DejaVu Sans. The monogram
SVG text named `Georgia,serif`, which is not a loaded face.

Fix: the monogram text takes the page face (`.mono text` in
`src/css/parts.css`: `var(--f-display)`, so IBM Plex Sans Arabic in
Arabic and Fraunces in English). IBM Plex Sans Arabic (OFL 1.1) is
already fetched by the existing asset step and covers all four
letters, so no new font file is needed. Test: `tests/faces.test.ts`
(4 tests, one per Arabic page) asks Chromium which font drew each
element that holds an Arabic letter, SVG text included, and fails if
any is not a loaded face. It failed on two pages before the fix.

`packages/arabic-check` on `/ar/doctors/`, western digits (the
page's own set):

| build | verdict | `face-not-loaded` | other errors |
|---|---|---|---|
| before | failed | 4 (DejaVu Sans) | 0 (see note) |
| after | unsure | 0 | 0 |

The before run used an Arabic-Indic digit brief by mistake, so its
five digit findings are left out; the face finding is the same under
any brief. The 13 remaining findings are warnings: words the OCR did not read
at 17 px (nav, skip link, buttons). The run used the checker with the
inline-SVG text fix (AC2, item 1) applied locally, because the
checker as committed stops on this page.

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
| doctors | failed | 13 | face-not-loaded | `arabic/doctors` |
| home | failed | 18 | none | `arabic/home` |
| services | unsure | 16 | none | `arabic/services` |

Not checked: `/ar/book/`. The tool timed out taking a screenshot of two form
blocks (a label and a hidden error line). Booking-form Arabic is therefore not
covered by the machine check.

Errors and large-size failures:

- doctors: face-not-loaded: no loaded web face draws this text (used: DejaVu
  Sans) (`ل`)
- doctors: face-not-loaded: no loaded web face draws this text (used: DejaVu
  Sans) (`ع`)
- doctors: face-not-loaded: no loaded web face draws this text (used: DejaVu
  Sans) (`م`)
- doctors: face-not-loaded: no loaded web face draws this text (used: DejaVu
  Sans) (`س`)
- doctors: failed on read-back at 32 px or more: `متى`
- home: failed on read-back at 32 px or more: `9 م طبيب`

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
| desktop-en | 60 | 59.5 | 84 | 0.0001 | 0.05 | 32 |
| desktop-ar | 60 | 59.9 | 100 | 0 | 0.08 | 32 |
| phone-en | n/a | n/a | 76 | 0 | 0.15 | 0 |
| phone-ar | n/a | n/a | 56 | 0 | 0.15 | 0 |
| desktop-en-services | 60 | 59.9 | 80 | 0 | 0.05 | 16 |
| desktop-ar-services | 60 | 59.5 | 80 | 0 | 0.07 | 16 |
| phone-en-services | n/a | n/a | 40 | 0 | 0.13 | 0 |
| phone-ar-services | n/a | n/a | 76 | 0 | 0.14 | 0 |
| desktop-en-doctors | 60 | 59.5 | 88 | 0 | 0.05 | 16 |
| desktop-ar-doctors | 60 | 59.5 | 56 | 0 | 0.1 | 16 |
| phone-en-doctors | n/a | n/a | 52 | 0 | 0.15 | 0 |
| phone-ar-doctors | n/a | n/a | 44 | 0 | 0.17 | 0 |
| desktop-en-book | 60 | 59.5 | 80 | 0.0001 | 0.05 | 16 |
| desktop-ar-book | 60 | 59.5 | 92 | 0 | 0.08 | 16 |
| phone-en-book | n/a | n/a | 48 | 0 | 0.1 | 0 |
| phone-ar-book | n/a | n/a | 44 | 0 | 0.09 | 0 |
| phone-en-throttled | | | n/a | 0 | 0.15 | 0 |
| phone-ar-throttled | | | n/a | 0 | 0.23 | 0 |
| phone-en-services-throttled | | | n/a | 0 | 0.15 | 0 |
| phone-ar-services-throttled | | | n/a | 0 | 0.22 | 0 |
| phone-en-doctors-throttled | | | n/a | 0 | 0.15 | 0 |
| phone-ar-doctors-throttled | | | n/a | 0 | 0.22 | 0 |
| phone-en-book-throttled | | | n/a | 0 | 0.1 | 0 |
| phone-ar-book-throttled | | | n/a | 0 | 0.16 | 0 |

Phone runs have no frame rate in the judge's own output (shown n/a).
Within run-to-run noise of the numbers above in this file; no
measure moved enough to re-score lines 1 to 8 or 10.

### Line 9 (Arabic), re-scored

The machine half now exists and did not pass: no page of this site is
`passed` on every check apart from those marked passed in the table.
The reader panel half is not run (no model key, 4eg). Line 9 needs
both (website standard), so it stays below 3: score stays 2, capped.
Mean and verdict are unchanged.

Doctors page: four single letters fall back to DejaVu Sans (no loaded face
draws them). If confirmed, that is a fault in the Arabic line.
