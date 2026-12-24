# Example: bilingual card and letterhead, Tharwa Advisory

Fictional client from `docs/standards/fixture-clients.md`. Licence and tax
numbers are invented and visibly fake. A free-zone firm, professional
services; the managing partner and the business development lead each
get a card.

## The job note

- Items: business card (two people), A4 letterhead with DOCX template,
  DL envelope, compliment slip, email signature with vCard and QR.
- Editions: card has English front and Arabic back; letterhead has two
  versions, English and Arabic, from one grid.
- Licence kind: free-zone authority, as the client states.
- Client's own steps: printing, ordering any stamp, sending anything.

## The direction

- First reader: a founder or finance manager across a meeting table;
  English first, Arabic of equal weight for the owners who need it.
- Read in the studied library: `erik-penser-bank.md` (one ink, strict
  centring), `lux-capital.md` (white card, one red edge),
  `philip-attar.md` (one script per side, equal dignity).
- The average version we left: navy and gold, a foil logo, a skyline
  line-drawing on the back, six contact lines and three social handles.
- Directions written: seven. Built: two. A, heavy uncoated white board,
  one ink, the mark's single green on the edge only; English face and
  Arabic face each hold name, role and two contact lines. B, the ledger
  rule from the mark drawn across both faces as a fine line that
  continues onto the letterhead.
- Chosen: A for the card, with B's rule kept on the letterhead where
  it has room. Reason: an adviser sells calm and exactness, and the
  edge is found by the thumb before the eye, so restraint is the
  price signal.
- The one finish: edge colour. No foil, no emboss.

## Data sheet extract

```
- Legal name EN: Tharwa Advisory | licence.pdf | confirmed
- Legal name AR: ثروة للاستشارات | licence.pdf | confirmed
  (gloss: Tharwa for Advisory)
- Licence line: FZ-FAKE-0001, free-zone authority as stated | to confirm
- TRN: not shown | client chose not to print it
- Hessa, managing partner: direct line and email | agreed to print
- Arjun, business development: direct line | agreed to print
- QR destination: tharwaadvisory.example/contact | confirmed
```

## The card

- Size 85 x 55 mm with 3 mm bleed on the printer's sheet; heavy
  uncoated board from the printer's list, edge painted in the mark's
  green, no lamination and no foil.
- Front English: name, title, company, phone, email, web, mark. Back
  Arabic: the same fields in Arabic, set natively, mark at the same size,
  numbers unmirrored. Type 7 pt for English contact lines, 8 pt for Arabic, and
  no line under 6.5 pt (card bans).
- Licence line absent from the card: the client chose to show it only on
  the letterhead, and it is `to confirm`, so the slot is blank.
- QR to the contact page, on the Arabic face only, error correction
  level Q because uncoated board softens edges; at most 14 x 14 mm with
  a short link; quiet zone four modules; decoded from the rendered
  proof.
- vCard 4.0 with the English name as the first `FN` and the Arabic name
  as the second with a `LANGUAGE` parameter, tied by one `ALTID`; also
  in `NICKNAME`; passes a strict reader, phones not checked.

## The letterhead

- A4 with the mark top left (top right for Arabic), a footer line with
  address and phone, a smaller mark on page two. 62 per cent of the page
  is clear for writing. DOCX template with heading, body and address
  block styles; fonts embedded; a CMYK print background PDF from the same
  colour recipe as the card.
- Details line: licence line slot blank, noted "to confirm"; the final
  PDF is searched for the word "confirm" before the file leaves.

## The compliment slip and envelope

DL 110 x 220 mm window envelope: the window position and dieline come
from the maker's sheet. The slip is 210 x 99 mm, no signature block.

## The email signature

HTML table, 600 px, text for every contact line, a logo at an address the client
hosts, with alt text, an Arabic block in its own table with `dir="rtl"`,
7 KB. Rendered and checked in code; the client's mail apps are marked
not checked; the disclaimer is the client's lawyer's text, placed only
after it was supplied.

## Hand-off note (extract)

We laid out what you gave us. You are responsible for what it says and
for what your licence allows. Printing, ordering a stamp and sending are
yours. The licence line is blank until you confirm it from your licence.
Arabic goes through the Arabic gate (4me).

## Checks run

Contacts matched by the automated second pass; Arabic face read back
at actual size by `packages/arabic-check`, passed after the role line
went from 7 pt to 8 pt; QR decoded and vCard read in code; styles hold in
Word and Google Docs; preflight saved; proof signed by Hessa.
