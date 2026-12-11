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

- Registered fonts: Inter and Noto Sans Arabic, SIL OFL 1.1, with
  licences beside each file. Bought fonts and pictures need a licence
  line and the client holds the licence.
- Generated pictures: only where the client has none, with a disclosure
  record and `compliance` for people.

## Client apps

- Word, PowerPoint, Google Docs and Slides, Gmail, Outlook, Apple Mail.
  Test in them; we never hold the client's mailbox. A Google copy is made
  by uploading to the client's own Drive with access they grant through
  the secure form [S6].

## What the role does not use

- InDesign, Canva and Figma, unless the client supplies the account;
  IDML is not promised. LibreOffice, Scribus and sharp wait for an owner
  decision.

## IDML templates (`packages/business-kit/src/idml`)

- Use: writes our own InDesign templates as IDML, from the published
  specification: two business cards (band, type-led), a tri-fold, an
  8-page A4 company profile and a letterhead, each in English and
  Arabic (right-to-left binding, mirrored frames and folds). Bleed 3 mm,
  safe area 5 mm margins, CMYK swatches and paragraph styles named,
  fonts by name only (Inter, Noto Sans Arabic); no font is bundled.
  `templatePdf` gives a proof PDF with the same pages and sizes.
- Limits: starting swatches, not the client's; text is placeholders in
  square brackets; the Arabic is the attested labels only (4cx).
  Opened here as a zip with the required parts; not yet opened in
  InDesign itself, so open one before sending to a client.
