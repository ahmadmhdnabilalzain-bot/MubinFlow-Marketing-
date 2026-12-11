# Numerals and dates: how a figure reads to a Gulf reader

Verified: 2026-12-10

Read when a line holds a figure, price, date, time, phone number,
measure or Hijri reference. The editor checks digits against the sheet
and the English (see the `arabic-editor` pack);
you check how the figure reads in the market.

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
   mark `person to confirm` with the announcing authority. [S12]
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
