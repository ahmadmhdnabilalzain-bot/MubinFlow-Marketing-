# Arabic and bilingual report rules

Use when a report, dashboard or chart is read in Arabic. Wording and
tone are with the Arabic editor; this file covers numbers, layout and
direction. Example: [Arabic summary](../../examples/arabic-summary-wajeeh.md).

Decision rule: write the report in the reader's language from the
start, mirror the layout for right-to-left (RTL), keep numerals and
units consistent with the client's own documents, and have the Arabic
editor read the final text.

## Numerals and units
- Choose Latin (0 to 9) or Arabic-Indic (٠ to ٩) digits once per client
  and per document. Many UAE business documents use Latin digits inside
  Arabic text; follow the client's own materials, and do not mix both in
  one table.
- Currency: write AED or درهم consistently; place the amount next to the
  symbol in one order; thousands and decimals use the same separators as
  the English version.
- Percent sign: keep one form; negative numbers carry the minus sign on
  the correct side: bidi can flip "-5%" visually, so test the render.
- Dates: state the calendar (Gregorian unless the client uses Hijri) and
  Gulf time; month names in Arabic have local forms, so check against the
  client's style.

## Layout and charts
- Text direction RTL; tables read from the right: first column on the
  right [S6215].
- Charts: for time on an x axis, many Arabic publications still run
  time left to right; mirror only if the client's house style does.
  Pick one rule per client and state it. Legends and labels sit in
  reading order.
- Mixed text: wrap Latin brand names, URLs and numbers so the bidi
  algorithm does not scramble them (`dir="rtl"` on the container,
  `<bdi>` or `dir="auto"` on inline runs) [S6216].
- Fonts: a font with Arabic shaping, size 10 to 20 percent larger than
  Latin at the same visual weight; check connected letters render.
- Export: test PDF, slide and spreadsheet exports; sheets often reverse
  column order and mangle bidi.

## Process
Draft in English only if the reader reads English; for an Arabic reader
write the findings in Arabic, translate no table headings by machine
without editor review, and keep a glossary of metric names (ROAS,
conversion, reach) agreed with the client.

## Traps
- Machine-translated headings that change a metric's meaning.
- Charts mirrored but axes numbers left Latin and out of order.
- Mixed digits in one table; a decimal comma read as a thousands
  separator.

## Choosing
- Fully Arabic report: fits an Arabic-first client.
- Bilingual side-by-side: fits mixed audiences; doubles length.
- English report with an Arabic summary: fits technical teams reading
  English.

Not run here: no client layouts; the rules come from the W3C pages read
on 2026-12-13.

Sources: [S6215], [S6216].
