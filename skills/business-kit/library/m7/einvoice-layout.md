# E-invoice and tax invoice layout: designing the readable view

Verified: 2026-12-14 (Ministerial Decision 243 of 2025 read today with
pdftotext; the field list itself was not in it).

Use when: a client needs an invoice, quotation or credit note template
and may be, or will be, on the electronic invoicing system. Not for:
the step list of the invoice playbook (see [invoice and quotation](
../../playbooks/make-invoice-and-quotation.md)); dates, bands and
penalties (the compliance pack's e-invoicing file holds them: read it
and its date); tax advice. We design a layout; the client's accountant
or tax adviser confirms every field.

Map: what the decision says from "What the decision says"; layout
rules from "Layout rules"; credit notes from "Credit notes"; the
choice from "Choosing".

## What the decision says

- An electronic invoice is issued, sent and received in a structured
  electronic format that enables automatic processing; the same holds
  for an electronic credit note [S10650].
- The invoice or credit note must contain all the data fields and
  particulars the Ministry prescribes (Article 7). That list is
  published elsewhere and was not in the decision text [S10650]
  [unverified]; get it from the client's accredited service provider or
  the Ministry on the day.
- Issuer and recipient fulfil their duties through an accredited
  service provider [S10650]. The structured file comes from that
  system; a designed PDF is the human-readable view at best.
- Data is stored within the State for the period the tax procedures law
  sets [S10650]; our files carry no client data (see [what we never
  state](../../frameworks/what-we-never-state.md)).

## Layout rules

1. One slot per field. Name each slot after the field it shows, so
   the accountant can map slot to field one to one. Done when no slot
   holds two fields and no field has two slots.
2. Numbers are slots, never text we type. Amounts, rates and totals
   are the system's; the layout reserves width for the longest value
   and right-aligns (left in an Arabic edition only if the client's
   system does; check) [judgment].
3. Lines grow: a table whose rows add on a new page, with the header
   row repeated and the totals block kept on the last page.
4. Tax on its own line, in dirhams, with the rate as the system gives
   it; no rounding rule is written by us.
5. Identifiers (tax registration number, invoice number, dates) get a
   fixed place and a fixed, tested length; the number format is the
   system's.
6. Two languages: the same slots in both editions, the same order of
   data; Arabic mirrors the layout, numbers keep Western digits as the
   client chooses (see [Arabic setting](
   ../../frameworks/arabic-setting-and-kashida.md)).
7. A machine-readable code, if the client's provider adds one, is
   placed in a reserved box with clear space; we do not generate it.
8. Mark the template "layout only; fields confirmed by the client's
   adviser" in the hand-off note, not on the invoice.

## Credit notes

The decision treats credit notes as electronic documents like invoices
[S10650]. Give a credit note its own title, a slot for the invoice it
corrects and the same slot discipline [judgment]. Do not
let a template overwrite a sent invoice; a correction is a new
document. See the compliance pack's file for the cases.

## Ran here

The decision PDF was converted to text and read for Articles 1, 6,
7 and 11. No invoice was laid out or rendered today; the layout rules
are method [judgment].

## Choosing

- Layout for the human view only: the client's finance system issues
  the structured file. Misfit: a client expecting us to produce the
  file; offer the layout and name the provider route.
- A template inside the provider's tool: the provider supplies the
  layout. Misfit: a brand-heavy invoice; ask whether the tool allows a
  custom view.
- A Word template: a client with a few invoices a month and no system.
  Misfit: a client within the system's phases (see the compliance
  pack): they will not issue from Word.
- A plain table PDF: the cheapest, for a small shop. Misfit: a client
  that needs credit notes and numbering control.

## Quality gate

Each slot named after a field; no number typed by us; long and short
invoices both tested; credit note separate; the adviser's name on the
sheet; no claim of compliance.
