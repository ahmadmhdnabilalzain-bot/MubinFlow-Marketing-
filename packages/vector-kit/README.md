# vector-kit

Tools the logo designer calls. Geometry, optical corrections, text to
outlines, SVG clean-up, PNG renders and a small-size check.

| Step | Module | Function |
| --- | --- | --- |
| Construction grid | `src/grid.ts` | `circleGrid`, `goldenGrid`, `modularGrid`, `crossings`, `snap` |
| Overshoot | `src/optical.ts` | `overshoot`, `applyOvershoot`, `measuredOvershoot` |
| Thin-weight stroke | `src/optical.ts` | `compensatedStroke`, `horizontalStroke` |
| Ink traps | `src/optical.ts` | `inkTraps`, `cornerAngle` |
| Visual centring | `src/optical.ts` | `visualCentre`, `centreVisually` |
| Text to outlines | `src/text.ts` | `outlineText` (harfbuzz shapes the run) |
| SVG clean-up | `src/svg.ts` | `cleanSvg`, `wordmarkSvg` |
| PNG render | `src/render.ts` | `renderPng` |
| Small sizes | `src/small.ts` | `smallSizeCheck` (16, 24, 32, 96 px) |
| Wordmark end to end | `src/wordmark.ts` | `buildWordmark`, `saveWordmark` |

Arabic is always outlined as a shaped run (joined forms). A single
letter is refused.

## Fonts

None are committed. `pnpm --filter @payroll/marketing-vector-kit fonts`
(or the first test run) fetches them into `.cache/fonts`, which git
ignores, and writes each licence text to `.cache/licences.json`.

| Id | Font | Licence | Source |
| --- | --- | --- | --- |
| `noto-sans-bold` | Noto Sans Bold | OFL-1.1 | notofonts/latin-greek-cyrillic |
| `noto-sans-arabic-bold` | Noto Sans Arabic Bold | OFL-1.1 | notofonts/arabic |
| `noto-kufi-arabic-bold` | Noto Kufi Arabic Bold | OFL-1.1 | notofonts/arabic |
| `noto-naskh-arabic-bold` | Noto Naskh Arabic Bold | OFL-1.1 | notofonts/arabic |

## Dependencies

paper (MIT), opentype.js (MIT), fontkit (MIT), harfbuzzjs (MIT),
svgo (MIT), @napi-rs/canvas (MIT, Skia under BSD-3). resvg is MPL-2.0
and so is not used; `src/render.ts` is the one place to swap it.

## Output

Tests write SVG, PNG and `small-size.json` for an Arabic and a Latin
wordmark to `.cache/out/`.
