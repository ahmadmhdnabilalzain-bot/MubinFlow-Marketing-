# Logo sheet: 20 points, pass 16, with floors

Use to score a logo or mark, ours or a reference, alone or inside a
[blind comparison](../frameworks/blind-comparison.md). The scorer sees
the mark as finished: the mark, its lockups, its small forms and its
flat one-colour twin. The measures come from `packages/vector-kit`
(`constructionGrid`, `matchWeights`, `smallSizeCheck`, `contrastRatio`,
`onBackgrounds`). Where a measure is not run, write `not checked:
<what>` and score the line 0 or hold it.

Verified: 2026-12-11

Score this sheet in the mechanical pass, after the design
director's pass is written ([critique](../frameworks/the-critique.md)).
`testSheet` in `packages/vector-kit` renders the sizes, one colour,
reversed, two blurs and the shelf in one picture, with the flags of
`smallSizeCheck`; read line 2 from the shelf and line 8 from the
flags.

## Header

- Piece code, kind (symbol, letter, wordmark, emblem, abstract),
  sector, languages (Latin, Arabic or both), scorer role, date.
- The scorer did not make it and read the maker's notes after scoring.
- Seen: the sizes and views of the Brand Identity Designer's
  [size test sheet][sts], and large.

## The sheet

Score 0, 1 or 2 per line. Every 0 and every 2 carries one line of
evidence. Lines 7, 8 and 9 carry the measure.

| # | Line | 0 | 1 | 2 |
|---|---|---|---|---|
| 1 | Idea | none, or two | unclear | named from the mark |
| 2 | Distinct | like a field mark | near one | clear of the field |
| 3 | Construction | by eye, stray nodes | partly built | on grid, clean |
| 4 | Optical | uneven, unfixed | some fixed | round, weight, gaps right |
| 5 | Lettering | stock type, loose | one fault | one stroke logic |
| 6 | Arabic | wrong, broken joins | right, stiff | right, joined, in style |
| 7 | Match | over 10 % apart | 5 to 10 % | within 5 % |
| 8 | Small | fails 24 px | fails 16 px | reads at 16, 24, 32, 80 |
| 9 | Colour | fails one colour | fails reversed | holds, contrast met |
| 10 | Production | raster, bitmap | gaps | paths, files build |

- Line 1: write the idea in one sentence from the mark. If two
  readers write two ideas, the score is 0.
- Line 3: `constructionGrid` overlay; every anchor on the grid or a
  circle within 0.01 unit scores 2.
- Line 6: no Arabic asked: drop the line and scale (see below). Full
  marks need the machine read-back to read the word back at every
  size and the Arabic gate (4me) to pass. The wording of the verdict
  follows automated review (`docs/standards/automated-review.md`).
- Line 7: `matchWeights` gives the stem offset; within 5 per cent of
  the Latin scores 2 [judgment].
- Line 8: `smallSizeCheck` at the test-sheet sizes
  ([size test sheet][sts]; minimums in [marks that scale][mts]):
  thinnest stroke and smallest counter in pixels, horizontal and
  vertical. A stroke under
  1 px or a counter closed at a size fails that size [judgment].
- Line 9: `onBackgrounds` on white, black, the brand colour and a photo
  tone; `contrastRatio` at least 4.5 for text and 3 for the mark
  against its ground [S1].

## Totals

- Total: ___ of 20. If one line is dropped, scale: total over lines
  scored, times 20, rounded up from .5.
- Pass line (4uc, 90 of 100): 18 or more, **and** no line at 0, **and**
  lines 6 and 8 at 2.
- 12 to 17: `return` with each fix named. Under 12: `return`, and
  say it needs a new idea, not a tweak.
- Stops, whatever the total: the Arabic reads a wrong word (decided
  by the machine read-back and the panel); the mark
  is a generated picture or a traced bitmap; line 8 fails at 24 px;
  a look-alike in the field is the same shape and colour.

## Verdict

- `pass`: the pass line above, every measured line has its number.
- `return`: any test failed or any stop hit. For each failed line:
  the point and the one change that cures it.
- `hold`: a check could not run (the throttled phone run, a missing
  font). The Arabic line goes to the machine check and the panel.

## Failure modes

- Scoring every line 1 to be safe: spread the scores.
- A high total with a zero on small size: the floor holds.
- Judging on a big screen: look at true size.
- Scoring taste: lines 7, 8 and 9 come from numbers.
- Claiming the mark is unique or registrable: say neither.

[sts]: ../../logo-designer/playbooks/size-test-sheet.md
[mts]: ../../logo-designer/frameworks/marks-that-scale.md
