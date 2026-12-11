# Business kit study (round 29, unit CK1)

Read 2026-12-11. Study only: no code or pack changed. Brief:
`docs/briefs/round-29.md`. Owner direction: `LEDGER.md` 4dv.

Files:

- `profile-structure.md`: what a company profile holds, by sector;
  bilingual layout; what we have and what is missing.
- `kit-items.md`: every kit item, its parts, working spec and files.
- `print-and-formats.md`: print specs, finishing, editable formats,
  libraries with licence and price, owner decisions.
- `confirm-items.md`: licence and authority items to confirm.
- `sources.md`: what was read, and what could not be reached.

## What the build must include (top ten)

1. A new agent pack `business-kit-designer` with a profile playbook,
   sector pages (trade, contracting, professional services,
   hospitality, health) and one playbook per kit item.
2. A client data sheet (names in both languages, licence line, TRN,
   people, contacts) with a status per field; one source, every item
   rebuilt from it.
3. A template layer over `packages/brand-kit`: stationery, card, deck
   and signature layouts that read the signed identity, never redraw
   the mark.
4. Bilingual by design: two native editions by default, back-to-back or
   parallel only when chosen; attested-usage check on every Arabic line.
5. Editable sources in every kit: DOCX (letterhead, invoice, quote),
   PPTX (decks), SVG, PDF, fonts and licences. Add PDF/X-1a and X-4
   beside the X-3 we have. IDML only through a human with InDesign.
6. Email signature HTML, vCard 4.0 and QR with a scan-test gate.
7. Invoice and quotation templates with the Article 59 fields left
   for the client's accountant; clearly not e-invoices.
8. A confirm-items gate: no licence number, TRN, certificate or claim
   in a file until the client has confirmed it (`confirm-items.md`).
9. Print hand-off per item: printer's own spec first, proof before the
   run, preflight report saved, cover note.
10. Only allowed licences in code: docx, PptxGenJS, pdf-lib, PDFKit,
    fontkit, archiver (all MIT). Ghostscript, LibreOffice, Scribus,
    sharp's bundle and any paid tool wait for an owner decision.

## Owner decisions raised

- Ghostscript (AGPL) is already run as a separate program by the brand
  kit: accept that use, or replace.
- LibreOffice (MPL) as a check tool; Scribus (GPL) to open IDML.
- sharp: Apache-2.0 declared, bundled library licence to be read.
- InDesign, Canva, Figma seats if IDML or brand-template autofill is
  wanted; prices were not read.

## Not done

- Rules a UAE authority sets for documents and signage (not
  reachable); the sector advertising rules for health.
- WhatsApp Business character limits; QR encoder vetting.
- Prices for paid tools; Pantone and RAL data (see the logo study).
- Any example kit built; the study changes no code.
