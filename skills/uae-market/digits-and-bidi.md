# Digits in Arabic layout: three forms, their bidi class, what to test

Verified: 2026-12-13

Read when a layout, price, phone number, date or percentage sits in
Arabic text, and when someone asks which digits to use, "does the
layout flip the numbers" or why a sign jumped to the wrong side.
Typography of the Arabic text itself is in
[Arabic web typography](arabic-web-typography.md).

## Three digit forms

- European (Latin) digits 0 to 9, U+0030 to U+0039.
- Arabic-Indic digits ٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩, U+0660 to U+0669.
- Eastern Arabic-Indic digits, called Persian or extended, ۰ ۱ ۲ ۳ ۴
  ۵ ۶ ۷ ۸ ۹, U+06F0 to U+06F9 [S96].

Which script uses which, per the W3C: Persian text takes the Eastern
set, Arabic text may take either set, and there is no clear line in
Arabic digit use [S96]. Digit habits of other countries are outside
scope: see [scope](scope.md).

For UAE work: choose European digits as the default for commerce,
prices and phone numbers, and Arabic-Indic digits where the client's
Arabic style or a government template uses them. Use the Persian set
only for Persian-language text [judgment]. One digit set per piece.

## The bidi class of each form

- European digits: EN, European Number [S95][S96].
- Eastern Arabic-Indic (Persian) digits: also EN [S95][S96].
- Arabic-Indic digits: AN, Arabic Number, with the Arabic decimal and
  thousands separators [S95][S96].
- The plus and minus signs are ES; currency signs and the degree sign
  are ET; comma, full stop and no-break space are CS [S95].

Numbers always read left to right, lowest digit on the right, even
inside right-to-left text [S96]. A right-to-left layout does not
reverse them.

## How mixed lines resolve

- Rule W2: a European number that follows an Arabic letter becomes an
  Arabic number [S95]. Latin digits in Arabic copy therefore behave as
  numbers, not as left-to-right text.
- Rule W4: a single separator between two numbers of one type joins
  them: 1,234 stays one number [S95]. Rule W5: terminators next to a
  number join it [S95]. Rule W7: European digits after Latin letters
  become left-to-right [S95].
- A sign with no number before it is a neutral. Neutrals between
  right-to-left and left-to-right text take the paragraph direction
  (rules N1 and N2) [S95]. So the "+" of "+971 50 123 4567" at the
  start of an Arabic line is likely to land at the far end [judgment].
- The W3C warns that signs beside a number may be taken as part of the
  number and that placement depends on region [S96].

## Where the signs sit with Arabic-Indic digits [S96]

- Percent: ٪ goes on the left of the number, no space: ٪١٢.
- Currency signs go on the left and read as part of the number.
- The degree sign goes on the right. A quantity has a space before its
  unit: ٤٥ مم. Arabic separators: ٬ thousands, ٫ decimal.
- With European digits, % may sit on either side: test it.

## What to test, on the exported file

1. Phone: "+971 50 123 4567" inside an Arabic sentence, start, middle
   and end of the line. Where does the "+" sit; does the number keep order?
2. Price and range: "AED 1,250" and "١٬٢٥٠ د.إ", "12-15 كغ".
3. Percent: "25%" and "٪٢٥" at a line end and in a headline.
4. Date and time with slashes or colons: 02/12/2026, 18:30.
5. A flipped layout: the numbers do not mirror; icons that point do.
6. A copy-paste to a plain-text field: digits must keep their order.
7. A second device and a screen reader read-back.

Fix a failure by setting the whole number as one isolated left-to-right
run: a left-to-right isolate (U+2066 to U+2069), a `dir="ltr"` span, or
`bdi` in HTML. A left-to-right mark (U+200E) is the minimal patch
[judgment]. Never fix it by retyping digits in reverse.

## Choosing

Pick the digit set and the fix by the piece [judgment].
- Prices, phone numbers, commerce, UI: European digits, one set per
  piece.
- Government template or an Arabic style guide that uses them:
  Arabic-Indic digits with their own signs (٪ left, ٬ and ٫).
- Persian set: only in Persian-language text.
- A number that jumps: isolate it as a left-to-right run (`bdi`,
  `dir="ltr"` span or isolate U+2066 to U+2069); the mark U+200E is
  the minimal patch [S95][S96].
- Phone with "+" at the start of an Arabic line: test start, middle and
  end; isolate the whole number.
- Mirrored layout: numbers never mirror; pointing icons do.
- Export check: plain-text paste and a second device before sign-off.

Traps
- Retyping digits in reverse to hide a bidi fault.
- Mixing both digit sets in one price line.

