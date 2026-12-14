# Hierarchy and numerals

Use when a page feels flat or noisy, when prices and figures appear,
or when a page mixes ٠١٢ and 012 digits.

Map: hierarchy from "Hierarchy"; digits from "Numerals"; currency from
"Dirham sign"; tables from "Figures in tables".

Verified: 2026-12-13

## Hierarchy

- Three levels per screen: the one thing (headline or price), the
  support (sub-head, key facts), the rest (body, captions). A fourth
  level needs a reason. [judgment]
- Separate levels by two cues, not one: size step of at least 1.25 plus
  weight (400 vs 600) or colour. One cue alone decays on a phone.
- Weights in use: 400 body, 500 labels and UI, 600 or 700 headings.
  Four weights at most on a page; two families at most. [judgment]
- Contrast of text to background: 4.5:1 for body, 3:1 for text of 24 px
  or 18.66 px bold and up [S11].
- Scanning is not always an F; users take the path of least effort when
  nothing guides them, so put the headline, the price and the action on
  that path [S43].
- A page passes the squint test when blurred to 8 px: the one thing is
  still the first thing seen. [judgment]

## Numerals

Two sets appear in the UAE: Western (0 1 2) and Arabic-Indic (٠ ١ ٢)
digits; the W3C Arabic layout requirements describe the families and
their use [S57]. All 32 Arabic faces in the catalogue carry ٠–٩ (checked
in each font's cmap [S3]).

- Decision rule: use one set inside a run, and one set across a page.
  Default: Western digits for prices, phones, dates and tables, because
  copy, forms and payment fields use them; Arabic-Indic for editorial,
  poster and heritage copy when the brief says so. [judgment]
- Never mix sets inside one number or one phone number.
- Phone numbers, codes and prices set `dir="ltr"` in an RTL block, or
  wrap in `<bdi>`, so the order holds [S58][S68].
- Digit width: tables and prices use `font-variant-numeric:
  tabular-nums lining-nums` [S25]. Built and run: the computed value
  read back as `tabular-nums`.
- Check the face: not every face has tabular figures. Test a column of
  1111 over 8888 and compare widths.

## Dirham sign

- The UAE dirham sign is U+20C3, encoded in Unicode 18.0 on 16
  September 2026, per two third-party tracking pages [S72][S73].
- None of the 108 font files measured for this pack (every catalogue
  family and more) contains U+20C3 (cmap checked, 2026-12-13) [S3].
- Default: write "AED 1,250" or "١٬٢٥٠ د.إ" in text. Use the symbol only
  as an SVG with an accessible name, or a font that carries it.
  Trap: an unstyled U+20C3 shows as a missing-glyph box on most devices.
- The Central Bank's rules for the symbol (left of the number, same
  height, baseline and weight as the digits, 12 px minimum, never
  beside "AED", not a logo or brand mark) are in the `uae-market` pack:
  [dirham sign](../../uae-market/dirham-sign.md) [S31000][S31008].
- Where the symbol is an SVG: size it to the digit height (`1cap` or
  `1em` box tuned to the font's digits), align to the baseline, give
  it the digits' colour and an accessible name, and keep a no-break
  space between it and the number [judgment].

## Figures in tables

- Right-align numbers in LTR and left-align them in RTL: use
  `text-align: end`, which follows the document direction [S21].
- Same decimals down a column; units in the header, not each cell.
- Negative values: a minus sign (−), never brackets alone, plus a
  colour only with a second cue.

## Read today (2026-12-14)

`font-variant-numeric` accepts `tabular-nums`, `lining-nums`,
`oldstyle-nums`, `slashed-zero`, `ordinal` and fraction values [S16009].
A face may not carry the feature; the 1111 over 8888 test in this file
is how to find out. Proportional figures in a price list make columns
ragged.

## Choosing

- Western or Arabic-Indic digits: Western for prices, phone numbers,
  dates, tables and forms, the default in UAE commerce; Arabic-Indic for
  editorial, poster, heritage or a brand that has chosen them. One set
  per page; never inside one number.
- Dirham: write "AED 1,250" or "د.إ" in running text; the new sign only
  as an SVG with an accessible name, until the fonts in use carry it.
- Levels: two levels for a card; three for a page; a fourth only for a
  reason the reader can name.
- Cue pair: size plus weight for headings; colour plus weight for
  labels; never colour alone.
- Table numbers: tabular figures, aligned to the end edge, same
  decimals, units in the header.

Traps: a hero price in proportional figures beside a tabular table; a
phone number reversed in an RTL block; a mixed digit set in one
price; contrast lost on a lighter weight.
