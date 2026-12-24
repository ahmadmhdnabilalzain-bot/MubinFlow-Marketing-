# Typography

Verified: 2026-12-14 (W3C WCAG 2.2 Understanding pages read today)

## When to use

Use when choosing sizes, pairs, weights or line settings for Latin
text. Arabic text has its own file: read the Arabic typography
framework for any Arabic or mixed-script setting.

## Rules [judgment unless tagged]

1. Scale: pick one ratio and build from it. 1.25 (major third) for
   dense layouts; 1.333 (perfect fourth) for headlines and posters. A
   UAE government design system uses 1.333 from a 16 px base [S29].
2. Sizes on a 1080 px canvas: headline 72 to 120; sub-headline 48 to
   64; body 36 to 44; caption at least 28; legal at least 24. On web:
   body 16 to 18 px, line length 60 to 75 characters.
3. Weights: two weights per family on a post (regular and bold),
   three at most; a UAE government system recommends at most three
   weights too [S29].
4. Pairing: one display or heading face and one text face, or one
   superfamily. Pair by contrast of role, not by decoration: a
   geometric sans with a humanist sans reads as one voice; two
   decorative faces fight.
5. Line height: headlines 1.05 to 1.15, body 1.4 to 1.5; on the web
   text must still work at 1.5 line height and 0.12 em letter spacing
   [S1].
6. Letter spacing: caps headlines +2 to +6%; large display type -1 to
   -2%; never track Arabic (see Arabic typography).
7. Alignment: left for Latin, ragged right; centre only for under
   three lines. Never justify narrow columns.
8. Numerals: use tabular figures for prices and tables, proportional
   in running text.
9. Legibility at phone size: avoid thin weights below 400 under 40 px,
   avoid condensed faces for body, avoid all caps over 3 words.
10. Fonts must carry the licence needed (licensing framework) and
    support every character, including Arabic, currency sign and
    diacritics used. Test the actual strings.

## Method

1. Choose faces from the brand guidelines; if none, pick from the
   shortlist in the Arabic and licensing files so Latin and Arabic
   feel alike.
2. Build the scale and name it in tokens.
3. Set the real copy, not placeholders, at phone size. Done when the
   longest headline wraps in at most three lines.

## Worked mini-example

Scale ratio 1.333 from 36 px body: 36, 48, 64, 85, 114. Rimal post:
headline 85 bold, support 48 regular, caption 36. Headline line
height 1.1 (94 px), support 1.35 (65 px).

## Failure modes

- Faux bold or faux italic: avoid, use the real weights.
- Text faces with missing glyphs falling back to a system font.
- Over-wide letter spacing on Latin captions at small sizes.
- Mixed type metrics when Latin and Arabic sit on one line (see
  Arabic typography).

## If results are bad, check first

The squint test and the phone-size preview: if the hierarchy is fine
at 360 px, the scale is right; if not, widen the ratio.

## Sourced limits and traps

- Text must survive a user override of line height to 1.5, paragraph
  gap 2, letter spacing 0.12 and word spacing 0.16 times the font size
  with no loss of content or function [S15811]. That is a test for web
  and app type, not a style to copy: boxes with fixed heights and
  clipped text are what fail.
- Large text may drop to 3:1 contrast; everything else is 4.5:1
  [S15809]. Weight thin faces up before relying on the large-text
  exception.
- Trap: a fallback font with different metrics reflows lines and breaks
  fixed-height headlines; design the longest string and the fallback.
- Trap: the scale ratios above are a start; a ratio that gives a body
  size of 37.3 px on a canvas is a rounding error nobody keeps. Round
  to whole pixels and keep the rounded list in tokens.
- Trap: tracking applied to a variable font axis (weight, width) shifts
  the line length; set tracking last (see variable fonts).

## Choosing

- Dense layout (price list, dashboard): ratio 1.25, body 36 on a
  1080 canvas. Not 1.333, which makes the top size too tall for the
  rows.
- Poster or headline-led post: ratio 1.333, one display weight. Not 1.25
  for a poster; the steps feel timid at distance.
- Bilingual piece: choose the Arabic face first, then a Latin face of
  matching weight and x-height (see Arabic typography). Not the reverse,
  because Arabic has fewer good choices.
- Brand with a single family: size and weight carry hierarchy; do not
  add a second face to "fix" a dull page.
- Near alternative to two weights: one variable family with named
  instances; the cost is file size on web.
