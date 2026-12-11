# The business kit: every item and what its file must carry

Unit CK1, round 29. Read 2026-12-11. Sizes and counts are working
values `[judgment]`: the printer's or platform's own sheet always wins,
as `skills/graphic-designer/frameworks/print.md` already says. Sources
are in `sources.md`.

## Where the kit starts

Input is a signed identity: the output of `packages/brand-kit`
(`buildKit`), which gives lockups, four variants, colours, type
tokens and a guide. The kit agent never redraws the mark. Every item
below is a layout of those files plus client facts (names in both
languages, licence details, contacts), set in the registered fonts
(Inter, Noto Sans Arabic, SIL OFL 1.1, `packages/brand-kit/fonts/
registry.json`). The business kit is therefore a template layer
above the brand kit, not a second brand tool.

## One data sheet, many items [judgment]

Collect once, fill everywhere: legal name (English, Arabic), trade
name, licence number and authority as the client states them, TRN if
registered, address (English, Arabic), phones, WhatsApp number, email,
web, social handles, people (name, title, both languages), opening
hours, bank details only if the client wants them printed. A fact
changes in one place; items rebuild. Changes after sign-off need the
client's approval.

## Items

For each: purpose, standard parts, working spec, files out. "Both" means
an English and an Arabic version, designed together.

### Business card

- Parts: name, title, company, phone, email, web; mark; optional QR to
  a vCard or the site. Back: the other language, or the services.
- Size: 90 x 50 mm and 85 x 55 mm are common `[judgment]`; ask the
  printer. Bleed 3 mm, safe 5 mm (`print.md`; one UAE printer states
  both, source S18 there).
- Type minimum: 7 pt for contact lines, 6 pt for the legal line.
- Files out: print PDF (CMYK, bleed, marks), web PNG for share, vCard
  (below), editable source.
- QR: error correction level M or higher, 20 mm minimum on a card,
  quiet zone four modules, black on light with contrast checked
  `[judgment]`. Scan test on two phones is a gate.

### vCard (digital card)

- Format: vCard 4.0, RFC 6350 (read 2026-12-11, rfc-editor.org). Fields
  `FN`, `ORG`, `TITLE`, `TEL`, `EMAIL`, `URL`, `ADR`, `PHOTO`, and
  `LANG`; carry the Arabic name in a second `FN` with `LANGUAGE`
  parameter or in `NICKNAME` if a phone drops the second `FN`
  `[judgment, test on iOS and Android]`.
- Writing it is plain text; no library needed.

### Letterhead (A4)

- Parts: mark top, company details line or footer, page-two mark
  smaller, Arabic version mirrored in layout (not letters).
- Size: A4, 210 x 297 mm; the writing area is the main constraint:
  leave at least 60 per cent of the page clear `[judgment]`.
- Digital: a DOCX template with real styles (heading, body, address
  block), the letterhead in the header and footer, fonts embedded or
  listed; a PDF background for print shops. Print: CMYK PDF.
- Details line: what is shown (licence number, TRN, registered
  address) is the client's decision after confirmation
  (`confirm-items.md`); the designer leaves a slot and a note.

### Envelopes and compliment slips

- DL envelope 110 x 220 mm, C5 162 x 229 mm, C4 229 x 324 mm are the
  usual sizes `[judgment]`; window or not decides where the address
  falls; ask the printer for the window position.
- Compliment slip: one third of A4, 210 x 99 mm, or DL-sized.
- Files out: print PDF with dieline from the envelope maker; envelope
  dielines come from the printer, never drawn (`packaging-and-
  finishing.md`, "The dieline").

### Email signatures

- Facts read 2026-12-11: Gmail allows up to 10,000 characters in a
  signature and accepts an image and text styling (support.google.com,
  Gmail Help, "Create a Gmail signature").
- Build rules `[judgment]`, test in Gmail, Outlook and Apple Mail:
  HTML table layout, inline CSS, 600 px maximum width, text for every
  contact line (never one image of the whole signature), a hosted logo
  with alt text and a fixed width, a light and a dark-mode check, and
  an Arabic block in its own table with `dir="rtl"` and the Arabic
  font stack. Keep under 10 KB of HTML.
- Delivery: an HTML file and an install guide for each mail app; the
  client pastes it themselves (we do not hold their mailbox).
- Disclaimers or legal footers: the client or its lawyer supplies the
  text; the designer places it and does not write it.
- Tracking pixels or links with tracking in a signature are the
  client's call and must be disclosed to it.

### Stamps and seals (artwork only)

- Output: vector artwork of the company stamp or seal (round or
  rectangular), one colour, name in both languages, as the client's
  existing stamp states it.
