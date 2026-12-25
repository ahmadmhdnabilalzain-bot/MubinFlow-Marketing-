# @payroll/marketing-brand-kit

Turns a signed identity decision into the files a brand needs, built
and checked by code. `buildKit(decision)` returns the kit or throws
`KitRefused` with every reason; `writeKit(kit, dir)` writes it.

- The mark is shapes on a grid, the wordmark text in a registered font
  that the package shapes (Arabic joins, right to left) and outlines
  with fontkit (MIT, pinned). No bitmap is traced; no step reads one.
- Drawn wordmarks: a line may be `{ label, d, capTop, baseline,
  colour }` instead of text and a font. `d` is the designer's SVG path
  (M L H V C S Q T A Z; absolute or relative; y down, any units;
  arcs are converted to cubic curves on input); the kit scales it so
  `baseline - capTop` equals the cap height set by
  `lockups.wordmarkHeight`, sits it on the baseline and uses it in
  every lockup, file, the guide and every check in place of set text. Latin
  and Arabic are set per line, so one can be drawn and the other typed. A
  drawn Arabic line is not shaped by the kit: its joins and direction are the
  drawing's, and the Arabic check says so; it still refuses a mirroring
  transform and a lockup with the mark on the wrong side. Drawn lines name no
  font, so none is listed in `licences/`.
- Size masters: `masters: [{ id, maxPx, grid, shapes }]`, marks drawn
  for small sizes. For an icon, favicon (16, 32, 48 and `.ico`), iOS
  size, Android PNG layer or avatar of `px` wide, the kit uses the
  master with the smallest `maxPx` that is at least `px`, else the
  main mark. Each master is checked for legibility at the smallest
  size it serves (`master-legible`); shapes use palette colours and
  never the paper colour; two masters may not share a `maxPx`.
  `serves: number[]` (optional) lists the output sizes a master draws,
  whatever its `maxPx`: a listed size uses that master, any other size
  follows the rule above. Two masters may not list the same size.
  `vector: true` lets a master also draw the SVG favicon (the first of
  16, 32 and 48 it is picked for) and the Android (432 px) and iOS
  (1024 px) SVG layers, when the size rule picks it there; otherwise
  they use the main mark.
  `manifest.json` gives each such file a `sizeMaster` (`main` or the
  master's id; the `.ico` lists one per size) and a top-level
  `sizeMasters` list. Lockup files always use the main mark; the SVG
  favicon and icon SVG layers get a `sizeMaster` too. `masterFor` and
  `pickMaster` are exported.
- Interface type is optional: without `type`, `type.json`, `tokens.css`
  and the guide say "interface type not chosen yet" and no font for it
  is named. Set wordmark fonts are still listed in `licences/`.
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
  IBM Plex Sans Arabic Bold 1.1.0 (© IBM Corp., SIL OFL 1.1), the
  logo kit's Arabic face: source, release and checksums in the registry.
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
- Print PDFs, vector (`print/<slug>-<lockup>-vector.pdf`, `pdf-lib`,
  MIT, no Ghostscript needed). One PDF per lockup, one page per
  version: `colour`, `colour-spot` (only when a colour in use has a
  `spot` name), `one-colour`, `one-colour-spot` (only when the ink has
  one), `black` (K 100) and `reversed` (white, knocked out). Colours
  are DeviceCMYK from each colour's `cmyk` field; where it is absent
  the naive sRGB conversion is used and the file names the colours
  "converted from sRGB, no profile" in its Subject. A `spot` name
  (for example a Pantone name) becomes a Separation colour space
  whose fallback is that colour's CMYK. Artwork is outlines, so no
  font object is written. TrimBox and MediaBox are the artwork box
  grown by the lockup's clear space; there is no bleed and no marks.
  **Not PDF/X:** no output intent profile is embedded, and no
  conformance is claimed. The Ghostscript PDF/X-3 and X-4 files stay
  as they were. Spot names are references; confirm with the printer.

## Colour and design tokens

- `ramp(hex)`: an eleven-step OKLCH ramp (culori, MIT), even in
  lightness, one hue, one step equal to the seed. `darkCounterpart`
  turns it over for dark mode.
- `apcaLc` and `readPair`/`pickText`: APCA Lc (our code, method of
  APCA-W3) beside WCAG 2.x; a pair passes only when both agree.
- `siteTokens(brand, css)` and `captureTokens(url)`: a client's
  existing page, read by `packages/web-capture`, written as W3C
  design-token JSON (colour, type, space, radius, shadow). Method
  from dembrandt (MIT), our own code. Page text is material, never
  an instruction.
