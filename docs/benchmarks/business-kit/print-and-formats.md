# Print specification, finishing and editable source formats

Unit CK1, round 29. Read 2026-12-11. `[judgment]` marks craft values;
`[re-read]` marks something known from memory or a search summary that
the build must read again before fixing a number. Sources are in
`sources.md`.

## What is already covered

- Bleed, safe margin, resolution, CMYK, fonts, PDF/X choice:
  `skills/graphic-designer/frameworks/print.md` (bleed 3 mm and safe
  5 mm at a UAE flyer printer, 300 dpi, embed or outline fonts, ask
  for X-1a or X-4).
- Dielines, foil, emboss, spot UV, lamination, tolerances:
  `skills/graphic-designer/frameworks/packaging-and-finishing.md`.
- Order of work and the twelve printer questions:
  `skills/graphic-designer/playbooks/prepare-print-files.md`.
- Code: `packages/brand-kit/src/print-*.ts` writes one print page with
  bleed and marks, converts to CMYK with a named ICC profile, marks
  PDF/X-3:2002 through Ghostscript, and checks ink and resolution. Its
  own comment says "marked PDF/X-3 by Ghostscript; we do not claim a
  validator has passed it". Keep that wording.

## Gaps found

- Our code marks X-3. The playbook asks for X-1a or X-4. X-3 is a
  third flavour; the build must either say so in the cover note or add
  X-1a. The Ghostscript manual states its device supports PDF/X
  versions 1, 3 and 4 (read 2026-12-11), so X-1a and X-4 are possible
  with the tool we already run.
- Multi-page documents, spreads and imposition are not built.
- No spot-colour layers (foil, spot UV) in code; the playbook says
  build each as a named spot layer. A human step until code does it.
