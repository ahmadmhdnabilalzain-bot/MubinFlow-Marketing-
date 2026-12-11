# Skill matrix: the business kit designer

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
proof per skill) and 4eb (right first time; weak quality forbidden).
The shape is that of `skill-matrix-web.md`: the seven fields and the
meaning of `built` are the same. A row is `built` only if its proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

Tools named here:

- **business-kit** (`packages/business-kit/`): writes the kit from a
  signed data sheet and a signed identity; checks every file.
- **brand-kit** (`packages/brand-kit/`): the page writer, print
  preflight and tokens that business-kit uses.
- **The kit review sheet**:
  `skills/business-kit-designer/templates/review-kit-item-proof.md`
  and `skills/business-kit-designer/checklists/review-check.md`.
- **A test**: a vitest test in the package named. The package tests
  need a workspace install; they were read, not run, when this file
  was written, so no pass line below is quoted from a run.
- **A reference set**: ten public brand-stationery and company-profile
  works from leading studios, read for technique only (4eh), kept by
  URL and title.

The agent counts as built only when every row has passed against the
reference set and the owner has seen the proof work (4en). Today no
row has had that last step.

## Summary of state

Built: 3 rows. Partly built: 7. Not built: 2. Rows: 12.

## Rows

### K01. Intake to a signed data sheet

- Mastery: turns a client's loose facts into one sheet in which every
  fact has a status, and refuses to start on an unsigned sheet.
- Proof task: feed the fixture sheet with one field edited at a time
  (unsigned, bad e-mail, missing Arabic line) and read the refusals.
- Measured by: business-kit gate tests (sheet parse and refusal).
- Pass line: every bad edit is refused, each names its field, and the
  reasons come back together; zero kits are built from a bad sheet.
- State: built
- Backed by: packages/business-kit/src/gate.ts,
  packages/business-kit/tests/gate.test.ts,
  packages/business-kit/tests/kit.test.ts,
  skills/business-kit-designer/playbooks/build-the-data-sheet.md,
  skills/business-kit-designer/playbooks/open-the-kit-job.md
- Gap: none for the sheet rules. The intake conversation itself is
  not measured.

### K02. The confirm gate

- Mastery: a licence number, TRN, bank detail, person, address or
  award prints only when the client has confirmed it; nothing else.
- Proof task: build the kit with each sensitive field unconfirmed,
  then search every readable file for the held values.
- Measured by: business-kit gate and kit tests (held list, text scan).
- Pass line: zero held values found in any file; each held item is
  listed by name, never by value, in the manifest.
- State: built
- Backed by: packages/business-kit/src/gate.ts,
  packages/business-kit/tests/gate.test.ts,
  packages/business-kit/tests/checks.test.ts,
  skills/business-kit-designer/playbooks/run-the-confirm-gate.md,
  skills/business-kit-designer/frameworks/what-we-never-state.md
- Gap: none for the typed fields. A fact typed into free prose is
  caught only if it equals a held value.

### K03. Business card and letterhead for print

- Mastery: a card and a letterhead a UAE printer takes without a
  question: bleed, marks, safe margin, ink limit, a real writing area.
- Proof task: build both for the fixture brand and run the print
  preflight on each file; then open the PDFs and read them.
- Measured by: business-kit output tests and the brand-kit print
  preflight; the kit review sheet for the open-and-read.
- Pass line: card 85 x 55 mm with 3 mm bleed and eight marks; zero
  ink in the safe margin; letterhead writing area over 60 percent;
  the reviewer scores the opened PDF 4 of 5 or more on craft.
- State: partly built
- Backed by: packages/business-kit/src/kit-print.ts,
  packages/business-kit/tests/outputs.test.ts,
  packages/brand-kit/src/print-preflight.ts,
  skills/business-kit-designer/playbooks/make-the-business-card.md,
  skills/business-kit-designer/frameworks/card-library.md
- Gap: geometry is tested; whether the design is good is not. No
  printer proof, no reference-set comparison, no scored review.

### K04. Company profile and brochure

- Mastery: a profile that reads as a leading studio's: a clear order
  by sector, set text with real hierarchy, no wall of copy.
- Proof task: build the profile for a trade and a health fixture and
  compare the pages with three reference profiles, side by side.
- Measured by: the kit review sheet (concept, craft, order) by a
  reviewer who did not build it; typeset tests for fit.
- Pass line: sections follow the sector order; zero overflow; the
  reviewer scores 4 of 5 or more on each of concept and craft.
- State: partly built
- Backed by: packages/business-kit/src/profile-pdf.ts,
  packages/business-kit/src/typeset.ts,
  packages/business-kit/tests/typeset.test.ts,
  skills/business-kit-designer/playbooks/write-the-company-profile.md,
  skills/business-kit-designer/frameworks/profile-core-order.md,
  skills/business-kit-designer/frameworks/brochure-library.md
- Gap: order and fit are tested; layout craft is not scored and the
  brochure library has no writer beyond the profile.

### K05. Bilingual editions, Arabic first-class

- Mastery: Arabic is set natively, not mirrored: joins kept, digits
  apart, direction right at paragraph and run level, frames mirrored.
- Proof task: build both editions; open the Arabic DOCX, deck and
  PDF; run the Arabic reader over every Arabic line.
- Measured by: business-kit typeset and kit tests; the gulf-reader's
  attested-usage check on the marked lines.
- Pass line: every Arabic file is right to left in the markup; zero
  glyph the font cannot draw; every Arabic line is attested or held.
- State: partly built
- Backed by: packages/business-kit/src/typeset.ts,
  packages/business-kit/src/labels.ts,
  packages/business-kit/tests/typeset.test.ts,
  packages/business-kit/tests/kit.test.ts,
  skills/business-kit-designer/playbooks/set-the-bilingual-editions.md,
  skills/business-kit-designer/frameworks/bilingual-options.md
