# Playbook: make the invoice and quotation templates

## Trigger

The kit list has an invoice or quotation template. What we make is a
layout with fields for the client's accountant or finance system. We do
not issue invoices, hold tax logic or make an e-invoice.

## Inputs

Signed data sheet, identity files, the client's tax adviser or
accountant, the current rule text the managing director's UAE file
names, the client's word processor and finance tool.

## Steps

1. Ask whether the client is registered for tax and who signs off the
   fields: the client's accountant or tax adviser, not us. Done when the
   name is on the sheet.
2. Re-read the current rule on the required particulars of a tax
   invoice before fixing the template. The managing director pack's UAE
   file holds the sourced list; read it and the date it was read.
   Done when the particulars on file are less than a year old or have
   been re-read.
3. Leave fields, as that list gives them: the words "Tax Invoice",
   supplier name, address and TRN; client name, address and TRN if
   registered; a unique sequential number; date; description; rate and
   amounts in AED; tax on its own line [judgment on wording; the
   accountant confirms]. Done when each field is a named, empty slot.
4. TRN: shown only if the client is registered and confirms the number
   from their certificate. Done when it is `confirmed by client` or the
   slot is blank.
5. Bank details: only as the client states them, character for
   character; a printed IBAN is permanent. Done when the client's
   finance lead has confirmed them in writing.
6. Quotation: validity period, scope, exclusions and terms as the client
   supplies them; payment details only as stated. Done when no term is
   written by us.
7. E-invoicing: a designed template is not an e-invoice. If the client
   must send structured e-invoices, the layout is only the
   human-readable view; confirm with their tax adviser. Done when the
   hand-off note says so.
8. Build DOCX with real styles and table rows that grow, a PDF
   background, and a Google Docs copy by upload when asked. Test with a
   long description and a second page. Done when the totals block stays
   on the last page.
9. Arabic edition, where the client chose Arabic: tables right to left, numbers
   unmirrored. Done when a proof of each language reads right.

## Decision points

- Client asks "is this invoice compliant?": we say we cannot; the
  accountant confirms the fields and the client is responsible.
- Client wants VAT calculated in the template: refuse formulas that
  carry tax logic; give plain fields.
- Window envelope: align the address block with the stationery.

## Quality gate

All particular slots present; no calculation built by us; accountant's
sign-off recorded; the template carries no claim of compliance.

## Output

DOCX and PDF templates in `design-deliverable`, with the fields list.

## Failure modes

- A sample invoice with a made-up TRN that the client then uses.
  Examples use a visibly fake pattern, marked.
- Template totals that shift tax rounding; leave it to the finance tool.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Effort

One day for both templates; more when two languages were chosen.

## Choosing

- Layout with empty named fields: every client. Misfit: a client who
  wants tax logic in it; refuse and use the finance tool.
- Word template: a small firm that fills the form by hand. Misfit: a
  client on a finance system, which produces the document itself; we
  supply the layout brief.
- Quotation separate from invoice: always; terms differ. Misfit: a
  client who asks one file for both, which risks the wrong wording.
