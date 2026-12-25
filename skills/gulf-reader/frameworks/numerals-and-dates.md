# Numerals and dates: how a figure reads to a Gulf reader

Verified: 2026-12-10

Read when a line holds a figure, price, date, time, phone number,
measure or Hijri reference. The editor checks digits against the sheet
and the English (see the `arabic-editor` pack);
you check how the figure reads in the market.

## Not yet announced: print the Gregorian date or Hijri-only wording

Rule: a religious date (Ramadan start, Eid, Arafah Day, Hijri New
Year) that the authority has not announced is written one of two
ways: the Gregorian date as "expected", or Hijri-only wording with no
weekday (`1 Shawwal`, `عيد الفطر`). Never print a day taken from a
table or calendar app ("Tuesday"), because the moon decides the day
[S12].
1. Is the date announced? No: do not print a weekday.
2. Choose: Gregorian "expected" date, or Hijri-only wording.
3. Name the source and its date; hold any weekday until the
   announcement, then publish the second version.
Case: `عيد الفطر يوم الثلاثاء` a week before the announcement is
level 3: the weekday is a table day. Fix: `عيد الفطر 1 شوال`, or "Eid
Al Fitr, expected around [the expected date]", with the announced
version ready. See also [locale data](locale-data-and-nlp-releases.md).

## What the reader notices

1. **Digit family.** Gulf readers see both western digits (0 to 9) and
   Arabic-Indic digits (`٠ ١ ٢`) on screen. Mixing them in one line
   or in one price block reads unsteady. The sheet decides; a mix is
   level 4. [judgment]
2. **Price and currency.** `درهم` or `AED` as the sheet says; a
   price read right to left with the currency on the wrong side
   scrambles in mixed lines. Never invent a price.
3. **Dates.** Gregorian is the default in business; Hijri appears for
   religious occasions. Hijri dates move with the moon and differ by
   a day between countries and authorities; never write one from
   memory. [S12][judgment]
4. **Week and weekend.** The UAE working week and weekend are set
   nationally; read the calendar file in [UAE market](../../uae-market/SKILL.md)
   before a line says "this Friday" or "weekend offer".
5. **Time.** `٧ مساءً` and `7 PM` both read; `19:00` reads formal.
6. **Phone numbers.** UAE numbers carry +971; a number read in an
   RTL line can flip. The editor checks the string; you check it is
   the client's number. [judgment]

## Checks

1. List every figure and date; write what the English or brief says.
2. A figure differs from the source: level 3, quote both.
3. A Hijri date, an Eid day or a Ramadan start: do not confirm;
   mark `automated check` with the announcing authority. [S12]
4. A day-and-date pair that cannot be true (a date that is not the
   named weekday): level 3.
5. A count in words, with its agreement: the editor owns agreement;
   report it to the editor if you see it.

## When the standard move is wrong

- Arabic-Indic digits are wrong in a clinic's phone number or a code
  customers will type; western digits are right there. [judgment]
- A Hijri date on a commercial offer is wrong unless the occasion is
  religious, and a religious date is avoided or left out (see
  [sensitivities](sensitivities.md)).

## Worked mini-example

Daleel reel: `خصم ٣٠٪ حتى 15 أغسطس` ("30 per cent off until 15
August"). One figure is Arabic-Indic and one western: level 4, pick the
sheet's digit family. The month name is the Gregorian `أغسطس`, fine.
Result: passed with fixes.

Guidance for marketers, not legal advice; confirm dates with the
announcing authority.

## What the locale data says (read 2026-12-14)

The Unicode locale data for the UAE's Arabic is the nearest thing to
a published default; a brand may choose otherwise, but it is the
baseline you read against.

- Default digits for the UAE Arabic locale are Latin (0 to 9);
  Arabic-Indic is listed as the native option, not the default
  [S13800]. So Latin digits in an Arabic line are ordinary, and
  Arabic-Indic digits are a choice that must then hold on every
  figure of the piece ([digits and bidi](
  ../../uae-market/digits-and-bidi.md)).
- Percent: the pattern is the number then the sign, with a
  direction mark either side, so `30%` and `٣٠٪` are both set forms
  [S13800]. Currency: the pattern puts the number first and the
  currency after it, with a right-to-left mark in front [S13800].
- Gregorian month names are the plain forms: يناير, فبراير, مارس,
  أبريل, مايو, يونيو, يوليو, أغسطس, سبتمبر, أكتوبر, نوفمبر, ديسمبر
  [S13801]. A month written in any other form than these is a
  finding to check against the sheet.
- Date patterns: day month year in words, or day, month, year with
  slashes; the order is day first [S13801]. `12/11` in a line is the
  11th of December only if the sheet says day first; ask, or write
  the month in words.
- Time: `ص` and `م` for morning and evening; `مساءً` for the evening
  and `ظهرًا` for noon [S13801]. A 12-hour time with no marker is a
  finding on a store-opening line.
- The week starts on Monday in the data, with Saturday and Sunday as
  the weekend [S13802]. The federal calendar on the government
  portal names the public holidays and says that the Islamic ones
  follow moon sighting [S13803].

## Holiday dates: what to read and what to say

- Eid Al Fitr runs 1 to 3 Shawwal, with a fourth day when Ramadan
  has 30 days; Arafah Day is the 9th of Dhu Al Hijjah; Eid Al Adha
  is the 10th to the 12th; the Hijri New Year is 1 Muharram; National
  Day is 2 and 3 December [S13803].
- The portal says a holiday that meets another holiday or the weekend
  is not moved [S13803]. So "long weekend" copy on a date that falls
  on a Saturday is a finding: the day off is not added.
- Moon sighting means the date is known days before, not months. A
  campaign built on "Eid on the 20th" a month out carries the risk:
  print the Gregorian date as "expected" or Hijri-only wording, never a
  table weekday, until the authority announces; have two versions.

## Reading a price block

Method: take each figure, say it aloud in the order an Arabic reader
sees it, then check what sits to its left and right.
1. `AED 1,299` inside Arabic: the number and the currency must stay
   together; test the line in the export.
2. A range (`٣٠ - ٥٠٪`): the sign position changes the meaning; one
   sign per figure or one after the range, never both.
3. A discount and an old price: the order a reader sees is old,
   new, saving. Check it was not reversed by the direction.
4. Separators follow the digits: Latin digits take `,` and `.`;
   Arabic-Indic digits take `٬` (group) and `٫` (decimal) [S13800].
   `١,٢٩٩` mixes the two families and is a finding.

## Traps

- A Hijri date typed from memory: it can be a day out; remove it or
  cite the announcing authority.
- "Friday offer" with a 24-hour or Gregorian date that is not a
  Friday: the pair test catches it.
- Phone numbers in Arabic-Indic digits: a customer who copies or
  taps may get a dead link; Latin digits always. [judgment]
- A slash date read as month first by an English reader of the
  bilingual post: put the month in words in both.

## Choosing

- Retail offer or price line: Latin digits and `AED`, month in words.
  Near alternative, Arabic-Indic digits: only when the whole brand
  voice uses them (a heritage or cultural brand), never in a price a
  customer will type or compare with a rival's.
- Religious occasion greeting: no date at all, or the authority's
  date quoted; the day of the week comes with it.
- Event invitation: day, date in words, time with `ص` or `م`, and the
  place; the weekend named only against the calendar file.
- Government or legal-style notice: follow the sheet's digits and say
  nothing the sheet does not hold.
