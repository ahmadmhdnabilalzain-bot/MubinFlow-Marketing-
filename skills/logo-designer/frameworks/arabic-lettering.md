# Framework: drawing an Arabic wordmark, not setting stock type

Verified: 2026-12-14

## When to use

Use it when the Arabic name of a mark is to be drawn as lettering
for the brand, after the style choice in the calligraphic styles
framework and before the matching to the Latin. A typeset name is the
lowest route; a drawn name is a design. We have no calligrapher and no
native reader: say "drawn letterforms in the manner of" a style, never
"calligraphy by" or "checked by a native reader" (`LEDGER.md` 4cx).
The attested-usage check on the wording still runs.

## What the sources read support

The sources below were read in full on the date above; the rest of
this page is judgment and says so.

- Kufic is angular and rectilinear with a horizontal emphasis, with
  square, floriated and knotted variants; the plain and decorated
  forms differ [S31][judgment]. Naskh is a small, round script valued for its
  easy legibility [S32][S19119]. The classical scripts were codified as
  "proportioned" [S32][S19119]. The proportion method was read in a 2020
  paper: the alif is drawn to criteria and measured in dots to give a
  whole-number ratio, the other letters refer to the alif, and the dot
  is a rhomboid, square or circle with no agreed size [S20504]. The
  alif is given as 5, 7 or 9 dots by script and the count was never
  agreed [S20504], so the module below is a working choice, not a rule.
- Letters take up to four forms (isolated, initial, medial, final);
  right-joining letters have two; some letters never join [S29].
  Baselines may be flat, inclined or two-level, and not every font
  has them [S29].
- Kashida stretches the join between letters; too much, or too long,
  gives uneven colour; typographers choose the joins and avoid
  several in one word [S29][S30][S19119]. Tatweel is a character of fixed
  width inserted between joined letters [S29].

## How

1. Pick the style and say so, with its cost at small size: Kufic
   (modern, geometric), Naskh, Thuluth-inspired, Diwani-inspired, or
   geometric (a constructed, monoline design on a grid, not a
   historical hand). Name it "inspired" for Thuluth and Diwani: a
   simplified drawn form is not the historical hand [judgment].
2. Set the lines before any letter. Draw four horizontal lines
   and keep them for the whole word [judgment]:
   - Baseline: the joining line on which joined letters sit; flat
     for Kufic and geometric; flat or lightly inclined for the
     others [S29].
   - Body (x-height) line: the top of the joined body letters (the
     tops of the teeth and bowls). Kufic: low and wide; Naskh: about
     one third of the alif height above the baseline; Thuluth-
     inspired: taller, about a half; geometric: set by the module.
   - Ascender line: the top of alif and lam, 2.5 to 3.5 times the
     body height by style; the lowest for geometric and Kufic.
   - Descender line: the bottom of the tails of reh, jeem and
     similar letters, about equal to the ascender above; cut it
     short in a mark that sits tight.
3. Choose the module. Take the dot (or the pen width) as 1 unit for
   the whole word, as the proportioned scripts do [S20504]: stem, dot,
   gap, bowl radius are whole units; the unit sizes are [judgment].
   In geometric and Kufic styles the module is the stem; in Naskh it
   is the pen nib and the stem swells and thins around it.
4. Draw the letters in their forms. Write each letter of the name in
   the form it takes in the word, from the shaping engine
   (`outlineText` in `packages/vector-kit`, HarfBuzz), then redraw
   over the outline [S29]. Never draw an isolated form where a joined
   form belongs; a single letter alone (a monogram) is drawn with
   `outlineLetter(fontId, letter, form, size)` in one of the four
   forms by choice (right-joining letters have two) and recorded.
5. Place the dots. Dots belong to the letter and are not moved to
   fix a gap [judgment]. Rules: dots sit on the letter's own centre
   line; a dot is the same size throughout the word; two dots and
   three dots keep their count and their arrangement; the dot is the
   module's square or round, set to match the Latin counters (see the
   lockup framework). Check, after any change, that the dot count of
   every letter equals the count in the attested spelling; a shifted
   dot is a different word (see the failure modes).
