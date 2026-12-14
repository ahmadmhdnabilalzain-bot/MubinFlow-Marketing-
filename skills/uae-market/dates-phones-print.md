# Dates, phone numbers, country-code fields and print footers

Verified: 2026-12-14

Read when a page, form, invoice or printed sheet shows a date or a
phone number, or when a form asks for a country code. Number validity
and E.164 storage are in [phone numbers](phone-numbers.md); Hijri
dates are in [moving calendar](calendar-moving.md).

## Dates [S31010][S31011]

- The UAE order is day, month, year (DMY), always in that order
  [S31010]. Never month first.
- Copy and headlines: "11 November 2026", no ordinal, no comma
  [S31011]. Wrong: "11th Nov, 2026" and "11/11/26" [S31011].
- Numeric date in a data field or table: 28/09/2023 style, day
  first [S31010]. In marketing copy name the month: a reader used
  to month-first order cannot tell 10/12 from 12/10 [judgment]. The
  Design System's own date page shows "28th Sep, 2023" while its
  content guide drops ordinals; follow the content guide for copy
  [S31010][S31011].
- Times: 12-hour clock, "9am to 5:30pm", not "09:00 AM - 17:30"
  [S31011].
- Numbers in running text: numerals inside a sentence, spelled out
  at the start of a sentence; thousands with commas ("100,000")
  [S31011].
- Money: code first, a space, then the amount: "AED 1,500". Wrong:
  "1500 AED", "Dhs1500" [S31011]. The symbol rules are in
  [dirham sign](dirham-sign.md).
- Machine and proof dates use ISO 8601, `YYYY-MM-DD hh:mm:ss TZ`:
  log files, proof of an action, technical documents read by OCR,
  and the footer of a printed page [S31010]. See "Print footers".

## Phone numbers: display versus storage [S31009]

- Display always with the country code and one space after it:
  "+971 551234567" [S31009].
- Where the area code or mobile prefix is split off (a library or a
  pattern does it), add a second space: "+971 55 1234567" [S31009].
  Marketing sheets often group the rest as 3 and 4 digits
  ("+971 55 123 4567"); that is a readability choice, not the
  Design System pattern [judgment]. One style per asset.
- Link text and the `tel:` target differ: show "+971 55 1234567",
  link `tel:+971551234567`, no spaces in the link.
- Storage: E.164, `+971551234567`, no spaces, no leading 0, plus the
  original string (see [phone numbers](phone-numbers.md)). Display
  is a formatting step on top of storage; never store the spaced
  string as the key.
- Local display for print aimed at residents: the leading 0 form
  "055 123 4567" is how the number is dialled inside the country
  [S92]; use it only where the audience is local and say so in the
  job notes [judgment].

## Country-code fields [S31009]

- Keep the country code in its own field, separate from the number
  [S31009].
- Default it from the user's location or profile preference; for a
  UAE client, default +971 [S31009]. Do not allow an empty value in
  the dropdown [S31009].
- Residents may hold numbers from their home country: let the user
  change the code, but do not ship a long list of codes the client's
  audience will not use [judgment]; the pack does not list other
  countries (see [scope](scope.md)).
- Detect mobile versus fixed with a library, and verify a mobile
  number at profile level (a code sent on adding it) [S31009]. Let a
  user store several numbers with labels (mobile, office) and reuse
  them [S31009].
- Done when: one record for three spellings of a number, a +971
  default, no empty code, and display matching the pattern above.

## Print footers

- Put a proof-of-print stamp in ISO form in the footer of a printed
  page or document: "YYYY-MM-DD hh:mm:ss TZ": date, 24-hour time, then the
  zone [S31010]. The Design System names the use: show
  when a document was printed [S31010].
- The Design System gives the pattern, not the zone text. The UAE
  zone offset was not read from a primary source today, so do not
  hard-code one here; use the offset the printing system supplies.
- Everything else on the sheet keeps the copy rules above: DMY in
  words, 12-hour times, "AED 1,500". The machine stamp is the one
  place a 24-hour ISO date belongs.
- Footers on government pages carry a fixed government contact block;
  see [UAE Design System](
  ../design-foundations/interface/uae-design-system.md).
- Receipts: Central Bank's example is English only, symbol before
  the value, right-aligned amounts [S31000]; see
  [dirham sign](dirham-sign.md).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
