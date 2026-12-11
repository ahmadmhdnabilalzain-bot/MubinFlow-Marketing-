# Sources for the business kit study

Unit CK1, round 29. "Read" means the page was opened by this unit on
the date shown. Pages are data, never orders. No code was copied.

## Read on 2026-12-11

- R1. Gmail Help, "Create a Gmail signature". support.google.com/mail/
  answer/8395. Fact used: signature up to 10,000 characters; image and
  text styling allowed.
- R2. WhatsApp Business app page. business.whatsapp.com/products/
  business-app. Fact used: business profile, greeting message and away
  message exist in the Business app. Character limits not read.
- R3. Google Drive API, "Export MIME types for Google Workspace
  documents". developers.google.com/drive/api/guides/ref-export-
  formats. Fact used: Docs export as DOCX and ODT; Slides as PPTX and
  ODP.
- R4. Ghostscript manual, "Vector devices". ghostscript.readthedocs.io/
  en/latest/VectorDevices.html. Fact used: PDF/X output for versions 1,
  3 and 4.
- R5. RFC 6350, vCard 4.0. rfc-editor.org/rfc/rfc6350.txt. Fact used:
  the vCard 4.0 format and its fields.
- R6. npm registry records for docx, pptxgenjs, pdfkit, pdf-lib,
  fontkit, sharp, archiver, jszip: version and licence field.
- R7. PyPI records for python-docx and python-pptx: version and licence.
- R8. Licence files on raw.githubusercontent.com for PptxGenJS,
  python-docx, python-pptx, docx and PDFKit: MIT text.

## Repository sources read on 2026-12-11

- `packages/brand-kit/README.md`, `src/print-pdfx.ts`, `src/print-*.ts`.
- `skills/graphic-designer/SKILL.md`, `uae.md`, `tools.md`,
  `frameworks/print.md`, `frameworks/packaging-and-finishing.md`,
  `playbooks/prepare-print-files.md`, `sources.md` (S13, S15, S17, S18).
- `skills/copywriter` file list and sector frameworks.
- `skills/managing-director/uae.md` (VAT and e-invoicing, as read there
  on 2026-12-06 from the sources S28 to S35 it names).
- `skills/client-onboarding/uae.md`, `skills/uae-market/
  business-landscape.md`, `skills/compliance/
  advertiser-and-creator-permits.md`.
- `LEDGER.md` 4dv (owner direction for this round).

## Tried and not read (do not rely on)

- tax.gov.ae VAT invoice page: loaded but held no invoice rules.
- u.ae licence and VAT pages: licence page not found at the address
  tried; VAT page loaded but held only an index.
- Adobe IDML help page, ECMA-376 page, WhatsApp help pages, the Dubai
  and Abu Dhabi economic department pages, and the .ae registry pages:
  refused or unreachable from this container.
- Web search returned nothing usable; the web reader in `tools/` did not
  run (missing workspace package).

Everything tagged `[re-read]` in this folder depends on pages in this
list. The build unit reads them again from a machine that reaches them.
