# Custom lettering method

Verified: 2026-12-14 (Wikipedia on Arabic calligraphy read; letter
shapes drawn from the pack's lettering notes; the run below measures
a font outline only).

Use when: a logo, title or packaging needs hand-built letters in Arabic
or Latin, not a font. Not for: choosing a font (see [type](
../../frameworks/type.md)); building a full typeface (see [FontForge](
../f1/tools-fontforge.md)); Arabic letter systems (see [Arabic
lettering systems](../../frameworks/arabic-lettering-systems.md)).

Map: when to letter from "When"; the steps from "Method"; Arabic from
"Arabic"; finish from "Finish"; the choice from "Choosing".

## When

- Rule: letter when the words are few and the shapes must carry an
  idea: a logo word, a title, a pack front, a sign. For paragraphs, use
  a type family. [judgment]
- Lettering is drawn for one set of words; a font is built for any
  words. Do not promise a font from a lettering job.

## Method

1. Brief: the words, the mood in three adjectives, the places it will
   appear (smallest size and biggest), the languages.
2. Research: gather six real references of the style, and note what
   makes each work (stroke contrast, terminals, spacing).
3. Skeleton: draw the letters as single lines first, to fix
   proportion, slant and rhythm.
4. Weight: add the stroke by pen logic. The pen has an angle; thick
   and thin follow it. Keep it consistent, or break it on purpose.
5. Spacing: even the white between letters, by area not by edge
   distance; round letters sit closer than straight pairs.
   [judgment]
6. Digitise: trace as vectors with few points and smooth curves; fix
   joins and overshoot (round letters rise slightly above and below
   the line).
7. Test: at the smallest size, in one colour, reversed, and next to a
   system font; ask whether it is still legible.
8. Deliver: vector master, outlined, with a spacing note and the
   words fixed. Read the rights: the commissioner owns the artwork
   if the contract says so (see
   [licensing](../../frameworks/licensing.md)).
- Depart when: the style is a known historic hand (a calligrapher's
  work); then say "drawn letterforms in the manner of", do not
  imitate it.
- Trap: letters that read well big and clog small; test at the smallest
  size at step 7, not at the end.
- Trap: tracing a font and calling it lettering; check the licence of
  the font you drew over.

## Arabic

- Arabic scripts have named styles with their own rules, for example
  Kufic, Naskh, Thuluth, Diwani and Ruq'ah; each has a pen,
  proportion system and use. [S8643]
- Rule: choose the style for the job's register: formal and
  geometric for institutions, flowing for hospitality and heritage
  [judgment]; do not mix styles inside one word.
- Letters join, and shapes change by position (initial, medial, final,
  isolated); letter and mark dots must keep their place; check each
  form. See [Arabic type](../../frameworks/arabic-type.md).
- Stretching (kashida) lengthens a join to fit a space; use it
  sparingly in logos and never to justify a long line of text.
  [judgment]
- Run the finished word through the Arabic gate (4me): a misplaced
  dot or a wrong join changes the word. This is a craft check, not a step for
  the owner. The Arabic editor agent holds the language check.
- Religious phrases and verses are handled with care and are not
  set in a decorative hand that makes them hard to read. [judgment]

## Finish

- Clean up points; one stroke width where intended; a light and bold
  version if the logo scales; a one-colour and a reverse version.
- Lock the lettering as artwork and name the master file.

## Ran here

- Command: `node docs/verification/gd-stem-weight.mjs`. Input: the word
  `limit` outlined from the repository's Poppins Bold, drawn at 300
  dpi; the stem of `l` measured in pixels at half the cap height.
- Cap height 6 mm (card): stem 17 px = 1.44 mm, stem/cap 0.240, word
  19.2 mm wide. Cap height 60 mm: stem 172 px = 14.56 mm, stem/cap
  0.243, word 191.9 mm wide. Output: `docs/verification/`
  `gd-stem-weight.txt`.
- Reading: one outline keeps its proportion at both sizes; at card size
  one pixel is 0.08 mm, so read the small figure to about that. [judgment]
- Not run: a printed proof, the reversed test and an Arabic word.

## Choosing

- Custom lettering: a logo word, a title card, a pack front. Misfit: a
  report or a menu body; it will cost and tire the reader.
- Modified font (adjusted letters on a licensed font): a tight budget
  or deadline. Misfit: a brief that needs ownership of the shapes.
- Full typeface: a brand with years of use and many languages.
  Misfit: one campaign.

## Quality gate

- Tested at the smallest and largest size, one colour and reversed.
- Spacing checked on a large and a small render, not at one size.
- Arabic letter forms and dots checked by the Arabic gate (4me).
- Vector master outlined; rights and any font licence noted.
