# Playbook: make the business card

## Trigger

The kit list has a business card for one or more people. Facts come from
the signed data sheet, one line per person.

## Inputs

Data sheet rows for each person (name, title, direct line, email, both
languages, the person's agreement), the identity files, the printer's
sheet, the QR choice.

## Steps

1. Fix the size with the printer: 90 x 50 mm and 85 x 55 mm are common
   [judgment]. Bleed 3 mm and safe margin 5 mm are what one UAE printer
   states; use the sheet you hold, never these by default. Done when the
   trim size and bleed are written from the printer's sheet.
2. Choose the sides: front in the first language, back in the other; or
   one side in both with the services on the back. Done when each side
   has a job.
3. Pick two patterns from the client's category in the
   [card library](../frameworks/card-library.md), before any drawing;
   they differ in one clear way, and each "Not for" line is read
   against the client. Done when the two ids are in the job note.
4. Set the parts: name, title, company, phone, email, web, the mark and
   an optional QR. Done when every line is copied from the sheet with its
   status `confirmed by client`.
5. Type minimums: contact lines 7 pt, the legal line 6 pt [judgment],
   and the identity guide's smallest size for the mark. Arabic needs a
   size where dots stay open; test a proof at actual size. Done when a
   printed or 1:1 screen proof reads without effort.
6. QR, if chosen: follow [vCard and QR](make-the-vcard-and-qr.md);
   20 mm minimum on a card, quiet zone four modules [judgment]. Done when
   a scan test on two phones passes.
7. Build one master per language and a data-driven set per person from
   the sheet, so a new person is a new row, not a new design. Done when
   the master changes once and every card follows.
8. Print finish options go to the printer, not a guess: stock 300 to 400
   gsm, matt or soft-touch, spot UV, foil, edge paint [judgment]. Foil
   or emboss on Arabic under 8 pt is refused. Done when each finish is
   asked of the printer in writing.
9. Export: print PDF with bleed and marks from the brand kit's print
   code, a web PNG for sharing, the vCard, and the editable source. Done
   when the preflight report is saved.
10. Proof each person's card: every contact line matches the sheet
   character by character. Done when a second pass, not yours, ticks
   each line.

## Decision points

- A person has two titles: one per card unless the client says so.
- Name too long for the line: reduce the size within the minimum, or
  break at a natural point; never shorten or re-spell the name.
- Personal mobile on a card: needs the person's agreement on the sheet.
- Client wants a stamp image on the card: artwork only, and only if the
  client chooses; see [stamp artwork](make-the-stamp-artwork.md).

## Quality gate

Contact lines match the sheet; Arabic joined and right to left; minimum
sizes hold; QR scans; colour on screen, PDF and the printer's proof agree
within the tolerance the printer states, with CMYK from the kit used as a
starting point only.

## Output

`design-deliverable` lines for the card: print PDF, web PNG, vCard,
source; the print spec in the hand-off note.

## Failure modes

- A card ordered before the proof is signed; the run is wasted.
- Rich black or tiny reversed Arabic text filling in at press.
- A person leaves; a note on the sheet marks the card withdrawn.

## Effort

First master: half a day; each extra person: minutes after the sheet.
