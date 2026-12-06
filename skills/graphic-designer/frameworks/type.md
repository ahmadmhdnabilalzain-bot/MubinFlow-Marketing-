# Typography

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
   body 16 to 18 px, line length 45 to 75 characters.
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