6. Draw the joins. Joins run along the baseline; the join between
   two letters keeps one stroke thickness. Let the stroke rise or fall
   only where the style does. Do not let a join thin below the
   smallest stroke the small-size check allows.
7. Use kashida with limits [S29][S30][S19119]. At most one lengthened join in
   a word; choose a join where the letters could not form a ligature;
   keep it flat in Kufic and geometric styles; in a mark it is a
   design choice to balance width against the Latin, never a stretch
   to fill. Do not use tatweel characters as the mark: the shapes are
   drawn paths, and a tatweel has a predefined width [S29], so it
   cannot be tuned to the join [judgment].
8. Space by area, not by distance. Where letters do not join, the
   gaps between the groups are equal in area, as for Latin letters
   (optical correction framework). Done when no gap reads wider or
   narrower at 24 px.
9. Match to the Latin by stem, counter and colour (see the lockup
   framework) using `matchWeights` in `packages/vector-kit` for the
   stem, and with the viewer frames at 24 px for the colour.
10. Run the attested-usage check on the final dots and letters, then
    the size tests. Record the style, the four lines in units, the
    module and any kashida in the route.

## Worked mini-example

Rimal Roastery (fictional): modern Kufic. Module 12 units (the stem).
Baseline flat; body height 72 (6 modules); alif at 216 (18 modules);
tail of the final meem at 24 below. One kashida on the join between
the first two letters, 36 units long; none elsewhere. Dots are 12
units square. The Latin stem is 12 units, so `matchWeights` returns
an offset near 0.

## Failure modes

- A stock Arabic font with a letter nudged: the drawing was never done.
- Dots moved to even the gaps: the word changes meaning.
- Kashida added to a mark in three places, or to a join that makes a
  ligature.
- Isolated forms inside a word: the letters stop joining.
- A Thuluth-inspired mark described as calligraphy.
- Citing a source not read: the pack records only those read in full.

## More the sources say, read 14 Dec 2026

- The Kufic style is the oldest hand, first used for inscription on
  stone and metal, with floriated, square and knotted variants
  [S15207][S19119]. A knotted or floriated variant is ornament; a drawn mark
  for a modern brand uses the plain or square form [judgment].
- Naskh came to be used for copying books and for the text of the
  Quran [S15207][S19119]; it keeps the most open counters of the common hands
  [judgment].
- Diwani letters intertwine and are hard to read [S15207][S19119].
- Monolinear lettering holds one stroke thickness at the joins
  [S15204]; the way to hold a mark at 16 px is to draw it that way.
- Arabic type is drawn from the hands [S15207][S19119]; naming the hand in the
  route keeps the drawing honest.

## Method the best specialists use

1. Write the name in the target hand on paper at three sizes before any
   vector work; keep the one that stays clear at the smallest.
2. Fix the module, the four lines and the dot first, then draw.
3. Draw the whole word in one pass; never assemble from stock letters.
4. Compare the drawing to the shaped text from the engine, letter by
   letter, for form and dots.
5. Build a small cut: bigger dots, one stroke weight, no kashida.
6. Record the lines, module and dot size on the sheet.

## Traps

- Starting from a font with a free licence and "improving" it: the
  licence may forbid an outline derivative; see rights-and-fonts.
- A drawn Naskh with so much stroke contrast that the thin join
  disappears at 24 px.
- Dot count changed to even the colour (already above), and a name
  whose spelling is a different word if one dot moves.

## Choosing

- Draw from the shaped text: fits any name, because the forms are
  right. Near alternative, trace a stock face: why not, the stock
  face's licence and joins govern you.
- Geometric monoline: fits a modern brand that must work at 16 px.
  Not for heritage or ceremony.
- Naskh-inspired: fits trust and clarity, long names, small sizes.
  Not for a brand that wants display drama.
- Thuluth or Diwani inspired: fits a display lockup; draw a separate
  small form or do not use it small.
- Hire a calligrapher: needs the owner's money decision and a source
  we do not have; say so and offer the drawn route instead.
