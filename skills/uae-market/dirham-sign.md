# The dirham sign: code point, Central Bank rules, fonts

Verified: 2026-12-14

Read when a price, an invoice, a price tag, a receipt, an ad or a web
page shows the new dirham symbol, or when a client asks "is the symbol
allowed here". Money rules are in [money](money.md); digit direction
is in [digits and bidi](digits-and-bidi.md).

## Facts (read today)

- Code point U+20C3, name UAE DIRHAM SIGN, general category Sc,
  bidi class ET, in the Currency Symbols block (U+20A0 to U+20CF)
  [S31002]. UTF-8 bytes E2 83 83; decimal 8387; HTML `&#8387;`
  [S31014].
- Added in Unicode 18.0, released 16 September 2026 [S31004][S31014].
  A browser needs no update; it needs a font that holds the glyph.
- Unveiled by the Central Bank on 27 March 2025: a letter D with two
  horizontal bars across it, the bars taken from the flag [S14200]
  [S31000]. The Central Bank's usage guide is "Version 1.0"; it says
  the symbol "must be used hereafter" [S31000].
- The official abbreviation stays AED; Dh and Dhs are unofficial
  [S14200].
- Font support, as of 5 October 2026: Apple's system fonts, Noto and
  Roboto did not hold it [S31014, third party]. None of the 108
  font files measured in the design-foundations pack held it on
  2026-12-13 (see [hierarchy and numerals](
  ../design-foundations/type/hierarchy-and-numerals.md)). A font
  that does hold it, or an SVG, is therefore required.

## The Central Bank rules, in one place [S31000]

Placement and form:

1. Symbol to the left of the numeral, with a space between [S31000].
   Digital: "must always be displayed to the left of the numerical
   value" [S31000][S31008].
2. Same height as the text and the numerals, same baseline, same
   stroke weight and, on price tags, same font and size [S31000].
3. Direction of the symbol matches the direction of the text
   [S31000]. The guide does not say how to place it in an Arabic
   line; do not guess: see "Arabic layouts" below.
4. Never superscript or subscript, never styled on its own, and it
   scales with responsive type [S31000][S31008].
5. Shape and geometry are kept; the two bars stay centred with equal
   spacing. A typeface may adjust stroke, curve or serif details
   only so far as legibility and identity hold [S31000].

Size and space:

- Smallest size: 12 px on screen, 5 pt in print [S31000].
- Clear space of one third of the symbol's height on all sides when
  it stands alone (logo-like, signage, UI button, promotional
  layout). The rule does not apply inline with text or numbers
  [S31000].

Colour:

- Black or white first. In pricing, forms and financial documents,
  contrast and legibility come first. Brand colours only in
  marketing, and only if clearly visible. No gradients, effects or
  decoration [S31000][S31008].
- Enough contrast with the background [S31000].

Never together: the symbol and "AED" in one amount ("AED 500" or the
symbol and 500, not both) [S31000]. Price tags: symbol or code,
never both [S31000].

## "A symbol, not a logo" [S31000][S31008]

Allowed where a value is written in numerals: notes and coins, POS,
ATMs, till and receipt printers, cheques, invoices and printed
financial documents, online and in-store price labels, banking and
accounting software, dropdowns, calculators and currency fields.

Not allowed: as a logo, lock-up or brand identifier; on splash
screens, headers or app branding; as part of identity or promotional
design; in place of the word "Dirhams" when an amount is written in
words (cheque "amount in words" uses "Dirhams") [S31000].

Consequences for agency work:

- A price in an ad or on a shelf-talker may carry the symbol.
  A campaign mark, a header lock-up, an app icon, a logo built on
  the symbol, or the symbol as a graphic motif is a breach of the
  Central Bank's usage guide. Decline it and propose the word or AED.
- "Brand colour variations in marketing contexts" refers to the
  colour of a price's symbol, not to using it as a motif [S31000].
- Receipts: symbol directly before the value, same height, weight
  and style as the digits; amounts right-aligned; the Central Bank's
  receipt example is all English [S31000].
- Cheques: symbol in the figures box at the digits' height and
  weight, left-aligned, baseline aligned [S31000].
- Keyboards: the symbol sits on the 6 key, shifted position, with
  2 mm clear space on all sides [S31000].
- Artwork files: EPS (high-quality print), PNG (general use), SVG
  (digital vector) are offered on the Central Bank guide's download
  page [S31000]. Use the SVG outlined in artwork; do not redraw it.

## Choosing: symbol, "AED" or "درهم" (decision rule)

- Live text on web, email, SMS, ads, spreadsheets and any file the
  client's device renders: "AED 1,500" (code first, a space, no
  "Dhs" or "Dh") [S31011]. Done when the text survives a device
  with no U+20C3 glyph.
- Print or brand artwork where the font is controlled, or an SVG
  inlined at text height: the symbol, left of the number, with the
  rules above. Done when the symbol height equals the digit height.
- Arabic copy: "درهم" after the number, per [money](money.md).
- Never both symbol and code in one amount; one style per asset.

## Live text with the real code point

- Use U+20C3 in live text only if a font you ship holds it. Declare
  it first in the stack with `unicode-range: U+20C3`, so no other
  glyph is replaced [S31014 describes this method].
- Test: render the page on a device whose system fonts lack the
  glyph; a blank box or tofu means the font did not load. Fall back
  to "AED".
- Do not paste the character into a spreadsheet, SMS or CRM field:
  older systems may drop or replace it. Keep a plain "AED 1,500"
  twin for text channels.
- Screen readers: set an accessible name on an SVG ("dirhams"); a
  bare U+20C3 may be read as nothing [judgment].

## Arabic layouts

- U+20C3 is bidi class ET [S31002]. ET beside European digits
  (EN) becomes EN (UAX #9 rule W5), so with 0 to 9 the sign travels
  with the number and the amount reads left to right. Beside
  Arabic-Indic digits (AN) it becomes neutral and takes direction
  from the line [S31003]; in a right-to-left line it can land on
  the wrong side of the number.
- The Central Bank states "left of the numeral" and "direction
  matches the text" without an Arabic example [S31000]. Until the
  client names a rule: in Arabic copy write the amount with the word
  "درهم" after it, or set the amount in a `dir="ltr"` span so
  symbol and digits stay in one order [judgment].
- Test every Arabic price at 360 px: sign on the left of the
  digits, no wrap between sign and number (use a no-break space).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
