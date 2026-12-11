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

## Data sheet extract

```
- Legal name EN: Tharwa Advisory | licence.pdf | confirmed
- Legal name AR: ثروة للاستشارات [AU pending] | licence.pdf | confirmed
  (gloss: Tharwa for Advisory)
- Licence line: FZ-FAKE-0001, free-zone authority as stated | to confirm
- TRN: not shown | client chose not to print it
- Hessa, managing partner: direct line and email | agreed to print
- Arjun, business development: direct line | agreed to print
- QR destination: tharwaadvisory.example/contact | confirmed
```

## The card

- Size 85 x 55 mm with 3 mm bleed on the printer's sheet; stock 350 gsm,
  matt lamination, no foil on the Arabic side.
- Front English: name, title, company, phone, email, web, mark. Back
  Arabic: the same fields in Arabic, set natively, mark at the same size,
  numbers unmirrored. Type 7 pt for contact lines, 6 pt for the licence
  line.
- Licence line absent from the card: the client chose to show it only on
  the letterhead, and it is `to confirm`, so the slot is blank.
- QR to the contact page, error correction level Q because the matt
  lamination can mute edges; 20 mm; quiet zone four modules; decoded and
  scanned on two phones.
- vCard 4.0 with the English name as the first `FN` and the Arabic name
  as the second with a `LANGUAGE` parameter, tied by one `ALTID`; also
  in `NICKNAME`; checked on iOS and Android.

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

HTML table, 600 px, text for every contact line, hosted logo with alt
text, an Arabic block in its own table with `dir="rtl"`, 7 KB. Tested in
Gmail, Outlook and Apple Mail with screenshots; the disclaimer is the
client's lawyer's text, placed only after it was supplied.

## Hand-off note (extract)

We laid out what you gave us. You are responsible for what it says and
for what your licence allows. Printing, ordering a stamp and sending are
yours. The licence line is blank until you confirm it from your licence.
`[AU pending]` on the Arabic until the attested-usage sheet is attached.

## Checks run

Contacts matched by a second pass; QR and vCard tested; styles hold in
Word and Google Docs; preflight saved; proof signed by Hessa.
