# Framework: reading kashida reports and printed Arabic bars

Verified: 2026-12-11

## When to use it

Two jobs. First, reading the per-line report a justified Arabic column
returns, to decide what to do to the column. Second, checking printed
or proofed Arabic for a bar (kashida, tatweel U+0640) that the signed
text does not hold. Read it with
[Arabic setting and kashida](arabic-setting-and-kashida.md) [S73].

## The report, line by line

Each justified line reports its bars, where they fall, and whether the
line is short (it needed a lot of stretch). Read it with these rules,
which are judgment, not a standard.

- A bar inside the company name or a person's name: re-break the lines
  so the name sits on the last line (never stretched), or take the
  paragraph out of the justified column.
- Two bars in one word: the word is being over-stretched. Narrow the
  measure, or set that paragraph ragged.
- Short lines: count short lines against justified lines (the last line
  is not counted and never stretched). When more than one line in four
  is short, the measure is wrong for this text. Set the paragraph
  ragged, or change the measure and run it again.
- A bar at a join that the font does not draw well, or after a letter
  that does not join to the next: remove it; stretch only at chosen
  joins.
- A short column (a caption under about 60 mm): do not justify; right
  align and leave it ragged. Remove the template's justify flag.

Worked reading. Eight justified lines, three short: 3 / 8 = 37.5 per
cent, above one in four, so the measure is wrong. The fix is ragged
setting or a new measure; fixing line by line would only move the gaps.

## Names are never stretched

A name, a licence spelling, a phone, an email and a title are set at
their normal width. Stretch is added at layout only, in running text;
the data sheet and the copy hold none. Making a name look bigger is a
display-lettering job for the Creative Director on the signed lockup,
never tracking or bars in our file.

## Checking printed or proofed Arabic

1. Read the Arabic name from the photograph letter by letter and write
   it as plain text. Do not copy the file's string; read the image.
2. Compare it with the signed sheet's string by code point. A bar
   between two letters that the sheet does not have is a fault, even
   if the name looks elegant.
3. Check dots, joins and spacing at the printed size; a name that
   reads fine on screen can close up at 8 pt on uncoated stock.
4. Check the digits: phone numbers keep Western digits unless the sheet
   says otherwise. Check each against the sheet, digit by digit.
5. Record per field: read value, sheet value, result. A bar that is
   found goes into the incident note as a fault in the file.
6. Arabic wording goes through the Arabic gate (4me); never say a
   person checked it (see
   automated review (`docs/standards/automated-review.md`)).

## Worked mini-example

Printed name read as three words with a long bar after the first letter
of the first word; sheet has the same letters without a bar. Result:
differs. Cause in the record: the stretch routine ran on a display
line. The file is rebuilt from the signed version with no bars in names.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Read the report and re-break lines: a justified column with names in
  it. Misfit: a short caption, which is set ragged without a report.
- Set the paragraph ragged: more than one line in four short. Misfit: a
  wide measure with long words, where a new measure may fix it.
- Letter-by-letter read of a proof: any printed Arabic name. Misfit:
  a screen-only item, where the file string is the check.
