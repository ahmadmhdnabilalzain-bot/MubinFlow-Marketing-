# Framework: lettering and custom letterforms

Verified: 2026-12-14

## When to use

Use it when the name is drawn rather than typed, or when a typeface
needs more than spacing to carry the idea. The choice is made once per
route: type as it is, type adjusted, or custom letters. Read the rights
and fonts framework first; a face without a licence line is not used.

## The three levels

1. Set: a licensed face, spaced by hand. Fast; the idea lives in the
   choice and spacing.
2. Adjusted: a licensed face with a few changed letters (a cut, a
   joined pair, a replaced counter) when the licence allows
   modification. Record the licence clause.
3. Custom: letters drawn on the construction grid, one stroke logic
   throughout. Draw only the letters in the name (and the tagline if
   it is part of the mark); a full alphabet is not the job.

## In the studied library

File names are in [logos index](../../taste/library/logos/index.md). One move,
the
rest quiet: `mobil.md` (one red round letter), `threads.md` (one
slant and cut, as if from a highlighter), `yahoo.md` (one quirk
made a measured angle). Start from a face with a reason and redraw
only what breaks the rhythm: `perfume-palace.md`. Let weight carry
a quality of the product: `ottimo.md`. A wordmark with two tricks
has none.

## How

Tool steps in `packages/vector-kit` (names as exported): `outlineText` turns a
licensed font into
paths and shapes Arabic with harfbuzzjs so joined forms are right
[S28]; `outlineLetter` draws one Arabic letter in a chosen form. Fonts are
fetched at run time into a git-ignored cache from their open sources;
none is committed.

1. Write the name and the tagline exactly as signed. Arabic that is
   not shaped is wrong: never set Arabic letter by letter, only as
   joined words [S25].
2. Decide the stroke logic first: monoline, contrast (thick and thin
   from a flat pen or a pointed pen), or modular. Name the pen in one
   line, for example "flat pen at 30 degrees".
3. Draw the key letters first (for Latin, those that fix the family,
   such as n, o, a; for Arabic, the joined base, the dotted letters and
   the longest connection).
4. Space by area, not by distance: equal blank area between letters,
   not equal gaps. Round-straight pairs get the least space; straight-
   straight the most [judgment].
5. Adjust: one deliberate departure per mark (a cut, a swash, a
   merged pair). Two is a second idea; remove one.
6. Check the name for unwanted shapes: a pair that joins into another
   word, dots that move under a join. Arabic dot shifts change the
   word; the `gulf-reader` check applies.
7. Outline everything. The final file has no live text.

## Rules of thumb [judgment]

- A custom letterform earns its place only if a typed name fails the
  brief (too like a competitor, too generic, wrong tone).
- Keep x-height, cap height and baseline identical across lockups.
- At 24 px, lettering with a contrast above about 4 to 1 loses its
  thin parts; use the small form.
- Do not mimic a living designer's lettering; our references are open
  and cited, and no design is copied.

## Worked mini-example

Rimal Roastery (fictional): the Latin name is set in a licensed
geometric sans, adjusted by merging the two Ls into one stroke. The
Arabic is shaped by `outlineText` and kept as a joined word; its
stroke width is matched to the Latin stem in the Arabic and Latin
matching step.

## Failure modes

- A custom alphabet when six letters were needed: weeks lost.
- Arabic built from isolated letters: it does not join.
- Live text left in the file: the kit refuses it.
- Two ideas in one mark: the cut and the swash fight.

## What the sources add, read 14 Dec 2026

- A logotype can be a custom setting of a typeface (custom kerning),
  an altered version that changes the outlines, or bespoke lettering
  [S15203]. These are the three levels above, and the glossary's
  warning is the point: it is not the name typed in a font [S15203].
- A lockup is the fixed arrangement; for a typeset line, size, line
  spacing and position make the lockup [S15202].
- Overshoot aligns curved and pointed letters with flat ones [S15201]; a
  drawn name needs it on round letters (o, c, e) and on the Arabic
  bowls that sit on the joining line.
- Monolinear letters keep one thickness, even at joins [S15204]. Use it
  as the rule for a small master.
- Ink traps are cut where strokes join, for small sizes [S15205]; use
  only on a print-small cut.
- Kerning is spacing between particular pairs; it needs pair-by-pair
  work in a logotype, not an automatic setting [S15211][S17301][S17304].
  Font makers
  ship hundreds or thousands of pairs, which suits text, and fixing
  pairs by hand is a professional skill [S17301]; fonts kern by
  class and CSS `font-kerning` takes auto, normal or none
  [S17302][S17304]. Read 14 Dec 2026.

## Method the best specialists use

1. Set the name in three licensed faces; print them; draw over the one
   whose bones are right. Only then decide level 1, 2 or 3.
2. Kern by pairs at 24 px, then at 400 px; fix the pairs that fail
   at either, never the average.
3. Draw the three most unusual letters first (the ones that carry the
   idea), then the rest to match.
4. Compare to the licensed face by overlay; a custom letter that is
   within a few units of the stock letter is stock; say so.
5. Convert to outlines; remove overlapping paths; check the node count.

## Traps

- A face whose licence forbids modification, adjusted anyway.
- Kerning done on a screen at 100 per cent zoom, not at the size of use.
- A custom letter with a gimmick on every letter: two ideas.
- Spacing set on the Latin and copied to the Arabic: the Arabic
  spaces by its joins and word shape.

## Choosing

- Set: fits a short job, a small fee, a name that reads well in a good
  face. Near alternative, adjusted: why not, the licence may forbid it.
- Adjusted: fits a name with one letter that carries the idea (a pair,
  a counter, a cut), and a licence that allows modification.
- Custom: fits a name that will live for years, a client who needs it
  to be ownable, and a fee that pays for drawing. Not for a one-week
  job.
- Monoline custom: fits small sizes and embroidery. Not for a heritage
  brand that wants thick and thin.