- Not made here: the physical stamp comes from a stamp maker; what a
  given authority accepts as a company stamp, if anything, is for the
  client to confirm. The artwork is not an official seal and carries no
  claim of legal effect. A digital stamp placed on a document is a
  design choice, not a signature; do not present it as one.
- Files out: SVG and PDF, mono; never redrawn from a photo.

### Presentation and pitch deck

- Parts: title, agenda, 10 to 20 slides from one master with layouts:
  section, text, two columns, image, quote, figures, team, contact;
  speaker notes optional.
- Bilingual: two decks, or one deck with a language per slide pair;
  decide with the client. Right-to-left needs the master built
  right to left, not a flipped copy (`bilingual.md`).
- Source: PPTX with a real slide master and named layouts, so the
  client edits without breaking it. Google Slides is made by importing
  the PPTX (see `print-and-formats.md`). PDF for sending.
- Safe fonts: use the registered fonts and embed or give the client the
  files and licences; a missing font silently changes the layout.

### Brochures, flyers, one-pagers, folders

- Brochure: A4 or A5, 4, 8 or 12 pages (multiples of 4 for saddle
  stitch) `[judgment]`; cover finish and stock chosen with the printer.
- Presentation folder: A4 with a pocket and a die-cut slot for a
  card `[judgment]`; dieline from the maker.
- Roll-up banner: 850 x 2,000 mm is a common size `[judgment]`, with
  the bottom 200 mm kept free of text because the stand covers it.
- Resolution for large format follows the viewing-distance bands in
  `print.md`.
- Files out: print PDF per printer spec, a web PDF at 150 dpi, and the
  editable source.

### Social and WhatsApp Business kits

- Social kit: profile pictures per platform (circle-safe), cover and
  banner sizes, post and story templates in both languages, highlight
  covers. Sizes come from `skills/platform-specs`; do not restate them.
  One design reframed per platform (ledger 4df).
- Source files for the client: a Canva or Figma link is the client's
  choice; we can ship PPTX or PNG with fonts listed `[judgment]`.
- WhatsApp Business: the Business app offers a business profile, a
  catalogue, a greeting message and an away message (read 2026-12-11,
  business.whatsapp.com, "WhatsApp Business App"). Kit items: profile
  picture, cover, catalogue item images in one ratio, quick-reply text,
  greeting and away text in both languages. Character limits are not
  verified here: re-read the WhatsApp Business help pages before the
  build fixes any number. Messages to people are sent by the client,
  never by us (see `LEDGER.md` on contacting real people).

### Invoice and quotation templates

- What we make: layout templates (DOCX, PDF background, Google Doc)
  with fields for the client's accountant or finance system. We do not
  issue invoices and do not hold tax logic.
- Fields to leave, from `skills/managing-director/uae.md` (lines 39 to
  51, Article 59, read there 2026-12-06): the words "Tax Invoice",
  supplier name, address and TRN; client name, address and TRN if
  registered; unique sequential number; date; description; rate and
  amounts in AED; VAT on its own line. Re-read the current rule before
  the build fixes the template; the accountant signs off the fields.
- E-invoicing: dates and providers are stated in that file; a designed
  template is not an e-invoice. If the client must send structured
  e-invoices, the layout is only the human-readable view. Confirm with
  the client's tax adviser.
- Quotation: validity period, scope, exclusions, terms as the client
  supplies them; payment details only as the client states them.

### Office and vehicle signage artwork

- Output: artwork at scale for a sign maker, never the sign. Vector,
  outlined text after the final shaped Arabic is approved, CMYK or
  spot colours named, scale and material in the cover note.
- Office: reception wall, door plates, wayfinding. Vehicle: sides, rear,
  bonnet; the van or car maker's template governs the cut lines.
- Arabic and English on a vehicle: check which side of the vehicle the
  reader sees first and the direction of travel; both languages must
  read correctly from outside. Phone numbers keep Western digits in
  both languages unless the client says otherwise.
- Shop and street signage may need an authority's approval of the
  trade name and wording before fitting. Mark as confirm; see
  `confirm-items.md`.
- Resolution: 1:10 scale at 1,000 dpi equivalent, or the maker's
  scale (`print.md`).

## Proofs that every item must pass [judgment]

- Contact details match the data sheet, character for character.
- Both languages exist where the item shows text, set natively.
- Colour on screen, in the PDF and in the printer's proof agree within
  the tolerance the printer states; CMYK values from the kit are a
  starting point, never exact (`packages/brand-kit/README.md`).
- Minimum sizes from the identity guide hold on the smallest item
  (a card back, a signature logo).
- The editable source opens in the target app and keeps its styles.
