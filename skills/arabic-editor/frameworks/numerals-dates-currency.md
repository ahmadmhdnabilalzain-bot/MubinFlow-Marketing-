# Numerals, dates, currency, phone numbers, units

Verified: 2026-12-14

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
- Code point, Central Bank placement rules, minimum size, colour and
  font support are in the uae-market pack file `dirham-sign.md`
  (plain text; read it before a piece shows the symbol).

## Dates

- Gregorian by default, day then month in words then year:
  10 ديسمبر 2026. Gulf month names: يناير، فبراير، مارس، أبريل،
  مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر، نوفمبر، ديسمبر. The
  Levantine names (كانون الأول, تشرين الثاني) read as another
  country's. [judgment]
- In copy and headlines never "10/12/2026": day and month swap by
  locale. Name the month. A numeric date is allowed only in a data
  field or table, day first (28/09/2023 style), as the uae-market
  pack's `dates-phones-print.md` rules [S36600]; the UAE order is
  always day, month, year.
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

## Settings from the locale data (read 2026-12-14)

The Unicode locale data for Arabic (UAE) gives these patterns. [S13705]

| Item | Pattern or value |
| --- | --- |
| Full date | `EEEE، d MMMM y` (weekday, comma ،, day, month name, year) |
| Long date | `d MMMM y` |
| Numeric dates | day, month, year with a right-to-left mark around each slash |
| Short time | `h:mm a`, twelve-hour, with ص or م |
| Day periods | ص, م; also فجراً, ظهراً, بعد الظهر, مساءً, ليلاً |
| Month names | يناير ... ديسمبر, as listed under Dates above |

Use these as the check for a piece with no sheet entry: a full date
with a Levantine month, a Latin comma after the weekday, or a 24-hour
time beside ص fails the data. The data is a reference, not the client's
brand choice: the sheet still decides which pattern a piece uses.

## Separators and signs: what the layout rules add

- Arabic-Indic digits use ٫ for the decimal and ٬ for thousands; Western
  digits use . and , or the reverse by region, and a thin space is also
  seen as a thousands separator. [S13706]
- Sign, currency and degree marks beside a number take the number's
  direction, so they can jump when the line is reordered; the percent
  sign sits visually on the left of the number in a right-to-left run,
  with no space. [S13706]
- Thin or narrow no-break spaces keep a number and its unit together
  better than an ordinary space. [S13706] [judgment]

## Method for a numbers pass

1. List every number in the Arabic and the English in two columns.
2. Match each pair: value, unit, currency, date, sign. A mismatch is a
   level 3 finding (wrong number).
3. Check digit family, separator and sign against the sheet.
4. Check each date against the pattern table and each time against the
   day-period rule.
5. Check the reading order of every mixed run in the layout proof.
Starting point: the English is the source of truth for the value and
the sheet for the form. Depart when the Arabic is the original (a
local announcement): then the client's figure is the source.
Trap: a spreadsheet that exports Persian forms of four to six, or a
date that was converted by a tool into month-first order.

## Choosing: digit family for a piece

- Sheet says western: keep it everywhere, image and caption.
  Why not Arabic-Indic for authenticity: the sheet already chose.
- Sheet silent, caption for social, mixed Latin names: western digits,
  and ask for the line in the sheet. Why not guess Arabic-Indic: the
  digits meet Latin text and reorder.
- Print piece in formal Arabic, sheet allows Arabic-Indic: one family
  for the whole piece with ٫ ٬ ٪. Why not mix: a phone number or a
  price in the other family reads as an error.
- Subtitles: follow the platform's own style guide for digits and say
  which was applied.
Fits: any copy with a number. Does not fit: the choice of default
digit family for the whole agency; that sits in the UAE market pack.
