# Recipes: proof, lists, prices and offers

Verified: 2026-12-16

Read when the shot carries a true figure, a person, a spoken claim, a
list of facts, a price or an offer. Shared rules:
[recipes.md](recipes.md). Curves:
[easing-and-springs.md](easing-and-springs.md). Arabic:
[method-arabic-and-gulf.md](method-arabic-and-gulf.md).

When you need X, read from the line of Y:
- a figure, a person or a spoken claim: `## Proof`
- several facts one after another: `## Lists`
- a price, a discount, a dated offer: `## Price and offer`

Fits: a shot that carries a true figure, a person, a spoken claim, a list of
facts, a price or an offer.

Not for: the shared rules (recipes.md), the curves (easing-and-springs.md) or
Arabic rules (method-arabic-and-gulf.md).

## Proof

### R1 Figure roll (`recipe-proof-figure`)
- Job: one true figure, with what it counts, held long enough to read.
- Frames: 90; roll starts at 6, takes 36; rest at 42; hold to 90.
- Moves: 1 the panel appears. 2 digits of fixed width roll to the
  figure, exponential out. 3 the label is there from frame 6.
- Join: in, clean ground or a dissolve; out, fade.
- Sound: `tick` at 6; one `hit` on the landing frame, 42.
- Not for: a figure the client cannot source; two figures at once;
  a figure that is not true at its end value.
- Right to left: digits roll in the order they are read; use eastern
  digits only when the client's material does; the label starts right.

### R2 Bar rise (`gfx-chart`, `type: bar`, `layout: rows`)
- Job: show one result rising against its own earlier values.
- Frames: 90; bars 45 frames, one highlighted bar; rest by 45.
- Moves: 1 bars grow from the reading start, standard decelerate
  `(0, 0, 0, 1)`. 2 the highlight bar lands last. 3 hold.
- Join: in, dissolve; out, fade.
- Sound: `rise` under the growth, `hit` on the highlight bar.
- Not for: more than six bars; values with no baseline; a trend of
  two points (use R1).
- Right to left: rows start at the right edge; the time axis
  direction is written on the sheet and read by the panel.

### R3 Name strap (`recipe-name-strap`)
- Job: name and role of a person on screen, the recurring strap.
- Frames: 90; wipe in 14; wipe out the last 10; it never moves between.
- Moves: 1 plate wipes in from the reading start, standard. 2 hold.
  3 wipe out.
- Join: in, 12 frames after the shot starts, never on a cut frame; out,
  its own wipe before the next cut.
- Sound: none; a person is on screen and the voice is the sound.
- Not for: a shot under 3 seconds; a caption; a third line.
- Right to left: the plate wipes from the right; the Arabic name is
  the name line when Arabic leads.

### R4 Caption pill (`active-caption`)
- Job: the spoken words, the active one marked, for sound-off viewers.
- Frames: follows the voice; group of four words per pill.
- Moves: 1 words appear as spoken; the active word takes the mark.
  2 groups swap on a 3-frame fade.
- Join: in, 4 frames before the voice; out, with the last word.
- Sound: none; it is the sound's picture.
- Not for: a hook line (the lead is H1); text that is not spoken.
- Right to left: groups run right to left; word marks never split a
  joined word.

## Lists

### L1 List reveal (`recipe-list-reveal`)
- Job: up to four facts that belong together, read in order.
- Frames: 90; each fact 14 frames, 8 apart; rest by 38.
- Moves: 1 a short rule then the fact, exponential out. 2 hold. 3 fade.
- Join: in, clean ground; out, fade.
- Sound: `tick` on each fact's first frame.
- Not for: more than four facts; sentences; numbers that need a chart.
- Right to left: stack and rules start at the right.

### L2 Tile grid (`split-grid`)
- Job: show several things sold at once, a range, not a story.
- Frames: 90; tiles in 4 apart; one tile may expand at 60 for 12.
- Moves: 1 tiles arrive in reading order. 2 one expands (`expand`).
  3 hold.
- Join: in, dissolve; out, T2 whip push.
- Sound: `tick` per tile; `hit` when one expands.
- Not for: fewer than three things; pictures of unequal quality.
- Right to left: tile order runs right to left, row by row.

### L3 Line fade (`text-range`)
- Job: two calm lines for a quiet brand where no list marker is wanted.
- Frames: 90; each word fades in over its own range; rest by 50.
- Moves: 1 words fade with a small `fromY`, never a scale. 2 hold.
- Join: in, dissolve; out, dissolve.
- Sound: `bed` only.
- Not for: energetic work; more than two lines.
- Right to left: units are words, from the right.

## Price and offer

### O1 Offer badge (`recipe-offer-badge`)
- Job: a real, dated offer shown once in a burst.
- Frames: 90; pop 9, three per cent overshoot, still after 24.
- Moves: 1 pop from 0.8 scale. 2 hold still. 3 fade the last 6.
- Join: in, a beat after the product is seen; out, fade.
- Sound: `hit` on the pop's peak frame.
- Not for: an offer with no end date or terms; two badges at once; a
  discount the client cannot show a base price for.
- Right to left: the figure keeps its digits; the badge sits by the
  Arabic reading start.

### O2 Price count (`recipe-price-count`)
- Job: a price rolled up to its true figure, the currency before it.
- Frames: 90; count starts 6, takes 30; rest at 36.
- Moves: 1 digits roll, exponential out. 2 hold. 3 fade.
- Join: in, after the product is seen; out, fade or E1.
- Sound: `tick` at 6; `hit` on 36.
- Not for: a price not true at the end value; a discount (O1);
  decimals.
- Right to left: Western digits unless the brief sets eastern; the
  currency mark and digits tested in both orders on a still.

### O3 Price shine (finish `light-sweep`)
- Job: draw the eye to a price that is already at rest.
- Frames: 30; one sweep, 24 frames, once.
- Moves: 1 the price is at rest. 2 one light sweep crosses it,
  standard `(0.2, 0, 0, 1)`. 3 nothing repeats.
- Join: in, after O2 at rest; out, cut or E1.
- Sound: `tick` as the sweep crosses the figure.
- Not for: a serious or restrained brand; any price shown for under a
  second; a loop.
- Right to left: the sweep crosses from right to left.
