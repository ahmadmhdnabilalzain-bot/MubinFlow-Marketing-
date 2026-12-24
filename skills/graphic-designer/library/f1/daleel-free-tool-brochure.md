# Worked example: a 16-page brochure on the free route for Daleel

Verified: 2026-12-14 (Scribus steps are from the test run [S5126];
the manual refused reads [S18702] [unverified]; Inkscape flag
[S5100]; 300 ppi, 3 mm bleed and the grid are [judgment] and the
printer's own spec wins).

Client: Daleel Home Care (fictional fixture client), Abu Dhabi and Al
Ain. Job: a 16 page A5 annual maintenance contract brochure, Arabic and
English, for door drops and sales visits. Playbooks: [layout
craft](layout-craft.md), [free tool
route](free-tool-route.md).

## Choices and why not the others

- Tool: Scribus for layout, Inkscape for the service icons, GIMP for
  the photographs, all free ([Scribus](tools-scribus.md),
  [Inkscape](tools-inkscape.md)).
- Not a design suite: no licence is held and nothing is bought;
  the cost shown to the owner is zero.
- Not Canva: a printed brochure needs bleed, a baseline grid and
  press PDF control that Canva does not give
  ([Canva limits](tools-canva-depth.md)).
- Format: A5 148 x 210 mm, 16 pages, saddle-stitched, so the count is
  a multiple of 4; sheets of A4 folded.
- Language: two separate books, mirrored; the Arabic book binds on
  the right and opens from the back of the English one
  ([long documents](long-documents.md)).
- Grid ([grids](grids.md)): margins 12 mm top and
  outer, 14 mm inner; 4 columns with a 4 mm gutter; one baseline of
  5 mm (14.17 pt) for both languages: English 9.5 pt and Arabic
  10 pt each sit on it, so the two books share every line
  [judgment]. Text area is 36 baseline steps (180 mm) high, bottom margin 18 mm.
- Density ([density](density-and-rhythm.md)): the
  contract is a reference piece read at a kitchen table; moderate
  density, a price table on page 12 with decimal-aligned dirham figures;
  three emphasis levels.
- Icons: twelve service icons, 24 px grid, 1.25 px stroke, one cap and
  corner, made by the picture models and cleaned as vectors; the ten-hard-first
  rule starts with settings, water drop, bolt, snowflake and calendar. Exported
  as plain SVG, `--export-plain-svg`, and PDF with text outlined.
- Colour: the brand blue and orange in CMYK values set in Scribus; the
  printer's profile is requested; GIMP photographs stay RGB until the
  Scribus export converts them.
- Export: PDF/X-3 selected in the export dialog, fonts embedded, 3 mm
  bleed, crop marks. The test run in this session wrote a PDF/X-3
  key (`GTS_PDFXVersion`) and a 216 x 303 mm trimmed-plus-bleed page for
  A4; the A5 job repeats the same set-up with 154 x 216 mm
  [S5126]. The printer's own preflight is awaited.

## Checks that gate hand-in

- Text area height is a whole number of baseline steps on every
  master; no local overrides in the styles panel.
- Arabic lines checked letter by letter for joins and numbers.
- `pdffonts` lists every font as embedded.
- Images 300 ppi at placed size; the price table read twice.

## Open items

- The printer returns a proof and a preflight result; the client
  approves the final file.
- The client confirms the annual price before print.
- Paid route: if Scribus fails the Arabic shaping test, the layout
  moves to a paid tool, which needs the owner.

## Choosing

- This example fits: a multi-page print job, two languages, zero
  software cost. It does not fit a job that needs spot colours or
  overprint control beyond what the tools show.
- If a licence is later approved: the same decisions apply; only the
  tool changes. Not a redesign.
- A shorter piece: skip the layout system and use one master page.
- A client with an Adobe workflow: hand over IDML or PDF with fonts;
  check what survives.

## Traps

- Using 3 mm bleed because the example did; the printer names it.
- Trusting a PDF/X-3 flag without the printer's preflight [S18702].

- Treating the example's tool picks as fixed for every job.
- Judging the free route by screen only; print a proof.
