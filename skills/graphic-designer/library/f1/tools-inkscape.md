# Inkscape: vector work without Adobe Illustrator

Verified: 2026-12-13

When you need X, read from the line of Y:
- What it does and does not do: "Fit".
- Commands that run without the window: "Command line".
- Shapes, paths and text: "Method".
- When to use it or something else: "Choosing".

## Fit

Inkscape is free, open source vector software built on SVG. Version
1.2.2 was installed and run in this session [S5126]. It does
vector drawing, path operations, text on path, tracing, clones,
live path effects, and exports SVG, PDF, PNG, EPS and PS [S5100].
- Does not do: native CMYK output. Work in RGB, export a PDF, then
  convert and set bleed and PDF/X in Scribus (`tools-scribus.md`)
  or hand a PDF to the printer to convert [judgment].
- Does not do: multi-page documents the way a layout tool does (a
  page tool arrived in later versions; check the version).
- Paid replacement (Adobe Illustrator): needs the owner. Affinity is free
  (needs a free Canva account).

## Command line

Every export option has a matching action, and options and actions
can be mixed [S5101]. Options read in this session [S5100]:
- `--export-type=pdf` (also svg, png, eps, ps), `-o file`
  or `--export-filename`.
- `--export-area-drawing` exports the drawing, `--export-area-page`
  the page, `--export-area=x0:y0:x1:y1` a region,
  `--export-margin=N` adds margin.
- `--export-dpi=N` or `-w` and `-h` set raster size.
- `--export-id=ID --export-id-only` exports one object, hiding the
  rest.
- `--export-text-to-path` turns type to outlines.
- `--export-plain-svg` writes clean SVG without Inkscape data.
- `--export-pdf-version=VERSION` sets the PDF level.
- `--action-list` prints all actions; `--query-id` reads geometry.

Ran here: a test SVG (two circles, one text) exported with
`--export-type=pdf --export-text-to-path`; `pdffonts` then listed no
fonts in the PDF, which proves the text was outlined. The same SVG
exported to a PNG at `-w 800`, giving an 800 x 400 px file with an
`--export-background` colour. Actions
`select-all:all;object-to-path;path-union` ran in a single call
[S5101].

## Method

1. Document properties: set the page size, units (px for screens,
   mm for print), a viewBox, and scale 1 user unit to 1 px.
2. Colour: work in sRGB; for spot or brand colours use swatches and
   name them; keep a palette file (`tokens.md`).
3. Shapes first, then path operations: union, difference,
   intersection, exclusion, division, cut path. Combine, break apart
   and flatten as needed. Keep the node count low (Path, Simplify
   with a low threshold, then check).
4. Strokes: convert stroke to path before hand-off to guarantee the
   width; for brand marks keep a stroked and an outlined version.
5. Text: use fonts you have a licence for (`font-governance.md`);
   convert to path at the end for logos and print, keep a live copy.
   For Arabic, Inkscape uses the system shaper; check joins, then
   check that every letter shaped correctly before you outline
   (`arabic-type.md`).
6. Trace bitmap (Path, Trace Bitmap): for sketches and simple
   marks; clean the result by hand; vtracer is an alternative
   (`tools.md`). A trace of a client's low-resolution logo is a
   rebuild job, not a trace job.
7. Layers and objects: name them; export each by id for assets.
8. Hand-off: SVG plain and PDF, PNG at 1x and 2x, a note of the
   fonts and palette (`dev-handoff.md`).

Traps:
- A live-effect path looks right but exports as a different
  shape in other software; convert with Object to Path.
- Gradients with transparency can flatten when a printer converts
  to CMYK; test a proof.
- Filters (blur, shadow) rasterise in PDF at the export DPI; use
  `--export-ignore-filters` only when the job allows [S5100].

## Choosing

- A logo master or menu icons for web: Inkscape, plain SVG. The
  logo's symbol comes from a picture model and is then traced clean
  (5be); code draws only letters and small one-colour menu icons (5bd).
- A multi-page brochure: not Inkscape; Scribus or a layout tool
  (`long-documents.md`).
- Photo retouch: not Inkscape; GIMP or Krita (`tools-krita-gimp.md`).
- A print-ready vector sticker or label: draw in Inkscape, then
  assemble with bleed and a die-line in Scribus, send PDF; ask the
  printer which standard they want (`prepare-print-files.md`).
- A quick shape for a post: Canva or Figma if it is faster and
  the output does not need to scale beyond the post.
