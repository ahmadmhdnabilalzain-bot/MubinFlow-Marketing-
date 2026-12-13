# arabic-check

The machine half of the Arabic check (`LEDGER.md` 4er). It renders
Arabic with its real font, reads it back by OCR, shapes every run glyph
by glyph and inspects the page. It writes `arabic-check.json` and
`arabic-check.md`. What the client sees is "checked by automated
readers"; nothing here says a person or native speaker checked.

## Command

```
pnpm --filter ./packages/arabic-check data     # once: OCR data to .cache/
pnpm --filter ./packages/arabic-check check <input> --out dir
```

`<input>` is one of:

- a page URL on `127.0.0.1` (rendered with playwright-core and the
  pre-installed Chromium; other hosts are refused) or an `.html` file
- a `.txt` file with `--font <id or .ttf path>`: the text is shaped,
  rendered at each size and read back
- a `.png` with `--expect "<words>"` (and the size it was drawn at is
  taken as 32 px)
- a `.json` spec: `{ text, expected?, font?, digits?, sizes? }`

Options: `--digits arabic-indic|western` (default `western`),
`--sizes 16,24,32,64`, `--font`. Paths are relative to the package
folder when run through pnpm. The exit code is 0 only for `passed`.
From code: `runCheck(input)` then `writeReport(dir, result, crops)`.

## What it checks

- **Read-back.** Text and font are rendered (HarfBuzz outlines, simple
  bidi), OCR'd with tesseract.js (`ara`, plus `eng` when the text has
  Latin), both sides normalised (tashkeel, tatweel, alef and yaa forms,
  digits, punctuation) and compared word by word. Each word that does
  not read back is a finding with a crop (`crop-<size>px-word-<n>.png`).
  Sizes default to 16, 24, 32 and 64 px. A word counts as read if it
  reads at any of four OCR scales (the engine is erratic near its
  optimum; the same word may read at 32 and miss at 40).
- **Shaping.** Per Arabic run: no `.notdef` glyph; letters that should
  join are not drawn in their isolated form, and no zero-width
  non-joiner cuts a join; glyphs come out right to left and no
  direction override or presentation form forces the order; digits are
  the set the brief chose and never mixed in one run (Persian digits
  count as a wrong set); no Latin `,` `;` `?` beside Arabic letters
  (a thousands comma between digits is left alone).
- **Page signs.** `lang="ar"` (or `ar-*`) and `dir="rtl"` on or above
  each Arabic block; the block is DOM text; a web face is loaded and
  draws it (`expectedFamily` can name the face); `<img>` and `<svg>`
  are OCR'd and Arabic words found there that are not in the page text
  are `arabic-as-image`. Each block is also read back from its own
  screenshot.

## Verdict and the line

- `failed`: any error finding (missing glyph, broken join, wrong order,
  reversed letters, mixed or wrong digits, Latin punctuation, page
  sign missing, face not loaded, Arabic as image), or read-back under
  50 percent at 32 px or more.
- `unsure`: no error, but read-back under 90 percent at some size,
  words that did not read back, or OCR data absent (the machine
  checks still run and report).
- `passed`: nothing found and at least 90 percent of words read at
  every size.

The 90 percent line was set on clean fixtures: Noto Kufi and Noto Sans
Arabic read 11 of 11 words at 16, 24, 32 and 64 px; Noto Naskh Bold,
the hardest face tried, read 9 to 11 of 11. Nine in ten leaves room for
one slip in a short line, and the planted faults in the tests all fall
below it. Below 32 px a low score is only `unsure` because OCR, not the
text, is the likelier cause; at 32 px and above, losing half the words
is a failure.

## Limits

- It checks letters and shaping, not meaning. The reader panel judges
  meaning.
- OCR drops some short isolated words (a one-word image can return
  nothing); a single-word check is therefore `unsure` more often.
- Joining is judged by glyph identity: a font whose joined form looks
  the same as the isolated one cannot be caught.
- Images are scanned as `<img>` and `<svg>` only, not CSS backgrounds.
- Only fonts under open licences are fetched; none is committed.

## Data

OCR language data (`tessdata_fast`, Apache-2.0) is fetched by the
`data` script into `.cache/`, which git ignores. Fonts come from
vector-kit's loader into its own `.cache/`. A test that needs either
skips with a reason when it is absent; the rest run.

## Page reading (round 51)

- A page is settled before it is read: fonts, reduced motion, a timed
  settle (`settleMs`, 600 ms), then finite animations are finished.
  Each block is scrolled into view before its picture is taken.
- Blocks placed off screen until focused (skip links) are focused,
  read, then released. An off-screen block that cannot be focused is
  not shown, and is listed under Limits, not reported as unread.
- At most `maxBlocks` blocks are read a page (default 40,
  `--max-blocks` on the command line). Blocks past it are counted and
  stated under Limits.
- Options, placeholders and control text are read from the DOM and
  checked by shaping (give `font`), not by OCR.
- OCR learning is off and findings are put in a fixed order, so the
  same page gives the same findings in any source order.
