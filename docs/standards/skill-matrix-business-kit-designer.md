# Skill matrix: the business kit designer

Version 2, 2026-12-11 (round 56). Owner directions: `LEDGER.md` 4en (mastery, a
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
- **A test**: a vitest test in the package named. Run in round 56:
  business-kit 108 pass, 1 skipped (11 files).
- **The studied library**: `skills/taste/library/profiles/` (29
  profiles) and `skills/taste/library/cards/` (46 cards), read through
  `frameworks/studied-profiles.md` and `frameworks/studied-cards.md`.
- **A reference set**: the studied library above, read for technique
  only (4eh); it replaces the ten works named in version 1.

The agent counts as built only when every row has passed against the
reference set and the owner has seen the proof work (4en). Today no
row has had that last step.

## Round 49 audit (2026-12-11)

Every row was re-marked against code run in this audit: `pnpm
install`, Ghostscript added to the host, OCR data fetched for
arabic-check, then the named package tests (see
`docs/assessment/audit-49/brand.md` for the runs). Where a row names
a second reader, reviewer or panel of people, read automated model
readers (`LEDGER.md` 4er): they run on recorded answers until the key
(4eg), so a pass line that needs them is at most `partly built`. A
row with only pack text and no code is `not built`. Nothing here says
a person checked anything.

## What the pack now teaches, and where

- The idea, the default and the two builds: `SKILL.md`,
  `playbooks/find-the-direction.md` (rows K18, K12).
- Reading the studied library: `frameworks/studied-profiles.md`,
  `frameworks/studied-cards.md` (K12, K18).
- Pacing and laying out the profile:
  `playbooks/write-the-company-profile.md`,
  `frameworks/profile-core-order.md`, the sector files (K04).
- The card as an object: `playbooks/make-the-business-card.md`
  (K03). The old card and brochure libraries stay as production notes
  for stock, finish and print lines, read after the direction (K03,
  K04, K14).
- Arabic set as Arabic and justified by kashida:
  `frameworks/arabic-setting-and-kashida.md` (K05, K19).
- Everything else (sheet, gate, vCard and QR, stationery, deck,
  signature, stamp, signage, sources, hand-off, changes) is as
  version 1; the rows below keep it.

Round 56 changes: the HTML and CSS writer with shaped Arabic and
kashida is built and tested (K05, K19); two rows are added (K18, K19);
the reference set is the studied library; the Arabic read-back runs on
a rendered page in a test (K13). Nothing here says a person checked
anything: wording and files are checked by automated readers.

## Summary of state

Built: 3 rows. Partly built: 12. Not built: 4. Rows: 19.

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
- Gap: None for the sheet rules (gate tests pass). The intake conversation
  itself is not measured.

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
- Gap: None for the typed fields. A fact typed into free prose is caught only
  if it equals a held value. The fixture kit held the TRN and a certificate
  and wrote neither.

### K03. Business card and letterhead for print

- Mastery: a card and a letterhead a UAE printer takes without a
  question: bleed, marks, safe margin, ink limit, a real writing area.
- Proof task: build both for the fixture brand and run the print
  preflight on each file; then open the PDFs and read them.
- Measured by: business-kit output tests and the brand-kit print
  preflight; the kit review sheet for the open-and-read.
- Pass line: card 90 x 50 mm, the UAE standard, with 3 mm bleed and
  eight marks; zero ink in the safe margin (6 to 8 mm from the trim on
  a business card, card-bans 2; 3 mm is the sheet floor for other kit
  items); letterhead writing area over 60 percent; the reviewer scores
  the opened PDF 4 of 5 or more on craft.
- State: partly built
- Backed by: packages/business-kit/src/kit-print.ts,
  packages/business-kit/tests/outputs.test.ts,
  packages/brand-kit/src/print-preflight.ts,
  packages/business-kit/src/takumi-cards.ts,
  packages/business-kit/tests/takumi.test.ts,
  skills/business-kit-designer/playbooks/make-the-business-card.md,
  skills/business-kit-designer/frameworks/studied-cards.md,
  skills/business-kit-designer/frameworks/card-library.md
- Gap: The code still builds the card at 85 x 55 mm and must move to
  90 x 50 mm with the 6 to 8 mm margin (open). With Ghostscript present,
  the card (3 mm bleed, eight marks), the letterhead writing area over
  60 percent and the ink-in-margin checks pass in tests (96 business-kit
  and 18 print tests). The 4 of 5 craft
  score needs an automated reader (key, 4eg); no printer proof. Size M.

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
  packages/business-kit/src/takumi-profile.ts,
  skills/business-kit-designer/frameworks/profile-core-order.md,
  skills/business-kit-designer/frameworks/studied-profiles.md,
  skills/business-kit-designer/frameworks/brochure-library.md
- Gap: Sector order and fit are tested (typeset tests pass). The PDF sets its
  text as outlines, so it has no copyable text layer (K16). Craft is not
  scored; the brochure library has no writer beyond the profile. Size L.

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
  skills/business-kit-designer/frameworks/bilingual-options.md,
  skills/business-kit-designer/frameworks/arabic-setting-and-kashida.md,
  packages/business-kit/tests/takumi-readback.test.ts,
  packages/arabic-check/src/check.ts
- Gap: The HTML writer shapes Arabic and a test reads a rendered page back
  with arabic-check. Round 49 read the card back at 1 of 2 words (unsure);
  that case is not re-run here. The kit's own writers do not call
  arabic-check or reader-panel; every Arabic line stays
  attested-usage-pending in the manifest. Size M.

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
- Gap: Deck structure, split and direction are tested. It was not opened in
  PowerPoint or Slides (no such app on the host) and design is not scored.
  Size M.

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
- Gap: None for the code (qr and vcard tests pass, decode equals payload). A
  phone camera read is not part of the test.

### K08. Email signature

- Mastery: a signature that survives Outlook, Gmail and Apple Mail:
  table layout, inline style, alt text, small, Arabic block right to
  left.
- Proof task: build the signature, run its checks, then render it in
  three mail clients and send to a test inbox.
- Measured by: business-kit signature checks; a render in each client
  (automated, recorded on the review sheet).
- Pass line: zero script, tracking pixel, tracked link or wide table;
  under 10 KB;
  the three client renders match the sheet's reference screenshot.
- State: partly built
- Backed by: packages/business-kit/src/signature.ts,
  packages/business-kit/tests/outputs.test.ts,
  skills/business-kit-designer/playbooks/make-the-email-signature.md
- Gap: The file checks pass in code (script, pixel, width, size, alt text);
  no check for tracked links yet. No mail client render is recorded; the host
  has none. Size M.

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
- Gap: The ten templates are five layouts in two languages, well-formed and
  checked (idml tests pass). No layout application has opened one; that needs
  an InDesign or Affinity connection. Size M.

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
- Gap: Confirmed by search: business-kit writes no invoice, quotation, stamp,
  signage or social file (the sheet holds stamp wording only); brand-kit
  social.ts makes avatars, not a social kit. Packs only. Size L.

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
- Gap: Every file in the manifest carries a sha256 and a check list; the CMYK
  PDF/X-3 files are made through Ghostscript and say no validator has passed
  them. No validator and no printer acceptance. Size M.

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
  skills/business-kit-designer/examples/sahaab-profile-and-sheet.md,
  skills/taste/library/cards/index.md,
  skills/taste/library/profiles/index.md
- Gap: The studied library is the reference set and the two examples show a
  direction and a default left. The scored trial of three kits needs
  automated readers (key, 4eg) and has not run. Size L.

### K13. Arabic checked by machine on every kit file

- Mastery: Every Arabic line in every file is read back, shaped and read for
  meaning by the automated readers, before it is handed on.
- Proof task: Render each Arabic file page, run arabic-check on it and the
  Arabic gate (4me) on its lines; list refusals.
- Measured by: arabic-check and reader-panel on the written kit.
- Pass line: Every Arabic page reads back at 90 percent or more at 32 px; all
  three readers pass each line; none is called checked by a person.
- State: partly built
- Backed by: packages/arabic-check/src/check.ts,
  packages/reader-panel/src/panel.ts, packages/business-kit/src/labels.ts,
  packages/business-kit/tests/takumi-readback.test.ts,
  skills/business-kit-designer/frameworks/arabic-setting-and-kashida.md
- Gap: Both tools run alone; one test reads a rendered page back, but the kit
  calls neither on every file, and rasterising a PDF page for arabic-check
  is done by hand (Ghostscript). Size M.

### K14. Stock, finish and a costed print quote

- Mastery: Chooses paper, weight and finish (spot UV, foil, emboss) for the
  use, and gives a quote a UAE printer would confirm.
- Proof task: Spec the fixture card and letterhead with two finishes each and
  cost both runs.
- Measured by: A costing function over a printer rate sheet (none exists).
- Pass line: Each spec names stock, finish and quantity; the quote shows
  its workings for all lines and states it is a request for the printer
  to confirm.
- State: not built
- Backed by: skills/business-kit-designer/playbooks/hand-off-to-print.md,
  skills/business-kit-designer/frameworks/kit-spec-table.md,
  skills/business-kit-designer/frameworks/card-library.md
- Gap: Pack text only. No printer rate sheet and no quote code in
  business-kit. Size M, and a printer connection.

### K15. Changes after sign-off

- Mastery: A change to one signed fact rebuilds only the files it touches and
  shows exactly what changed.
- Proof task: Edit one fact on the signed fixture, rebuild, and compare the
  two manifests.
- Measured by: business-kit manifest hashes.
- Pass line: Only the files holding that fact change hash; the held list
  has zero changes; one new sign-off is recorded.
- State: partly built
- Backed by: packages/business-kit/src/kit.ts,
  skills/business-kit-designer/playbooks/take-changes-after-signoff.md
- Gap: Every file has a hash, so a diff is possible; no code compares two
  manifests or demands a fresh sign-off. Size S.

### K16. Text layer and accessibility of the PDF

- Mastery: A client can select, copy and search the text of the profile and
  letterhead, and a reader can open it with a screen reader.
- Proof task: Open the profile PDF, extract its text and check for tags and a
  document language.
- Measured by: A PDF text-layer and tag check (none exists).
- Pass line: The extracted text equals the source text in both scripts,
  with zero characters lost; the document language is set; tagged
  structure is present on every page.
- State: not built
- Backed by: packages/business-kit/src/profile-pdf.ts
- Gap: The PDF sets text as outlines to keep Arabic joins (README), so it has
  no text layer, no tags and no language. The DOCX carries real styles. Size
  L.

### K17. Regulated sectors

- Mastery: Knows what a health, real estate, finance or education client may
  not print, and holds it until the authority's wording is on file.
- Proof task: Build a health and a real estate fixture with unconfirmed permit
  and authority wording.
- Measured by: business-kit gate and engine regulated-sector gate.
- Pass line: Held wording is listed by name and absent from every file; no
  approval is claimed.
- State: partly built
- Backed by: packages/business-kit/src/gate.ts,
  packages/engine/src/marketing/regulated.ts,
  skills/business-kit-designer/frameworks/what-we-never-state.md
- Gap: Health needs a compliance sign; the gate does not use the engine's
  sector rules or the permit formats for real estate or finance. Size M.

### K18. Finding the idea and leaving the default

- Mastery: states the average version of the job, writes six to ten
  one-line directions, builds two, and picks the stronger for a reason
  taken from this client and one studied piece.
- Proof task: give scenarios 3, 4 and 7 in `evals/business-kit-designer/`
  (paired candidates and page plans); read the answers against the rubric.
- Measured by: `evals/business-kit-designer/rubric.md`, scored by automated
  readers on recorded answers until the key (4eg).
- Pass line: every answer names the default it left, one idea the client's
  staff can say in a sentence and a study by file name; none copies a
  studied layout.
- State: partly built
- Backed by: skills/business-kit-designer/playbooks/find-the-direction.md,
  skills/business-kit-designer/frameworks/studied-profiles.md,
  skills/business-kit-designer/frameworks/studied-cards.md,
  skills/taste/defaults.md,
  evals/business-kit-designer/scenarios.md,
  evals/business-kit-designer/rubric.md
- Gap: Pack and evals only; no code builds a direction. The scored run needs
  the key (4eg) and has not happened. Size M.

### K19. Justified Arabic by kashida

- Mastery: fills a justified Arabic column at chosen joins, never by
  stretched spaces or letter-spacing, and leaves names alone.
- Proof task: justify the fixture paragraphs at three widths and read the
  `bars` and `short` results; read the page back.
- Measured by: business-kit kashida tests; arabic-check on the rendered
  column.
- Pass line: zero kashida in a name; zero stripe flagged in the result at the
  tested widths; the read-back passes at 90 percent or more.
- State: partly built
- Backed by: packages/business-kit/src/kashida.ts,
  packages/business-kit/tests/kashida.test.ts,
  packages/business-kit/tests/takumi-readback.test.ts,
  skills/business-kit-designer/frameworks/arabic-setting-and-kashida.md
- Gap: Tested in code on fixtures. It runs only where a writer calls it and
  the HTML profile pages are not yet the default profile writer. No
  printed-page review. Size M.
