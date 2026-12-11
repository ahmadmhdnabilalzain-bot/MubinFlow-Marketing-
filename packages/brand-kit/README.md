# @payroll/marketing-brand-kit

Turns a signed identity decision into the files a brand needs, built
and checked by code. `buildKit(decision)` returns the kit or throws
`KitRefused` with every reason; `writeKit(kit, dir)` writes it.

- The mark is shapes on a grid, the wordmark text in a registered font
  that the package shapes (Arabic joins, right to left) and outlines
  with fontkit (MIT, pinned). No bitmap is traced; no step reads one.
- Outputs: SVG (paths only), vector PDF (RGB), PNG with and without a
  ground, favicon and app icons, four variants (colour, one-colour,
  reversed, black), `colours.json`, `type.json`, `tokens.json`,
  `tokens.css`, `guide.html`, `licences/`, `manifest.json`.
- Checks, run on the written files: svg clean, palette (SVG, PDF,
  PNG), WCAG AA contrast, legibility in pixels at the smallest size,
  clear space, Arabic joined and right to left.
- Black and white are always allowed beside the palette (the black and
  the ground of the black version). CMYK values are a starting point
  for a printer's proof, never exact.
- Fonts: `fonts/registry.json`, read 2026-12-07; Inter 4.0 and Noto
  Sans Arabic 2.013, both SIL OFL 1.1, licence text beside each file.
- `pnpm --filter @payroll/marketing-brand-kit proof <dir>` builds a
  made-up brand's kit and its contact sheets.
- More logo files: `buildKitFull` (async) adds EPS (own writer, flat
  RGB), JPG (jpeg-js, BSD-3-Clause, quality 90, on the ground), WebP
  (`@jsquash/webp`, Apache-2.0, libwebp inside, quality 82), an SVG
  favicon with a dark-mode rule, `site.webmanifest`, Android adaptive
  layers, iOS icon sizes, social avatar sets, PDF/X-3 and PDF/X-4 (the
  last two need Ghostscript as a separate program; without it they are
  listed in `pending` with the next step). One table, `file-matrix.ts`,
  names every file. No native `.ai` is written: SVG and PDF masters
  open in Illustrator (see `notes/hand-over.md` in the kit).
