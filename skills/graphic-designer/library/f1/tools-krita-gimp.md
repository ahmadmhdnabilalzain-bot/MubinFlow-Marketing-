# Krita and GIMP: image editing and painting without Adobe Photoshop

Verified: 2026-12-13

When you need X, read from the line of Y:
- What each tool is for: "Fit".
- Colour and bit depth: "Colour".
- Methods for retouch, cut-out and batch: "Methods".
- Which one for which brief: "Choosing".

## Fit

- Krita 5.2.2 (installed and run here under a virtual display
  [S5126]): a painting and illustration programme with layers, masks,
  filter layers, 16 and 32 bit depths [S5103] and native `.kra`
  layers [S5104]. Best for illustration, texture, concept art and
  painted detail.
- GIMP 2.10.36 (installed and run in batch mode [S5126]): a photo
  editor: layers, masks, curves, healing, filters, scripting by
  script-fu and Python [S5107]. Best for retouching, compositing,
  batch conversion.
- Neither is a layout tool; type is for captions and effects, not
  paragraphs (`long-documents.md`).
- Paid replacement: Adobe Photoshop: needs the owner. Affinity is free
  (needs a free Canva account).

## Colour

- Work in an RGB profile with a wide gamut and edit at 16 bit; Krita
  assigns and converts profiles in its colour managed workflow [S5105]. Its
  manual advises an RGB working space even for print, then convert to
  the printer's CMYK profile with perceptual or relative colorimetric
  intent [S5102]. Krita's CMYK painting is not reliable [S5102].
- GIMP 2.10 has a Color Management submenu: enable it, assign a
  profile, convert to a profile, discard, save to file [S5108], and
  conversion asks for a rendering intent and black point
  compensation [S5109]. GIMP 2.10 has no CMYK image mode
  [unverified]; for a CMYK file convert with a separate step
  (ImageMagick with an ICC profile, or Scribus).
- ImageMagick 6.9.12 here converted an sRGB test image to a CMYK TIFF
  with two ICC profiles (a generic RGB and a generic CMYK from
  the Ghostscript set) and `identify` reported CMYK [S5126]; these
  profiles are not a printer's: use the profile the printer sends
  (`print.md`).
- Rule: convert once, at the end; keep the RGB master.

## Methods

Retouch (GIMP): on a new transparent layer use the Heal tool with
"sample merged", source from clean skin or surface [S5107]; use
Filters > Enhance > High Pass to build a detail layer, and blend it
with Overlay or Grain Merge for sharpening or frequency separation
[S5106]. See `retouching.md` for the method and numbers.
Cut-out: Paths tool or Foreground Select to make a selection, convert
to a layer mask, refine edge at 200% (`cutouts-and-masters.md`).
Paint (Krita): a layer for sketch, one for flats, one for shade, one
for light; use alpha lock and inherit alpha to keep edges; stabiliser
for lines; drawing assistants for perspective and symmetry.
Export: Krita writes PNG, JPEG, TIFF, PSD and more [S5104]; GIMP
exports through File > Export As.

Batch and script:
- GIMP: `gimp -i -b '<script-fu>' -b '(gimp-quit 0)'` runs without a
  window; ran here with a Gaussian blur over a file [S5126].
- Krita: `krita file --export --export-filename out.png` exported a
  `.kra` from a PNG under a virtual display in 5.2.2 [S5126].
- ImageMagick: for sizes, formats and colour conversion in bulk
  (`tools.md`).

Traps:
- GIMP's default save is `.xcf`; export a copy for each delivery.
- Krita opens with its own default colour profile; set the profile
  at document creation, not later.
- Text tools shape Arabic only as far as the system library does;
  check the output.
- Different compression defaults change file weight; set JPEG
  quality 80 to 85 as a start for web (`formats.md`).

## Choosing

- Retouching a product or portrait on a free stack: GIMP, with the
  method in `retouching.md`.
- Illustration, painted textures, a mascot: our picture models make
  them (5bd); Krita is for a client's own artist.
- 200 product images to resize and convert: a script (ImageMagick
  or GIMP batch), not an interface.
- A cut-out from a hard-to-select subject (hair, glass): a generative
  cut-out leads (a paid tool needs the owner); GIMP is slow here
  (`cutouts-and-masters.md`).
- CMYK artwork for press: finish in Scribus or send a PDF to the
  printer for conversion; do not paint in CMYK in either tool.
