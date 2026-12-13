# Numerals, dates, currency, phone numbers, units

Read when any number, date, price, phone number, percentage or unit
sits in Arabic copy, a title or a script. The brand's choices are in
the Numbers and formats section of the Arabic brand sheet; this
framework says what to check when the sheet is silent or a piece
departs from it.

## Digit families

- Three families exist: European (0 to 9), Arabic-Indic (٠ to ٩) and
  Eastern Arabic-Indic (۰ to ۹, used in Iran and Afghanistan). [S2]
- Which family is the default for UAE work is set in one place:
  [digits and bidi](../../uae-market/digits-and-bidi.md). The sheet
  fixes one family for the client; this pack does not restate the default.
- Persian and Urdu forms of four, five and six (۴ ۵ ۶) differ from the
  Arabic ones (٤ ٥ ٦). [S2][S6] A ٤ typed as ۴ is a finding: it looks
  almost right and reads wrong to a Gulf reader. [judgment]
- The two families order differently in mixed text: Arabic-Indic
  digits are bidirectional type AN, European ones EN. [S2] So a line
  that mixes families can reorder numbers. One family per piece.

## Separators and signs

- With Arabic-Indic digits: decimal ٫, thousands ٬, percent ٪. With
  Western digits: . and , and %. [S2][S7] The locale data wraps the
  Western percent sign in direction marks so that it stays beside its
  number in a right-to-left line. [S7]
- Ranges and percentages in a right-to-left line reorder easily:
  write "من 10 إلى 15 بالمئة" in words, not "10-15%".

## Currency

- Write "درهم" after the amount, in the form the sheet gives. In
  words the noun follows the number rules in the spelling and grammar
  framework. Do not mix "AED", "د.إ" and "درهم" in one piece.
- The Central Bank unveiled a new dirham symbol on 27 March 2025 [S30];
  it is encoded as U+20C3 in Unicode 18.0, and devices must adopt that
  version before it shows [S31]. Whether the client's platforms and
  fonts show it is untested here.
  Write the word or the form the sheet gives.

## Dates

- Gregorian by default, day then month in words then year:
  10 ديسمبر 2026. Gulf month names: يناير، فبراير، مارس، أبريل،
  مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر، نوفمبر، ديسمبر. The
  Levantine names (كانون الأول, تشرين الثاني) read as another
  country's. [judgment]
- Never "10/12/2026": day and month swap by locale. Name the month.
- Hijri: months محرم to ذو الحجة; a month begins on a sighting, so the
  day can differ by one. [judgment] Write a Hijri date only from the
  client's own calendar or an announcement it names; otherwise name the
  occasion and give the Gregorian date with "تقريباً" if the client
  agrees.
- The letters م and هـ after a year mark Gregorian and Hijri; م also
  abbreviates "مساءً" in a time. Do not put both uses in one line.

## Times

12-hour with صباحاً or مساءً (or ص and م), "الظهر" for noon and "منتصف
الليل" for midnight. Do not mix with a 24-hour form in one piece.

## Phone numbers

- Form: +971 then the number without its leading zero, in groups as
  the client prints them. A number is a left-to-right run inside the
  right-to-left line. [S3] The plus sign and the spaces are weak or
  neutral characters and can jump to the wrong end of the run. [S1]
  Put the number on its own line, or let the designer isolate it in the
  layout with markup. [S1][S3]
- Google's editorial policy does not allow a phone number in the text
  of an ad; it belongs in an extension. [S12]

## Units and quantities

Write the unit in full in copy (غرام, مل, سم) unless the client's
labels abbreviate; Arabic words are compact and hard to abbreviate
without losing meaning. [S10] "كجم" and "كغم" both appear; the sheet
picks one. A number and its unit stay on one line.

## Worked mini-example

Draft caption, sheet digits western: "وفّر ٢٠٪ على القهوة حتى ١٥/١٢".
Findings: Arabic-Indic digits and ٪ against the sheet (error a reader
notices, three places); the numeric date (wrong number risk: read as
day then month it is 15 December; read as month then day it is an
impossible month 15, and the reader may stop; in a right-to-left line
the two numbers can also swap places); fix: "وفّر 20% على القهوة
حتى 15 ديسمبر".

## Failure modes

- Prices in one family on the image and another in the caption.
- A Hijri date written from memory and published a day out.
- Numbers pasted from a spreadsheet in a different digit family.