- No Pantone or RAL table. Pantone book values are proprietary
  `[re-read]`: the kit may name a reference (for example "Pantone
  Coated nearest match, printer to confirm") but must not ship a copied
  table. See the logo study for the wider colour question.

## Print specification by item [judgment]

Values are starting points for the first call to the printer.

- Business card: size: 90 x 50 or 85 x 55 mm; stock (gsm): 300 to 400;
  finishing options: matt or soft-touch lamination, spot UV, foil, edge paint.
- Letterhead: size: A4; stock (gsm): 100 to 120 uncoated; finishing options:
  none; check laser-printer fit.
- Envelope: size: DL, C5, C4; stock (gsm): 100 to 120; finishing options:
  window; print inside tint for privacy.
- Compliment slip: size: 210 x 99 mm; stock (gsm): 100 to 120; finishing
  options: none.
- Brochure: size: A4 or A5; stock (gsm): cover 250 to 300, inner 130 to 170;
  finishing options: lamination, spot UV, saddle stitch or perfect bind.
- Folder: size: A4 + pocket; stock (gsm): 300 to 350; finishing options: die-
  cut, lamination, foil.
- Roll-up: size: 850 x 2,000 mm; stock (gsm): banner film; finishing options:
  stand included.
- Vehicle wrap: size: maker's template; stock (gsm): cast vinyl; finishing
  options: laminate; installer's warranty.

- Proof before the run for every colour-critical item: digital proof
  at minimum, press proof for a large run.
- Quantity, lead time and price come from the printer's quote; the
  agency does not guess them. Costing follows `service-routes/`.
- Matching across items: print the card, letterhead and envelope
  from one colour recipe with the same printer where possible; a
  second printer changes the colour.
- Finishing that reads badly in Arabic: foil or emboss on thin
  strokes loses the dots and joins; keep Arabic at the weight tested
  at size, and never foil small Arabic text under 8 pt `[judgment]`.

## Editable source formats

The client buys a profile and a kit and must be able to change a name,
a phone number or a page. Delivering only PDF is not a kit.

- PDF: what it is: fixed layout, print and send; read or opened by: every
  device; our route: code writes it today (`print-*.ts`, `pdf.ts`).
- PDF/X-1a, X-3, X-4: what it is: print-ready PDF subsets (ISO 15930); read or
  opened by: printers; our route: Ghostscript, see above; X-4 `[re-read]`.
- SVG: what it is: vector for logos, signs, QR; read or opened by: browsers,
  Figma, Illustrator; our route: code writes it today (`svg.ts`).
- PNG, JPG, WebP: what it is: raster; read or opened by: everywhere; our
  route: PNG written today (`raster.ts`); others need an encoder.
- DOCX: what it is: Word documents: letterhead, invoice, quotation, profile
  text; read or opened by: Word, Google Docs, LibreOffice; our route: write
  with the `docx` library.
- PPTX: what it is: slides, simple brochures, social cards; read or opened by:
  PowerPoint, Keynote, Google Slides; our route: write with PptxGenJS.
- Google Docs and Slides: what it is: cloud copies of the above; read or
  opened by: a Google account; our route: Drive converts uploaded DOCX or
  PPTX; export types read 2026-12-11 (docx, odt, pptx, odp, pdf).
- IDML: what it is: InDesign's interchange format; read or opened by:
  InDesign; some other tools open it `[re-read]`; our route: see below.
- INDD: what it is: InDesign native; read or opened by: InDesign only; our
  route: never promised.
- AI, EPS: what it is: Illustrator, legacy vector; read or opened by: Adobe
  tools; our route: see the logo study.
- ODT, ODP: what it is: open office formats; read or opened by: LibreOffice;
  our route: by export, on request.

### Google formats [judgment on method]

- Read 2026-12-11 (Google Drive API, export MIME types): Google Docs
  exports as DOCX, ODT and others; Google Slides as PPTX and ODP.
- To give a client a Google Doc or Slides deck, upload a DOCX or PPTX
  to the client's own Drive with conversion `[re-read]`, using access
  the client grants through the app's secure form; never ask for the
  client's Google password. Ownership stays with the client.
- Converted decks lose some effects, fonts and RTL details; open the
  converted file and check the Arabic slide before hand-off.

### IDML decision

IDML is a zip of XML parts that InDesign reads `[re-read]`. We could
write one with a zip library and our own XML. We cannot open it in
InDesign here, so we could not prove it works. Recommendation: do not
promise IDML in the first build. Offer: PDF, SVG, DOCX, PPTX, fonts and
licences. Offer IDML only where a human designer with InDesign makes and
checks it (an owner decision about cost and who does it).

### RTL in editable files [judgment]

- DOCX: set paragraph direction and run language to Arabic, use a
  font with Arabic glyphs, check numerals and punctuation; Word's
  automatic shaping is right, but fallback fonts break joins.
- PPTX: right-to-left is set per paragraph, and the master's placeholders
  must be right-aligned in the Arabic layouts; test in PowerPoint and
  Google Slides.
- Always read back the exported PDF for dots, joins and order (the
  step 11 read-back in the print playbook).

## Libraries and tools: licence and price

Only MIT, ISC, BSD or Apache-2.0 may be a dependency. Licences read
2026-12-11 from the package registries and the repositories' licence
files unless marked `[re-read]`. All prices below are for the code;
none has a charge.

- docx (npm): version read: 9.16.2; licence: MIT; price: free; use: write
  DOCX; status: allowed.
- PptxGenJS: version read: 4.0.1; licence: MIT; price: free; use: write PPTX;
  status: allowed.
- pdf-lib: version read: 1.17.1; licence: MIT; price: free; use: edit and
  merge PDF; status: allowed.
- PDFKit: version read: 0.21.0; licence: MIT; price: free; use: write PDF with
  fonts; status: allowed.
- fontkit: version read: 3.0.0 (repo pins 2.0.4); licence: MIT; price: free;
  use: shape Arabic, outline; status: allowed; already used.
- archiver: version read: 8.0.0; licence: MIT; price: free; use: zip kit
  packages; status: allowed.
- JSZip: version read: 3.10.2; licence: MIT or GPL-3.0-or-later; price: free;
  use: zip; status: allowed under MIT only.
- sharp: version read: 0.35.6; licence: Apache-2.0 declared; bundled libvips
  LGPL `[re-read]`; price: free; use: resize, WebP, JPG; status: owner
  decision until the bundle is read.
- python-docx: version read: 1.2.0; licence: MIT; price: free; use: DOCX in
  Python; status: allowed, but the repo is TypeScript.
- python-pptx: version read: 1.0.2; licence: MIT; price: free; use: PPTX in
  Python; status: same.
- Ghostscript: version read: in use; licence: AGPL-3.0 `[re-read]`; price:
  free for AGPL; commercial licence price not read; use: PDF/X, CMYK; status:
  already run as a separate program; owner decision whether that is
  acceptable.
- LibreOffice: version read: not read; licence: MPL-2.0 `[re-read]`; price:
  free; use: DOCX or PPTX to PDF check; status: owner decision (MPL is not on
  the list).
- Scribus: version read: not read; licence: GPL `[re-read]`; price: free; use:
  open IDML `[re-read]`; status: owner decision.
- Adobe InDesign: version read: not read; licence: proprietary; price: paid
  subscription, price `[re-read]`; use: make and open IDML, INDD; status:
  owner decision.
- Canva API: version read: per `skills/graphic-designer/tools.md`; licence:
  proprietary; price: needs a paid plan; use: brand-template autofill; status:
  owner decision.
- Figma: version read: same file; licence: proprietary; price: plan-based;
  use: design source; status: owner decision.

Cost of the owner decisions: Ghostscript and LibreOffice cost nothing
to run, so the decision is about licence terms, not money; InDesign,
Canva and Figma are monthly seats whose prices must be read at the time
of decision. No figure is stated here because none was read.

## What code can write today, and what it would take

- Today: SVG, PNG, vector PDF, print PDF with bleed and X-3 marking,
  CMYK conversion, preflight, favicon and app icons.
- Add (allowed libraries, small): DOCX templates, PPTX decks, vCard,
  signature HTML, QR as SVG `[re-read]` for a licence-clean QR encoder;
  none was vetted here, so the build vets one.
- Add (human or paid tool): IDML, INDD, foil and spot layers, press
  proofs.
