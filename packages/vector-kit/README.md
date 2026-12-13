# vector-kit

Tools the logo designer calls. Geometry, optical corrections, text to
outlines, SVG clean-up, PNG renders and a small-size check.

- Construction grid, `src/grid.ts`: `constructionGrid` (`circleGrid`
  is the old name), `goldenGrid`,
  `modularGrid`, `crossings`, `snap`
- Overshoot, `src/optical.ts`: `overshoot`, `applyOvershoot`,
  `measuredOvershoot`
- Thin-weight stroke, `src/optical.ts`: `compensatedStroke`,
  `horizontalStroke`
- Ink traps, `src/optical.ts`: `inkTraps`, `cornerAngle`
- Visual centring, `src/optical.ts`: `visualCentre`, `centreVisually`
- Text to outlines, `src/text.ts`: `outlineText` (harfbuzz shapes it),
  `outlineLetter` (one Arabic letter: isolated, initial, medial, final)
- Weight match, `src/weight.ts`: `matchWeights(latin, arabic,
  tolerance, { em })`, `measureStem`, `scaleOutline`. Both outlines must
  use the same em (the `size` they were outlined at) or it throws; pass
  `em: 100`, `"latin"` or `"arabic"` to scale to one em. The result's
  `em` is the em its `offset` is in
- Contrast, `src/contrast.ts`: `contrastRatio`, `onBackgrounds`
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
- Test sheet, `src/sheet.ts`: `testSheet(svg, { shelf, blur, ink,
  dark, paper, cell, maxWidth })` returns `{ png, width, height, flags,
  sizes, labels }`. One PNG: the mark at 16, 24, 32 and 80 px (reusing
  `smallSizeCheck`), as a one-colour silhouette (built from the alpha,
  so a counter drawn in a paper-coloured fill is lost, which is the
  test), reversed on dark, blurred at two Gaussian strengths (`blur`,
  shares of the cell height, default 0.03 and 0.06; `src/blur.ts`),
  and on a shelf beside up to eight other marks, each scaled to the
  same ink area so none looks bigger by size alone. `flags` are the
  small-size flags, once each. Rows wrap at `maxWidth` (1000).
- Offset, `src/offset.ts`: `offsetOutline(d, units, { tolerance })`
  grows an outline by `units` on every edge, or erodes it if negative
  (round joins; counters move the other way). Own code on paper.js:
  each edge becomes a capsule, united with or taken from the shape. No
  extra dependency.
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
