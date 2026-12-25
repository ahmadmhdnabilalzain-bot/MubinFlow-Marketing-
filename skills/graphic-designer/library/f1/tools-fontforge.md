# FontForge: custom lettering, font repair and brand type

Verified: 2026-12-13

When you need X, read from the line of Y:
- What it is for: "Fit".
- Setting up a font: "Method".
- Running it from a script: "Scripting".
- Whether to build a font: "Choosing".

## Fit

FontForge (build 20230101, installed and run here [S5126]) is a free
outline font editor. It is used to build a font from drawn letters,
to repair or subset a font you are licensed to change, to add
glyphs to a brand typeface and to generate OpenType (`.otf`) and
TrueType (`.ttf`) files [S5111]. The agency uses it for a
brand wordmark alphabet, a small display font, or a symbol font.
- Not for: reworking a licensed font in ways its licence forbids
  (`font-governance.md`, `licensing.md`).
- Paid replacement: Glyphs, FontLab: needs the owner.

## Method

1. Plan the set: which characters, which languages (Latin, Arabic),
   which use (a headline font needs less than a text font).
2. Set the grid: em size 1000 units for CFF outlines (OpenType)
   or 2048 for TrueType is a common start [judgment]; ascent and
   descent set the line; cap height and x-height guide lines.
3. Draw: place points at extremes (the top, bottom, left and
   right of a curve), then use Add Extrema; use as few points as
   possible; smooth points on curves, corners where direction
   changes [S5111].
4. Overshoot: round letters extend a little above and below the flat
   ones so they look the same size (about 1% to 2% of the em)
   [judgment]; check by printing a word at small size.
5. Spacing: set sidebearings so the white between letters is even;
   the space between two letters should look as wide as the space
   inside the letter n [judgment]. Test with strings, not single
   letters.
6. Kerning: kern only the pairs that look wrong after spacing, in a
   named lookup (GPOS `kern`); test with real words in the
   client's languages.
7. Arabic: each letter needs isolated, initial, medial and final
   forms (GSUB `isol`, `init`, `medi`, `fina`), ligatures where
   the style needs them and mark positioning for the dots and vowels
   (GPOS `mark`); this is a project of weeks for a full text font
   [judgment]. For a wordmark, outline the finished lettering instead
   (`arabic-lettering-systems.md`).
8. Metadata and licence: set the name, a version, the licence text
   (the SIL Open Font License if it will be given away) and the
   copyright of the agency or client; record who owns it in the brief.
9. Generate OTF and TTF, test on screen in a browser and in print,
   and keep the source `.sfd` file.

## Scripting

- `fontforge -lang=py -script file.py` runs Python with the
  `fontforge` module [S5110]: `fontforge.font()`, `createChar`,
  `glyphPen`, `addExtrema`, `round`, `generate` and more.
- Ran here: a script made a font with em 1000, one triangle glyph
  "A" built with the pen, added extrema, rounded to integers, and
  generated `TestSans.otf` (1,536 bytes) and `TestSans.ttf` (1,564
  bytes) [S5126]. This proves the toolchain, not a usable font.
- Use scripts to apply the same change to many glyphs, to rename or
  subset, or to batch-generate web fonts.

## Choosing

- A brand wordmark in a unique script: draw it in Inkscape, outline,
  and deliver as a vector logo; not a font (`logo-identity.md`).
- Custom numerals or symbols that sit inside running text: a small
  symbol font from FontForge. Not for body text.
- A full brand text typeface in Latin and Arabic: the client hires a
  type designer (a cost and time of months); we do not build it.
- A missing glyph (for example a currency sign) in a licensed font:
  only if the licence allows modification; otherwise ask the foundry
  or use a fallback font (`font-governance.md`).
- Web delivery: convert to WOFF2 with a standard tool and subset to
  the characters used (`../../../web-library/SKILL.md`).

## Traps

- Overlapping contours not merged: they show in some renderers; run
  Remove Overlap, then check.
- Too many points: unsmooth curves at large sizes.
- Wrong units per em: an imported font looks the wrong size.
- Legal: a font generated from a licensed font is a derivative; check
  the licence before you ship it.
