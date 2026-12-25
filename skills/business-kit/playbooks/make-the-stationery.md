# Playbook: make the stationery

Verified: 2026-12-14 (Wikipedia pages on ISO 216, cards, bleed and
envelopes read today; not the ISO text).

Letterhead, envelopes and compliment slips, from one colour recipe.

## Trigger

The kit list has a letterhead, one or more envelope sizes or a
compliment slip.

## Inputs

Signed data sheet, identity files, the printer's sheet, the envelope
maker's dieline and window position, the client's word processor.

## What the client must give

For the letterhead of the logo service:

- the confirmed logo;
- company details: legal name, address, phone, email and website, and
  the licence number or TRN only if they are to be shown;
- the languages wanted: English, Arabic or both.

It is delivered as a Word file and a print-ready PDF in each language.

## Steps

1. Letterhead, A4 210 x 297 mm: mark at the top, a details line or
   footer, a smaller mark on page two. Leave at least 60 per cent of the
   page clear for writing [judgment]. Done when a typed letter of 300
   words fits with room.
2. Details line: licence number, TRN and registered address show only if
   the client decides after confirmation. Leave a slot and a note when
   unconfirmed. Done when each shown item is `confirmed by client`.
3. Arabic letterhead, where the client chose Arabic: mirrored in layout, not in
   letters; the mark and
   numbers do not mirror. Done when a proof of each language reads right.
4. DOCX template with real styles: heading, body, address block, header
   and footer holding the letterhead, fonts embedded or listed. Done when
   the file opens in Word and Google Docs and a new paragraph takes the
   body style without manual fixes. See
   [editable sources](deliver-editable-sources.md).
5. Print background PDF in CMYK for print shops, from one colour recipe
   shared with the card and envelope; a second printer changes the colour
   [judgment]. Stock 100 to 120 gsm uncoated; check laser-printer fit and
   text at least 10 mm from the edge for an office printer (5 mm is for
   a press run). Done when the
   printer confirms the stock and finish in writing.
6. Envelopes: DL 110 x 220 mm, C5 162 x 229 mm, C4 229 x 324 mm are the
   usual sizes [judgment]. A window decides where the address falls: ask
   the printer for the window position and the maker's dieline. Never draw
   a dieline. Done when the dieline file is in the job record.
7. Print an inside tint for privacy only if the client asks and the
   printer confirms. Done when the choice is recorded.
8. Compliment slip: one third of A4, 210 x 99 mm, or DL sized; the same
   mark and details line, no signature block. Done when it sits correctly
   in a DL envelope.
9. Proof: set a real letter in each chosen language, render it at
   actual size (the client prints one on its own printer), and check
   the first page and the continuation page.
   Done when model readers, shown the render at actual size with the
   panel in [the card playbook](make-the-business-card.md), name the
   sender and a reply route, and a script confirms every character
   against the sheet.

## Decision points

- Client wants the licence line on the letterhead: ask which authority
  and kind of licence; some documents ask for it and the rule differs by
  emirate and type, so ask, never state a rule [judgment].
- Business cards and the company stamp inside the logo package: they
  follow the logo's confirmation and the questions in
  [the card playbook](make-the-business-card.md) and
  [stamp artwork](make-the-stamp-artwork.md); stationery is separate.
- Client wants the stamp area: leave a blank box; artwork comes from the
  stamp playbook if they choose it.
- Window envelope for invoices: coordinate with the invoice template so
  the address block lines up with the window.

## Quality gate

Details match the sheet; 60 per cent clear; styles hold in the DOCX;
Arabic version has direction set at paragraph and run level; printer
confirms stock, sizes and window.

## Output

`design-deliverable` lines: letterhead PDF background, DOCX template,
envelope and slip print PDFs with the maker's dielines, source files.

## Failure modes

- Letterhead too heavy; clients cannot write on it.
- Fallback fonts break Arabic joins in Word; embed the font or give the
  client the files and licences.
- Unprinted margin on a desktop printer cuts the footer.

## Effort

One day for the set; one more for each extra envelope.

## Choosing

- Print background PDF plus DOCX template: a firm that prints letters
  at the office and in a shop. Misfit: a firm that only emails, which
  needs the DOCX alone.
- Pre-printed letterhead on 100 to 120 gsm: a printed letter. Misfit:
  an office laser printer with a tight edge; keep 10 mm clear.
- Window envelope: invoice mailings. Misfit: personal letters, which
  take a plain envelope and a printed address.
- Inside tint: a privacy ask from the client. Misfit: a default; it
  adds cost.

## Sourced figures and traps

- Letterhead A4 (210 by 297 mm), compliments slip one third of A4,
  envelope DL or C5 [S15813][S15816]. The A series halves each time:
  A5 is half of A4 [S15813].
- A4 folded into three goes in a DL envelope; folded once into A5 it
  goes in a C5 [S15813] [judgment: DL fit].
- Bleed 3 mm unless the printer states another [S15815].
- Trap: a letterhead with a footer inside 10 mm of the edge; desktop
  printers cannot print there when the client prints the letter in
  house; keep text within the safe area.
- Trap: an envelope window that does not line up with the address
  block when folded; fold a dummy.
