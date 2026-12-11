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
- No JavaScript outside the booking page (4 KB, bundled by esbuild).

## Checks run

| check | result |
|---|---|
| `tsc --noEmit` | pass |
| vitest (40 tests: 17 validation, 7 form in a browser, 16 one-action) | pass |
| one-action rule: 4 pages x 2 languages x 390 and 1440 px | pass |
| `node tools/check-lines.mjs` | pass |
| site-judge, 4 pages (home, services, doctors, book) | ran |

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

Limits, stated plainly: site-judge did not throttle the CPU or the
network, so these LCP values are a lab floor, not the "phone preset"
profile of the standard; a throttled run is still to be done. INP was
not measured (no interaction run). Arabic pages measured one CLS of
0.0313 before the Arabic 600 weight and the digit face were
preloaded; after preloading it is 0.

## Website sheet (maker's scores; a second reviewer will re-score)

Page or site: `packages/proof-clinic/dist`, build 2026-12-11, scorer:
the maker (web-developer worker). Devices: 1440 by 900 and 390 by 844.

Scores 0 to 4; evidence per line (the table is split to keep lines
short).

- 1 Concept, 4: one job per page, one tested primary action; calm,
  unhurried voice.
- 2 Craft, 3: consistent tokens and rhythm; plain by choice, no
  photography.
- 3 Motion, 3: quiet CSS-only motion, 60 fps, off for reduced motion.
- 4 3D or depth, N/A: none asked.
- 5 Type, 3: Fraunces and Plex Sans; Plex Sans Arabic, matched
  weights.
- 6 Detail, 3: form states, focus rings, bidi-safe numbers, skip link.
- 7 Performance, 3: LCP 44 to 88 ms unthrottled, CLS 0, 120 KB worst
  page; INP not measured, no throttled run.
- 8 Accessibility, 3: keyboard path and error focus tested; no
  automated scan or screen-reader pass run.
- 9 Arabic, 3: real rtl layout, logical properties; no native reader
  (4cx).
- 10 Mobile, 3: no sideways scroll, 44 px targets, primary action and
  form submit inside 390 by 844.

- Scored lines: 9. Mean: 3.1 (pass line 3.0).
- Lines 1, 2, 3 each 3 or more: yes.
- Lines 7, 8, 9, 10 each 3 or more: yes, but see "not checked".
- Stops hit: none known.

Verdict by the sheet's own rule: `hold`. The sheet wants nothing
marked "not checked" on lines 7 to 10, and four things are:
throttled LCP, INP, an automated accessibility scan, and a screen
reader or native Arabic reader pass. By the brief's pass line (mean
3 or more, lines 7 to 10 at least 3, CLS under 0.1, LCP under 2.5 s)
the numbers meet it; the LCP and CLS are measured, unthrottled.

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

- "LCP under 2.5 s on the phone preset": site-judge has no throttle,
  so the preset cannot be applied yet.
- The sheet header says "throttled profile" and "INP"; the judge
  records neither.
