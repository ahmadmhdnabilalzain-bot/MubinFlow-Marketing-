# Framework: monograms and compact marks

Verified: 2026-12-14

## When to use

Use it when the name is too long for a small space (an avatar, a
favicon, a stamp, embroidery) or when the brand wants one sign that
stands without the full name. A monogram is a family member of the
mark, not a replacement for it.

## Terms

A monogram overlaps or combines two or more letters into one symbol;
a row of separate initials is a cypher, not a monogram [S27][S19102]. Keep the
two words apart in the brief: clients ask for "a monogram" when they
mean either.

## In the studied library

File names are in [logos index](../../taste/library/logos/index.md).
`mit-media-lab.md`
fuses two letters into one path and proves the rule on more glyphs;
`culture-pass-club.md` builds a square-grid monogram from one
stroke, with stroke and gap equal, a strong route for a UAE
client; `m7.md` makes the monogram from as many parts as the name
counts; `polene.md` pairs a formal wordmark with a softer initial
for small uses. In each the letters stay findable: check that
first.

## How

1. Choose the letters: one initial, two, or the first and last. More
   than two is a cypher; keep it only if it still reads at 24 px
   [judgment].
2. Choose the script. A bilingual brand needs one of: the Latin
   initial, the Arabic initial, or a joined pair. Never mirror a Latin
   monogram to make the Arabic one. Draw the Arabic initial in the
   same hand as the Arabic wordmark.
3. Pick the Arabic form with care. An Arabic letter has isolated,
   initial, medial and final shapes; a single letter in a mark uses its
   isolated form, or the initial form of the first letter of the name.
   Record which form and why. A single letter alone is allowed in a
   mark; a whole word is shaped with `outlineText` and never typed as
   separate letters [S25].
4. Build on the construction grid inside a keyline frame (circle,
   square, rounded square): see construction and grids.
5. Make the join or overlap one deliberate act: shared stem, shared
   counter, or a cut where they meet. One act, not three.
6. Correct optically: overshoot on rounds, thin joins where strokes
   gather, centre by area. See optical correction.
7. Test as a favicon (16 and 32 px), an avatar crop (circle), a stamp
   (one colour) and an embroidery sketch (one colour, thicker).
   `smallSizeCheck` in `packages/vector-kit` renders the 16, 24, 32 and
   80 px set and flags lost detail. For a one-letter Arabic monogram,
   `outlineLetter(fontId, letter, form, size)` draws the letter in its
   isolated, initial, medial or final form (right-joining letters have
   only isolated and final); record the form chosen.
8. Keep the monogram in the system: same stroke, same corner, same
   colours as the lockup, so it reads as the same brand.

## Pass line for a monogram [judgment]

- Reads at 24 px as the intended letters, with the gap between the
  letters still open.
- Works in one colour, light on dark and dark on light.
- Fits a circle crop with the art inside the safe zone: for an Android
  adaptive icon, keep the art in the 66 by 66 dp centre of a 108 by 108
  dp layer [S4].
- Does not read as a known sign or another brand's initials; the
  look-alike search covers it.

## Worked mini-example

Daleel Home Care (fictional): the Latin D and Arabic د share one
curve. The Arabic isolated dal and the Latin D bowl are drawn as one
stroke; the join is a cut at the baseline. At 16 px the cut closes, so
the small form widens it by 1 unit.

## Failure modes

- Three initials squeezed into a circle: it reads as noise at 24 px.
- A mirrored Latin monogram offered as the Arabic one.
- An Arabic initial in the wrong positional form for the name.
- A monogram that needs its colour: it fails in one-colour embroidery.

## What the sources add, read 14 Dec 2026

- A monogram overlaps or combines letters into one motif; separate
  initials are a cypher. Its oldest uses are marks on coins, an artist's
  signature and an owner's mark on goods, which is why it still reads
  as a sign of origin [S15209][S19102].
- A logomark alone suits an avatar; the logotype stays a separate fixed
  form [S15203]. The monogram is the logomark of a long name.
- Apple allows a first-letter mnemonic in an icon but warns against
  extra words, and warns that thin lines and sharp corners lose
  crispness small [S15206]. Material 2 keeps a 2 dp stroke and square
  inner corners on a 20 dp live area [S15200]. Build a monogram to that
  stroke, not to the finest line of the wordmark.
- A letter joined to a cleared Latin initial inherits the licence of the
  face; draw the letters, do not set them [S15203].

## Methods the best specialists use

1. Draw five or six monogram routes on one grid at the smallest size
   first: a 32 px cell, not a poster.
2. Pick the join by what the letters share: a stem, a bowl, a
   baseline or a counter. A forced join between unlike letters reads
   as a clash.
3. For two scripts, try three: Latin only, Arabic only, joined pair.
   Keep the joined pair only if both letters survive at 24 px and the
   Arabic form is a real form of that letter.
4. Test the crop: circle, rounded square and square tab. If the
   monogram needs a box to read, the box is part of the mark; say so.
5. Test it as a stamp: one colour, impression into paper.
6. Check the field and the web for look-alikes of the initials before
   showing the route; this is not a register search.

## Traps

- Choosing the initial from the English name and forgetting the Arabic
  name has a different first letter (ال is not an initial; the first
  letter after it is) [judgment].
- A monogram that becomes unreadable once it loses the box.
- A drawn join that creates an unintended third letter or word.
- Treating a cypher as a monogram in the brief and promising a "single
  mark" the three letters cannot deliver.

## Choosing

- Single initial: fits avatars and tabs. Near alternative, two letters:
  why not, the join fails at 16 px.
- Joined pair: fits a name with two clear parts and a client who wants
  an ownable form. Not a name of three similar words.
- Latin plus separate Arabic initial: fits a bilingual brand where
  neither letter joins well. It is a pair, not a monogram; say so.
- Cypher (separate initials in a row): fits letterheads and embroidery
  of a person's name. Not an app icon.
- No monogram, a compact wordmark: fits a short name already at 80 px.
