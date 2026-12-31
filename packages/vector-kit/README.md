# vector-kit

Tools the logo designer calls. Geometry, optical corrections, text to
outlines, SVG clean-up, PNG renders and a small-size check.

- Construction grid, `src/grid.ts`: `constructionGrid` (`circleGrid`
  is the old name), `goldenGrid`,
  `modularGrid`, `crossings`, `snap`
- Text to outlines, `src/text.ts`: `outlineText` (harfbuzz shapes it),
  `outlineLetter` (one Arabic letter: isolated, initial, medial, final)
- SVG clean-up, `src/svg.ts`: `cleanSvg`, `wordmarkSvg`
- PNG render, `src/render.ts`: `renderPng`
- Small sizes, `src/small.ts`: `smallSizeCheck(svg, sizes, minPx,
  { widths })` (heights 16, 24, 32, 80 px; `widths` adds tests at a
  width, such as a lockup at 80 px wide). Each report has `size` and
  `axis` ("height" or "width"); widths follow heights. Reads thinnest
  stroke (rows and columns), narrowest gap, smallest counter. A counter
  is read at its body (median run across it), not at the thin chords
  where a curve meets a row; open paper between two inks is read at its
  nearest approach, ignoring one-pixel anti-aliasing runs. The stem
  measure is unchanged.
- Wordmark end to end, `src/wordmark.ts`: `buildWordmark`,
  `saveWordmark`

Arabic is outlined as a shaped run (joined forms). A bare single
letter is refused; use `outlineLetter` and pick its form.
Under `npx tsx` and under vitest both load (`opentype.js` is read
through its default export when the namespace has no `parse`).

## Fonts

None are committed. `pnpm --filter @payroll/marketing-vector-kit fonts`
(or the first test run) fetches them into `.cache/fonts`, which git
ignores, and writes each licence text to `.cache/licences.json`.

- `noto-sans-bold`: Noto Sans Bold, OFL-1.1, notofonts/latin-greek-cyrillic
- `noto-sans-arabic-bold`: Noto Sans Arabic Bold, OFL-1.1, notofonts/arabic
- `noto-kufi-arabic-bold`: Noto Kufi Arabic Bold, OFL-1.1, notofonts/arabic
- `noto-naskh-arabic-bold`: Noto Naskh Arabic Bold, OFL-1.1,
  notofonts/arabic

## Dependencies

paper (MIT), opentype.js (MIT), fontkit (MIT), harfbuzzjs (MIT),
svgo (MIT), @napi-rs/canvas (MIT, Skia under BSD-3). resvg is MPL-2.0
and so is not used; `src/render.ts` is the one place to swap it.

## Output

Tests write SVG, PNG and `small-size.json` for an Arabic and a Latin
wordmark to `.cache/out/`.
