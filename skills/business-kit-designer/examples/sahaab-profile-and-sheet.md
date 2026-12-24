# Example: health profile and data sheet, Sahaab Skin Clinic

Fictional client from `docs/standards/fixture-clients.md`. All numbers
and licence patterns are invented and visibly fake. The profile is a
standard band (14 pages in the file; a stitched print takes 16) in two
editions, because the client chose Arabic and English (5bf).

## The job note

- Items: 14-page company profile, business cards for the three doctors
  and the operations manager, letterhead, email signature.
- Editions: two, one per language; Arabic first for patients who read
  Arabic, English first for corporate health buyers [judgment].
- Licence kind: mainland health facility, as the client states. The
  facility licence details come from its own document; we show nothing
  until Dr Reem confirms.
- Printer: client's printer; sheet received, bleed 3 mm, safe margin 5 mm
  on its sheet.
- Client's own steps: printing, sending the profile, any approval from
  the health regulator for advertising wording.
- Revision: two included rounds; more by new order.

## The data sheet (extract)

```
- Version: 2, 2026-12-14
- Signer: Dr Reem, medical director (named by the client)
- Legal name EN: Sahaab Skin Clinic | clinic-licence.pdf | confirmed
- Legal name AR: عيادة سحاب للجلدية | clinic-licence.pdf |
  confirmed (gloss: Sahaab Clinic for Dermatology)
- Licence number: FAKE-0000-01 | clinic-licence.pdf | to confirm
- Issuing authority: as the licence states | to confirm
- Registered address EN and AR: Jumeirah, Dubai, line as on the licence
  | confirmed
- WhatsApp: +971 00 000 0000 (fictional) | confirmed
- Doctor 1 title and registration: as the regulator shows it | to confirm
- Doctor photographs: licensed by the client, signed consent | confirmed
- Before-and-after gallery: not shown
- QR destination: sahaab.example/book | confirmed
```

Three lines wait for the client; the print file for the doctor cards is
not made until the titles are `confirmed by client`.

## The direction

- First reader: a patient or a corporate health buyer, deciding whether
  to book; Arabic edition first for Arabic readers.
- Read: `punch-moral-education.md` (quiet, technical, large thin
  numerals), `lomax-teach-plus.md` (many faces, no poster child) and
  `doctors-studio.md` from the cards (softness where the category is
  sharp), all in the studied library.
- The average version we left: a smiling stock model on the cover, a
  teal gradient, a row of treatment icons, before-and-after pairs, the
  Arabic flipped from the English with stretched spaces.
- Directions written: eight. Built: two. A, the soft arc of the cloud in
  the signed mark becomes the frame for every portrait and the rule
  under every heading, on warm uncoated stock with one blush accent.
  B, the profile as a consultation card: one question a patient asks
  per spread, answered in plain words.
- Chosen: A, with B's questions kept as the headings of pages 6 and 7.
  Reason: the three doctors are the proof, and the arc lets fourteen
  staff portraits read as one calm set; the client's reception staff
  can say "the cloud holds everyone".
- The loud spread: pages 4 and 5, the doctors, reversed on the blush.
- Numbers as pictures: "3 doctors" and "1 clinic, Jumeirah" at page
  size on page 3; nothing else is large.
- Arabic: titles at the scale of the English, body right-aligned and
  ragged; page 3's single long paragraph justified by kashida, the
  clinic's name untouched.

## The profile page plan

1. Cover: the name in Arabic and English, the mark, "Dermatology and
   aesthetics, Jumeirah", year.
2. Contents.
3. Who we are: one clinic, 14 staff, three doctors, founded as the
   licence shows (to confirm); three checkable facts.
4 to 5. The doctors: photo, name and title in both languages, specialty,
   languages spoken. Titles `to confirm`.
6. What we treat, in plain words: consultations, laser hair removal,
   acne and pigmentation programmes, injectables. No outcome claims.
7. The patient journey: book, visit, follow up.
8. Facilities and equipment, as the client lists them.
9. Hours, insurance networks as the client states them, emergency route.
10. Credentials page: the facility licence line shown only after the
    confirm; no certification implied.
11. Contact: address, phone, WhatsApp, QR to booking.
The Arabic edition, a separate file, runs the same plan from the
right. Pages 12 to 14 are not set out in this extract.

Cut and why: the results gallery (no regulator approval route on file),
the "best clinic" line (a superlative claim; `compliance` first), and
page 4's quote from a patient (consent not on file).

## What went to `compliance`

The services list, the patient journey wording and the doctors' titles,
before the client saw a proof. Its answer is attached to the job record.

## Hand-off note (extract)

We laid out what you gave us. You are responsible for what it says and
for what your licence allows. We have not checked it against any
authority and make no claim that it is approved or compliant.
Printing and sending are yours. Arabic goes through the Arabic
gate (4me).

## Checks run

Contact lines matched the sheet by the automated second pass; QR decoded
from the rendered proof; Arabic pages rendered and read back by
`packages/arabic-check`, passed at every size; wording checked by
automated readers; thumbnail sheet matches the pace plan; the web PDF
under 10 MB; DOCX source opened in Word and Google Docs; preflight
saved. Three items remain `to confirm`, so the doctor cards stay
unprinted.
