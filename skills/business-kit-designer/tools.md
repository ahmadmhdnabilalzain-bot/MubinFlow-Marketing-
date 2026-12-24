# Tools

Verified: 2026-12-11

What this role operates, what each does, its limits and its pitfalls.
Libraries are only those under MIT, ISC, BSD or Apache-2.0.

## `packages/brand-kit`

- Use: reads the signed identity, writes lockups, four variants, colour
  and type tokens, the guide page, and one-page print PDFs with bleed and
  marks, CMYK by a named profile, X-3 marking, ink and resolution
  preflight.
- Limits: one page at a time; no multi-page document; no spot layers.
- Pitfalls: CMYK values are a starting point, never exact; the X-3
  marking is by Ghostscript and no validator is claimed.

## `packages/business-kit` (writers)

- Use: from the data sheet and brand tokens, writes the profile (PDF and
  DOCX), card and letterhead (print PDF with bleed), deck (PPTX), email
  signature (HTML), vCard 4.0 and QR with a scan-back test, in Arabic and
  English editions.
- Limits: the package is built by its own unit; use what it exposes and
  report what is missing. It never writes into a layout a fact that is not
  `confirmed by client`.
- Pitfalls: a writer that passes its own tests may still need your read
  of the exported PDF; open every file.

## HTML and CSS writer with shaped Arabic (`packages/business-kit`)

- Use: cards, letterheads and profile pages are authored as HTML and
  CSS and rendered to PDF and PNG with Arabic shaped and
  bidirectional text ordered by the renderer. This is the route for
  the two builds in [find the direction](playbooks/find-the-direction.md)
  and for the final profile and card.
- Which renderer: Takumi, a layout engine that renders HTML and CSS
  to images and paged PDF without a headless browser and shapes text
  with HarfRust [S72]. The package README records the trial as
  passed, with Paged.js in our own Chromium as the route had it
  failed [S74]. Re-read the README before the first render on a job:
  it lists what shipped and the limits found.
- What it exposes: `bilingualProfile` (a two-page A4 profile PDF,
  English then Arabic), `cardPdf`, `cardPng`, `letterheadPdf`,
  `withBleedAndMarks`, and `justify` and `justifyParagraph` for
  kashida.
- Print step: the renderer has no bleed, crop marks or CMYK.
  `withBleedAndMarks` (pdf-lib) adds bleed in the ground colour and
  crop marks. No CMYK file comes from this path: a piece that must
  go to press in CMYK goes through the brand kit's print code and
  the outline route; never leave the printer to convert. Say
  which in the hand-off; a PNG or RGB PDF is a proof.
- Limits recorded by the trial: one Latin face and one Arabic face
  per piece; the registered fonts are Bold only, so a direction that
  needs a light or regular weight must have the font added first;
  `align-items: flex-end` lays out differently in the PNG and PDF
  engines, so pieces use `stretch` and `text-align`; the HTML profile
  pages are not yet the kit's default profile writer.
- Justified Arabic: `justifyParagraph` fills a justified Arabic
  column by kashida at ranked joins, a method taken from an open
  library and written in our own code [S73]. It runs only where you
  call it. When to call it, its `bars` and `short` results and the
  limits are in
  [Arabic setting and kashida](frameworks/arabic-setting-and-kashida.md).
- How to read its result: open the rendered file, not the HTML.
  Look for an unshaped or fallback-font run, a mixed line in the
  wrong order, a kashida in a name, and stripes of white or black in
  a justified column. Then run the read-back below.
- Pitfalls: CSS that a browser accepts may not be supported by the
  renderer, so a layout can differ from a browser preview; a font
  not registered with the writer falls back silently; `letter-spacing`
  on Arabic breaks joins and is never used.

## Arabic read-back (`packages/arabic-check`)

- Use: renders Arabic in its real font, reads it back by OCR and
  compares word by word; checks shaping glyph by glyph; can check a
  whole rendered page block by block.
- Reading it: "passed" needs at least nine words in ten read back at
  the size tested; "failed" is under half at 32 px or more;
  anything between is "unsure". Tatweel and vowel marks are stripped
  before comparing, so kashida does not cause a mismatch.
- Limits: it proves the letters are present and joined, not that
  the wording is right. Wording goes to the automated readers. No
  result is described to a client as checked by a person.

## Word and slide writers

- `docx` writes DOCX with real styles, `pptxgenjs` writes PPTX with a real
  master, `pdf-lib` edits and merges PDF, `fontkit` shapes and outlines
  Arabic [S7][S8][S9][S10]. A QR encoder is vetted by the writer package
  [S11].
- Pitfalls: Arabic direction must be set at paragraph and run level; a
  fallback font breaks joins; always open the file in the target app.

## Ghostscript (separate program)

- Use: marks PDF/X; pdfwrite supports X versions 1, 3 and 4 [S3].
- Limits: run only as an unmodified separate program; the licence
  decision is the owner's.

## Printer and sign-maker sheets

- The first tool. Get the sheet before building. Keep the date of each
  sheet on the job note.

## Image and font sources

- Default faces for our own work and a client with no brand font: Inter
  (Inter Display from 20 px) and IBM Plex Sans Arabic. The registry
  holds Inter and Noto Sans Arabic today, SIL OFL 1.1, with licences
  beside each file; a client's brand font is kept. Bought fonts and pictures
  need a licence line and the client holds the licence.
- Generated pictures: only where the client has none, with a disclosure
  record and `compliance` for people.

## Client apps

- Word, PowerPoint, Google Docs and Slides, Gmail, Outlook, Apple Mail.
  The client tries the files in them; write what was not opened. We
  never hold the client's mailbox. For a Google copy the client uploads
  the files to its own Drive [S6].

## What the role does not use

- InDesign, Canva and Figma: the agents hold no connection. No
  IDML of a client job is promised (IDML layouts only). LibreOffice
  and sharp are not used; Scribus only as
  [DTP tools](library/m7/dtp-tools-and-dielines.md) says.

## IDML templates (`packages/business-kit/src/idml`)

- Use: writes InDesign layouts as IDML, from the published
  specification, built for one client: two business cards (band,
  type-led), a tri-fold, an 8-page A4 company profile and a letterhead,
  each in English and
  Arabic (right-to-left binding, mirrored frames and folds). Bleed 3 mm,
  safe area 5 mm margins, CMYK swatches and paragraph styles named,
  the client's own fonts by name only (a family is required for each
  language); no font is bundled. No stock template is ever sent: every
  file is designed for the client (4tj).
  `templatePdf` gives a proof PDF with the same pages and sizes.
- Limits: starting swatches, not the client's; text is placeholders in
  square brackets; the Arabic is the attested labels only (4me).
  Opened here as a zip with the required parts; not yet opened in
  InDesign itself, so send it marked "not yet opened in InDesign".

## Choosing

- A signed identity to kit: run the brand-kit package. Not hand
  exports.
- Print PDFs: let the package mark X-3 and the profile. Check the
  result in a preflight tool.
- A tool not in this file: say it was not run.
- Near alternative: manual layout for a one-off; it costs repeatability.

## Traps

- Package output depends on the signed data sheet; a wrong value
  prints wrong.
