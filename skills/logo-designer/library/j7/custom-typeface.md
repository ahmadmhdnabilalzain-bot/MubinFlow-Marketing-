# Framework: custom lettering and the custom typeface

Verified: 2026-12-14

## When to use

Use it when the name needs letters no existing face gives, or when a
brand will set its own headlines in one voice across print, sign and
screen. Three jobs share the word "custom": drawing the name once
(lettering), adapting an existing face, and making a font that types.
They cost very different amounts; choose first, then work.

## The method for a font

Rule: scope the character set before drawing one letter.
1. Scope. Starting point: a lettering job draws only the letters of
   the name; a display font needs the basic Latin set (about 95 printable
   characters), figures, the punctuation of the brand's copy, and
   the Arabic set if the brand is bilingual [judgment]. An Arabic
   font is not a Latin font plus letters: each letter has up to four
   forms (isolated, initial, medial, final), joins, ligatures and
   mark positions, which a shaping engine applies through OpenType
   features: `isol`, `init`, `medi`, `fina`, `rlig`, `calt`, `curs`,
   `mark`, `mkmk` [S8317][S8318]. Count them before estimating time.
2. Draw in vector at one master size, on a grid with set overshoot
   ([optical correction](../../frameworks/optical-correction.md)).
   Draw the Latin and Arabic with matched stroke weight
   ([matching](../../frameworks/arabic-latin-matching.md)).
3. Build the font in FontForge [S8310] (free) or Glyphs (paid, needs the
   owner, no price read [S8322]). Keep a UFO source [S8313]: a folder of
   plain files that any editor can open and that git can compare.
4. Validate. Run here: a two-glyph test font in FontForge (version
   20230101) with a square drawn clockwise and a round glyph with no
   extrema points reported `validate()` 0x28, which is "contour in the
   wrong direction" (0x8) plus "missing extrema" (0x20) [S8312].
   `correctDirection()`, `addExtrema()` and `round()` brought it to 0x0.
   The OTF and TTF were then generated and read back with fontTools
   4.69: 1000 units per em, the glyph set as drawn, name table set.
5. Space and kern. Spacing first (side bearings by rhythm), kerning
   after, and test words in both scripts, in the brand's own copy.
6. Test in the places it will live: a browser, Word, a sign file in
   Inkscape, and a phone, at the small and large sizes.
7. Licence and hand-over: name the face, state who may use it and where.
   If it is released openly, the SIL Open Font License (version 1.1,
   unchanged since 2007) is the common choice [S8314]; a public font
   library sets its own requirements before it lists a face [S8319]. If
   it is private to the client, write a licence that limits copying.
   Never ship a font made from another face's outlines: see
   [rights and fonts](../../frameworks/rights-and-fonts.md).

Depart: from a font to lettering when the copy is short, and from
lettering to a font when a second brand needs the same voice.

## Traps

- Starting a font to draw a wordmark: the name needs 5 to 12 letters,
  not 200 glyphs.
- Arabic joins that look right in a drawing and break in a browser.
  Type real words and view them in the browser before sign-off.
- A font with the same name as a famous face.
- A font nobody keeps: store the UFO and the licence with the hand-over.

## Choosing

- Custom lettering for the name only: fits nearly every logo job;
  costs days; fails a brand that wants to set long copy.
- Adapted licensed face (cut, joined, reweighted under its licence): fits
  a brand needing a headline voice at modest cost; fails when the
  licence bars changing outlines (read it first).
- Custom display font, Latin only: fits a brand with a strong
  headline identity and a Latin-led market; fails a bilingual brand,
  where a one-script voice splits the identity.
- Custom bilingual family: fits a large brand with signs, print and
  screen to unify; costs weeks to months [judgment]; fails a small shop.
- Licensed face as is: fits a client with no budget for type; fails when
  a rival uses the same face on the same street.
Why not the nearest alternative (4gx): a full font for a small brand
is a bill with no use; lettering gives the same distinct name.
Run here: FontForge, fontTools; not run: Glyphs (paid) or a browser
test of Arabic joins. Both would be needed before a client release.
Guidance for marketers, not legal advice.
