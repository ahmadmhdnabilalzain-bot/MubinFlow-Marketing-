# Framework: matching Arabic and Latin in a mark

Verified: 2026-12-11

## When to use

Use it after the pairing choice in the Arabic and Latin pairing
framework, when the two names must sit together and look like one
brand. That framework picks the strategy and the lockup order; this
one does the matching.

## The matching terms

- Stroke: the thickness of the main stem or pen line.
- X-height: for Latin, the height of the lowercase body. Arabic has no
  case; its body height is measured on the joined letters at the
  baseline (the medial forms).
- Baseline: Latin sits on one line. Arabic letters join along a main
  line and in some styles the baseline slopes or steps, so set the
  Arabic on its joining line [S25].
- Stroke logic: the pen that drew the strokes. Monolinear Arabic suits
  a monoline Latin sans; calligraphic Arabic suits a Latin with
  contrast [S26][judgment].

## How

1. Pick the strategy: match the scripts (sans with a modern Kufic or
   plain Naskh; serif with Naskh or Thuluth) or contrast them (cursive
   Arabic with a sans) [S2]. Treat it as practice [unverified].
2. Match stroke, not size. Set the Arabic stem equal to the Latin stem;
   then size the Arabic body to about 1.1 to 1.3 times the Latin
   x-height [judgment]. The step is the same as in the pairing
   framework; do it here with measurements on the sheet.
3. Match baseline. Side by side: the Arabic joining line on the Latin
   baseline. Stacked: both centred on the mark axis, equal clear space
   above and below.
4. Match the colour of the text block. Squint at 24 px: neither name
   may look darker or lighter. If the Arabic looks heavier, thin its
   stroke; do not shrink it [judgment].
5. Match the details: dots round if Latin counters are round, square
   if the Latin is square; terminals flat with flat, round with round.
6. Match the contrast: a high-contrast Latin serif wants a Naskh with
   visible thick and thin; a monoline Latin wants a monolinear Arabic
   [S26][judgment].
7. Check vertical extents: Arabic ascenders (alif, lam) and descenders
   often run past Latin ones; set the clear space from the larger of
   the two so the lockup does not crowd.
8. Build both orders (Arabic right, Latin right) and keep every
   measure identical in both.
9. Measure and record: Latin stem, Arabic stem, x-height and body
   height, baseline offset, gap between names. A reviewer must be able
   to repeat the build.

Tool step: `packages/vector-kit` `matchWeights` measures both stems from the
outlines and returns the ratio; `smallSizeCheck` renders the lockup at
16, 24, 32 and 80 px.

## What the layout standard adds, read 14 Dec 2026

- The joining line is the Arabic baseline; Arabic text is right
  aligned by default [S13409]. A lockup that sits the Arabic on the
  Latin baseline by its descender breaks that.
- To keep letters joined in a drawn name, the standard prefers the
  zero-width joiner and marks the tatweel character as not
  recommended [S13409]. In a logo the join is drawn, never typed.
- Digit sets differ by region [S13409]: if the mark carries a number
  (an establishment year), pick the set and write it down.

## Choosing

- Match by stem and measured body height: fits a custom or paired
  Arabic and Latin. Near alternative, equal point size: why not, the
  Arabic then looks small.
- Share a joining line with the Latin baseline: fits horizontal
  lockups. Stacked lockups share a centre axis instead; why not
  mix the two in one set.
- Draw the Arabic custom: fits a name that will live for years. For a short
  job, adapt a cleared face, never merely type the name; see rights-and-fonts.

## Worked mini-example

Rimal Roastery (fictional): Latin geometric sans stem 12 units;
Arabic modern Kufic stem 12 units. Latin x-height 60; Arabic body
height 72 (a ratio of 1.2). Gap 24 units. The Arabic joining line
sits on the Latin baseline. At 24 px the Arabic looked a little darker,
so its stem went to 11.5 units
(within 5 per cent of the Latin).

## Failure modes

- Same point size for both: the Arabic looks small.
- Latin translated and set under the Arabic: two logos.
- The Arabic sits on the Latin baseline by its descender instead of
  its joining line.
- Latin ornate, Arabic plain (or the reverse): two brands.
- The lockup measured in one order only.
