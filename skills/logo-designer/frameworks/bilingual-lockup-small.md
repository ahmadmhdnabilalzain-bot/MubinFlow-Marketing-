# Framework: the bilingual lockup that holds at 80 px wide

Verified: 2026-12-11

## When to use

Use it when the Arabic and Latin names sit together in one lockup and
the lockup must still read where it is smallest: an email signature, a
website header, a social avatar's caption, a stamp. 80 px wide is the
test width of this pack. It follows the matching framework (stroke
and body) and gives the lockup rules and the measures to run.

## The two lockups

- Side by side: two names on one baseline, a gap between them and,
  optionally, a divider or the mark between. Wide: needs the most
  width at a given height.
- Stacked: one name above the other on a shared centre axis. Narrow:
  needs the most height. Choose by the space, not the taste.
- Order: Arabic on the right in a side-by-side lockup reads first for
  an Arabic reader; Latin on the left for a Latin reader. Build both
  orders; use the one that matches the page's direction [judgment].

## Rules

1. Same joining line, not same size. Side by side: the Arabic joining
   line sits on the Latin baseline. Stacked: both names centred on
   one axis, with equal clear space above and below.
2. One stem. Match the Arabic stem to the Latin stem with
   `matchWeights` (within 5 percent); never match the point size
   [S26].
3. Counter against counter. The smallest Arabic counter (a bowl, a
   loop) and the smallest Latin counter must both stay open at 80 px
   wide, by the measure below.
4. Colour of the block. At 24 px and at 80 px wide, squint: neither
   name may look darker. If the Arabic looks heavier, thin its stem a
   little; do not shrink it.
5. Gap. The gap between the two names is at least twice the stem, and
   no more than four times; wider and they read as two logos.
6. Height ratio. Arabic body height about 1.1 to 1.3 times the Latin
   x-height [judgment]; ascenders and tails may pass the Latin lines
   and set the clear space.
7. Small form first. If the full lockup fails at 80 px wide, draw the
   small form: a heavier stem, wider gaps, no kashida, no thin join.
   Stacked often survives where side by side fails; try both.
8. Never reduce to one script for the small form without telling the
   client: say what is dropped and why.

## The measured checks

Run these on each lockup, in both orders, and record the numbers.
The tool names are those of `packages/vector-kit`.

1. `constructionGrid`: the lines and module of each name are on the
   grid; record the module in units.
2. `matchWeights(latin, arabic)`: mean stem of each name; the Arabic
   within 5 percent of the Latin after the returned offset. Record
   both stems and the offset.
3. `smallSizeCheck(svg, [16, 24, 32], 1, { widths: [80] })` (80 px wide
   for the lockup; 16, 24, 32 for the symbol):
   `minStrokeHPx` and `minStrokeVPx` at least 1 px; `minGapPx` and
   `minCounterPx` at least 1 px; no `gap-too-thin` or
   `counter-too-small` flag. Record the four numbers for each name.
4. `contrastRatio(fg, bg)` for each colour pair: text pairs 4.5:1 or
   more, large marks 3:1 or more.
5. `onBackgrounds(svg, colours)`: render on each ground the client
   uses (white, cream, brand dark, photograph tint); the lockup reads
   on every one; keep the PNGs on the test sheet.

## Worked mini-example

Rimal Roastery (fictional) stacked lockup: Latin stem 12, Arabic stem
12.4, within 5 percent. At 80 px wide minStrokeHPx and minStrokeVPx are 1.3 px
and the smallest Arabic counter 1.6 px. Contrast 9.1:1 on cream and
7.4:1 on the dark ground. The side-by-side lockup failed at 80 px (the
thinnest stroke 0.8 px), so the stacked lockup is the small form.

## Failure modes

- Same point size for both names: the Arabic looks small.
- Matching by eye only, with no stems on the sheet.
- A thin kashida surviving into the small form.
- Testing one order only.
- A lockup that passes on white and fails on the dark ground.
