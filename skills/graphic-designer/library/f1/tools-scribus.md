# Scribus: page layout and press PDFs without InDesign

Verified: 2026-12-13

When you need X, read from the line of Y:
- What it does: "Fit".
- Document set-up and PDF export: "Set-up and export".
- Running it without the window: "Scripting".
- When to use it: "Choosing".

## Fit

Scribus 1.6.1 (installed and run here under a virtual display
[S5126]) is free, open source page layout software: master pages,
paragraph and character styles, text frames that link across pages,
native CMYK and spot colours, bleeds and crop marks, and PDF export
with prepress options. It is the free route for brochures, menus,
catalogues, forms and print-ready flyers.
- Weaker than InDesign: its Arabic and complex-script handling
  depends on its text engine and the system libraries; test every
  Arabic line, shaping, numbers and mixed text, before you commit
  (`arabic-type.md`) [judgment].
- Weaker: a smaller template and plugin world; no cloud libraries.
- Paid replacement: Adobe InDesign: needs the owner. Affinity is free
  (needs a free Canva account).

## Set-up and export

1. New document: page size, orientation, facing pages if bound,
   margins (inner, outer, top, bottom), default unit mm. Set bleed
   in the bleed fields, 3 mm each side as a start (ask the printer).
   Ran here: a 210 x 297 mm page with 3 mm bleeds exported to a PDF
   of 612.28 x 858.90 pt, that is 216 x 303 mm [S5126].
2. Colours: define the brand colours as CMYK (and spot if the
   printer prints a spot), named; images as RGB with embedded
   profile are converted at export; set the colour management
   profiles to the printer's if known (`print.md`).
3. Text: create paragraph styles first; link frames for flow;
   set hyphenation and language per style; check text overflow
   markers (red crosses) before export.
4. Images: place linked, 300 ppi at final size; the Manage Images
   window lists missing and low-resolution items.
5. Preflight: the Preflight Verifier lists missing fonts, images
   below resolution, text overflow, transparency and spot colours.
6. Export: File > Export > Save as PDF; in the dialog choose the
   PDF level (PDF/X-3 or X-1a for press where the printer asks),
   embed all fonts, set bleed and crop marks, and the output
   intent profile. Ran here: the Scripter's PDF `version = 12`
   wrote a PDF 1.3 file carrying the key `GTS_PDFXVersion` with
   value `PDF/X-3:2002` [S5126]. Whether that file passes a
   printer's preflight was not tested; ask the printer for their
   checker's result.
7. Check the PDF in a viewer with overprint preview; open the
   fonts list (`pdffonts`) to confirm embedding.

## Scripting

- Headless run: `xvfb-run -a scribus -g -ns -py script.py` ran a
  script that created a document, added a text frame and saved a PDF
  [S5126]. Without a display the programme does not start.
- The Python module `scribus` gives `newDocument`, `createText`,
  `setText`, `PDFfile` and more; use it to generate repeated items
  (price lists, name tags) from a data file.
- Trap: a script that opens a modal dialog hangs a headless run; the
  `-ns` flag skips the splash.

## Choosing

- 24 page printed brochure or a menu with a free budget: Scribus,
  with a printer who accepts PDF/X-3 or X-4.
- A one-page flyer: Scribus or Inkscape; the layout is simple.
- A document that must be edited by non-designers: not Scribus; Canva
  or a word processor, then a designer finalises (`tools-canva-depth.md`).
- Hundreds of data-driven pages: Scribus scripts or HTML to PDF.
- Arabic-heavy long documents: test first; if the shaping is wrong
  choose a layout tool the owner pays for or a browser-based print
  route (`long-documents.md`).

## Traps

- Fonts not embedded; check the font list in the PDF.
- Transparency flattening differs between PDF levels; PDF/X-3 does
  not allow live transparency (flattened at export) [unverified].
- Spot colour names mistyped: a single letter creates a separate ink
  on the plate. Check separations in the viewer.
- Linked images moved after the file was saved; keep the package in
  one folder.