- Gap: no native reader has passed the Arabic wording; the check
  marks lines but the attestation step is manual and not yet run.

### K06. Slide deck

- Mastery: a deck with a real master and named layouts that the
  client can edit, with text that splits to fit, not shrink.
- Proof task: build the deck from a long and a short sheet; open it
  in PowerPoint and Slides; edit a slide.
- Measured by: business-kit output tests for the deck; the review
  sheet for the opened file.
- Pass line: master and layouts present; long text splits within the
  budget; every Arabic slide is right to left; it opens in every app named.
- State: partly built
- Backed by: packages/business-kit/src/pptx-out.ts,
  packages/business-kit/tests/outputs.test.ts,
  skills/business-kit-designer/playbooks/make-the-deck.md
- Gap: structure is tested; opening in the two apps is not run, and
  design quality is not scored.

### K07. vCard and QR that scan

- Mastery: a contact code that reads back to the exact payload, large
  enough, dark on light, with a quiet zone.
- Proof task: write the vCard and the card QR; decode the SVG and
  compare the payload; damage the code and see it fail.
- Measured by: business-kit qr and vcard tests (scan-back decode).
- Pass line: the decode equals the payload on the intact code; the
  damaged code and the changed payload both fail; no level L passes.
- State: built
- Backed by: packages/business-kit/src/qr.ts,
  packages/business-kit/src/vcard.ts,
  packages/business-kit/tests/qr.test.ts,
  packages/business-kit/tests/vcard.test.ts,
  skills/business-kit-designer/playbooks/make-the-vcard-and-qr.md
- Gap: none for the code. A phone camera read is not part of the test.

### K08. Email signature

- Mastery: a signature that survives Outlook, Gmail and Apple Mail:
  table layout, inline style, alt text, small, Arabic block right to
  left.
- Proof task: build the signature, run its checks, then paste it into
  three mail clients and send to a test inbox.
- Measured by: business-kit signature checks; a render in each client
  (by hand, recorded on the review sheet).
- Pass line: zero script, tracking pixel or wide table; under 10 KB;
  the three client renders match the sheet's reference screenshot.
- State: partly built
- Backed by: packages/business-kit/src/signature.ts,
  packages/business-kit/tests/outputs.test.ts,
  skills/business-kit-designer/playbooks/make-the-email-signature.md
- Gap: the file checks pass in code; no client render is recorded.

### K09. Editable sources

- Mastery: the client's designer gets files they can edit: IDML with
  named swatches and styles, fonts by name only, bleed set.
- Proof task: build the ten IDML templates and open each in a layout
  application.
- Measured by: business-kit idml tests; an open-and-edit by a
  designer, noted on the review sheet.
- Pass line: ten templates, well-formed, CMYK swatches and paragraph
  styles named, no font file inside; each opens without a repair.
- State: partly built
- Backed by: packages/business-kit/src/idml,
  packages/business-kit/tests/idml.test.ts,
  skills/business-kit-designer/playbooks/deliver-editable-sources.md
- Gap: the XML is checked; no layout application has opened it.

### K10. Invoice, quotation, stamp, signage and social kit

- Mastery: the rest of the kit: a UAE tax invoice and quotation
  template, a stamp, signage artwork, social and WhatsApp sizes.
- Proof task: produce each from the fixture sheet and run the sheet's
  own checks (tax invoice fields, stamp size, sign proportions).
- Measured by: the kit review sheet; no writer exists to test.
- Pass line: each item has its file and passes its row on the review
  sheet at 4 of 5 or more; none is promised that is not made.
- State: not built
- Backed by: skills/business-kit-designer/playbooks/make-signage-artwork.md,
  skills/business-kit-designer/playbooks/make-invoice-and-quotation.md,
  skills/business-kit-designer/playbooks/make-the-stamp-artwork.md,
  skills/business-kit-designer/playbooks/make-social-and-whatsapp-kit.md
- Gap: packs only. business-kit writes no invoice, stamp, signage or
  social file; the file list must say so plainly.

### K11. Print hand-off and printer sheet

- Mastery: files named, checked and sent with the printer's own
  sheet; CMYK stated honestly as a starting point.
- Proof task: build the hand-off for the fixture and read the file
  list against the printer sheet.
- Measured by: business-kit manifest test and brand-kit CMYK and X-3
  checks; the review sheet.
- Pass line: every file in the manifest is hashed and opens; the CMYK
  note states what the file is; the X-3 claim is made only if marked.
- State: partly built
- Backed by: packages/business-kit/src/print.ts,
  packages/business-kit/tests/kit.test.ts,
  packages/brand-kit/src/print-pdfx.ts,
  skills/business-kit-designer/playbooks/hand-off-to-print.md
- Gap: no printer has accepted a file; no validator passes the X-3.

### K12. Design craft against leading studios

- Mastery: the kit looks like the work of a leading studio in the
  field, not a template filled in.
- Proof task: build the kit for three fixture brands; a reviewer
  who did not build it scores each against the reference set.
- Measured by: the kit review sheet, scored by a second reader.
- Pass line: every item on all three kits scores 4 of 5 or more on
  concept and craft, with no critical fault.
- State: not built
- Backed by: skills/business-kit-designer/checklists/review-check.md,
  skills/business-kit-designer/templates/review-kit-item-proof.md,
  skills/business-kit-designer/examples/tharwa-card-and-letterhead.md,
  skills/business-kit-designer/examples/sahaab-profile-and-sheet.md
- Gap: no reference set is kept; no blind scored trial has been run.
