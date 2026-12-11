# Framework: lettering and custom letterforms

Verified: 2026-12-11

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

Tool steps in `packages/vector-kit` (names follow the VK1 brief;
confirm in the package index): `outlineText` turns a licensed font into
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
