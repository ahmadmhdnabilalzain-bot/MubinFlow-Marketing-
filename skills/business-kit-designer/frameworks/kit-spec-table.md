# Framework: kit spec by item

Verified: 2026-12-11

## When to use it

For the question list the client takes to its printer and for the first
draft of the file.
Every number is a starting point [judgment]: the printer's or platform's
own sheet always wins. Never print a number from this page that the
printer's sheet contradicts.

## Print items

- Business card: 90 x 50 mm (UAE standard) [S40609]; stock 300 to
  400 gsm; matt or soft-touch lamination, spot UV, foil, edge paint;
  type sizes and margins per card bans (`docs/standards/card-bans.md`).
- Letterhead: A4 210 x 297 mm; stock 100 to 120 gsm uncoated; usually no
  finish; keep text 10 mm from the edge for an office printer (5 mm for
  a press run).
- Envelope: DL 110 x 220 mm, C5 162 x 229 mm, C4 229 x 324 mm; stock 100
  to 120 gsm; window optional; inside tint for privacy if wanted;
  dieline from the maker.
- Compliment slip: 210 x 99 mm or DL sized; stock 100 to 120 gsm; no
  finish.
- Brochure: A4 or A5; 4, 8 or 12 pages; cover 250 to 300 gsm, inner 130
  to 170 gsm; lamination, spot UV, saddle stitch or perfect bind.
- Folder: A4 with pocket; stock 300 to 350 gsm; die-cut, lamination,
  foil; dieline from the maker.
- Roll-up: 850 x 2,000 mm; banner film; stand included; bottom 200 mm
  free of text.
- Vehicle wrap: the maker's template; cast vinyl; laminate; installer's
  warranty.

## Arabic type minimums [judgment]

Arabic at the same point size looks smaller than Latin; set it larger.
- Card type: see card bans (`docs/standards/card-bans.md`)
  (ruling 5); a legal line counts as a contact detail.
- Body text on letterhead, brochure and profile: 9 pt minimum for
  print, 10 pt for a long text; line space 1.5 to 1.8 times the size.
- Foil or emboss on Arabic: large, thicker strokes only.
- Check on the smallest item and the printer's proof, not on screen.

## Common rules

- Bleed 3 mm and a 5 mm safe margin inside the trim for kit items other
  than the business card (folds and stitched books keep the larger fold
  and creep margins); the printer's own number wins. A
  business card keeps 6 to 8 mm from the trim to any text, icon or
  logo (card-bans 2).
- Resolution: 300 dpi at final size for near view; large format follows
  viewing-distance bands.
- Proof before the run for every colour-critical item: digital proof at
  minimum, press proof for a large run.
- Quantity, lead time and price come from the printer's quote.
- Matching: print the card, letterhead and envelope from one colour
  recipe, with the same printer where possible.
- Finishing on Arabic: foil or emboss on thin strokes loses dots and
  joins; never foil small Arabic text.

## Digital items

- Email signature: HTML table layout, 600 px maximum width, inline CSS,
  under about 10 KB; Gmail's own limit is 10,000 characters [S1].
- QR: error correction M or higher; M is 15 per cent, Q is 25 per cent
  [S4]; at most 14 mm on a card (card-bans 92); quiet zone four modules
  [judgment].
- Web PDF of the profile: under 10 MB for email [judgment]; check the
  client's mail limit.
- Deck: 10 to 20 slides from one master.

## Proofs every item passes [judgment]

- Contact details match the data sheet, character for character.
- Every language the order chose exists where the item shows text,
  set natively.
- Colour on screen, in the PDF and in the printer's proof agree within the
  tolerance the printer states; CMYK values from the kit are a starting
  point, never exact.
- Minimum sizes from the identity guide hold on the smallest item.
- The editable source opens in the target app and keeps its styles.

## Worked mini-example

A 90 x 50 card ordered from a printer whose sheet says 85 x 55 and 2 mm
bleed. The sheet wins: rebuild at 85 x 55 plus 2 mm bleed, keep the QR
at 14 mm or less, and re-run the type minimum on the shorter side.

## When the standard move is wrong

An unusual size (square card, folded card) changes the type minimums and
the die. Have the client get the printer's template before touching the
layout.

## Choosing

- This table before the printer's sheet arrives: any new kit job.
  Misfit: a printer whose sheet is already in hand; the sheet wins.
- 90 x 50 card: a standard card. Misfit: a printer stocking 85 x 55
  only, where the sheet decides.
- Saddle stitch: up to 48 pages in multiples of four. Misfit: over 48
  pages, which take the binding the printer's sheet confirms.
- Arabic minimums: any small item. Misfit: none; check on the proof,
  not on screen.
