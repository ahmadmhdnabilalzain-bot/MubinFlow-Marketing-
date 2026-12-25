# Kit mapping, documents, signatures, preflight and tools index (M7)

Verified: 2026-12-14

Read this first for a kit built from a signed guideline, an invoice
template, an editable Arabic template, a signature, a PDF check or a
DTP choice. Start with the playbook, then open the topic. Each file ends
with a "Choosing" part: which brief the option fits, which it does not
and why. The script `../../scripts/signature-check.mjs` checks a
signature file.

## The job, brief to hand-in

- [Guideline to proof](guideline-to-proof.md): read first.

## Topics

- [guideline-to-kit](guideline-to-kit.md): read to map rules to items.
- [einvoice-layout](einvoice-layout.md): read for invoice slots.
- [email-signature-clients](email-signature-clients.md): read for mail
  clients, limits and Arabic.
- [arabic-in-office-tools](arabic-in-office-tools.md): read for Word,
  Excel and slide traps.
- [preflight-profiles](preflight-profiles.md): read to check a PDF.
- [ghostscript-pdfx-switches](ghostscript-pdfx-switches.md): read to
  build a PDF/X file, convert to CMYK, flatten transparency or set
  TrimBox and BleedBox with Ghostscript.
- [email-client-feature-data-css](email-client-feature-data-css.md): read
  for flex, grid, @media, @font-face, border-radius, position or gap in
  mail clients.
- [signature data](email-client-feature-data-signature.md): read for
  padding, font-size, line-height, text-decoration or mailto: links in
  mail clients, and for the Gmail send-as API (`users.settings.sendAs`).
- [digital-business-card](digital-business-card.md): read to make a
  scan-and-save page, a vCard QR or an NFC tag record.
- [vcard-property-registry](vcard-property-registry.md): read to pick a
  vCard property, parameter or value, a second language or an address.
- [email-client-support-tables](email-client-support-tables.md): read
  for Gmail, Outlook, Apple Mail support, dark mode, right-to-left
  signature markup.
- [office-cloud-fonts](office-cloud-fonts.md): read when a brand font
  is missing on staff machines, for cloud fonts, builds and embedding.
- [word-direction-elements](word-direction-elements.md): read for the
  bidi, rtl and bidiVisual elements of a `.docx`.
- [choosing-process-and-finish-by-item](choosing-process-and-finish-by-item.md):
  read to set process and finish per item.
- [dtp-tools-and-dielines](dtp-tools-and-dielines.md): read for Scribus,
  Affinity and vendor templates.

## What was run here

Ghostscript 10.02.1 and qpdf: preflight commands on a test PDF.
Scribus 1.6.1 under a virtual display: a card with bleed exported to
PDF. The signature script and its four tests. Not run: any mail
client, Microsoft Office, Google Docs, Affinity, InDesign, Acrobat
preflight (paid or needing the owner). Google Docs and Apple Mail
help were not read; the caniemail support tables load by script and
were not readable then; the open data behind them was read on 14
December 2026 (see the support tables file). Ghostscript was not
installed for the PDF/X file, which cites the manual only.
