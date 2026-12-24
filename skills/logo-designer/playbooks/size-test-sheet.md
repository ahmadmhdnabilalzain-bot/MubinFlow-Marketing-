# Playbook: the test sheet

## Trigger

A mark exists as a vector: each of the five built marks, the
routes after colour, and the signed mark before files are built.

## Inputs

The mark's SVG (primary and any small form), pictures of the three
look-alikes and up to five more marks from the field sheet, and
`testSheet(svg, options)` in `packages/vector-kit`. Options: `shelf`,
`blur`, `ink`, `dark`, `paper`, `cell`, `maxWidth`.

## What the sheet is

One picture that shows the mark where marks fail. It is made after
the mark, to look at; it is never a gate an idea must pass before
it is drawn. Five views:

- Small: the mark at 16, 24, 32 and 80 px, with the flags of the
  small-size check (`stem-too-thin`, `marks-fused`,
  `counters-closed`, `gap-too-thin`, `counter-too-small`).
- One colour: black on white, nothing but the shape.
- Reversed: white on dark.
- Blurred, at two strengths: what is left is the silhouette.
- The shelf: the mark in a row with up to eight of the field's
  marks at equal optical size.

## Rows by use

Add one row for each use on the usage list, with the maker's
numbers ([marks for making](../frameworks/marks-for-making.md)):

- Thermal 1-bit at 9 mm (203 dpi, 72 dots): black only, gap
  0.3 mm or more, counters held.
- Embroidery at 38 mm: the heavier optical size, stitch-out asked.
- Foil at 28 mm: finest stroke 0.34 mm, gap 0.45 mm, dots open.
- Emboss at 18 mm: thickened thin parts, 0.54 mm or more.
- Woven at 22 mm: the heavier size, two yarns for a stroke.
- Dotless reading at 24 px, dots at 2 px or more.
- Tail and livery: flat colour, distance blur
  ([scale](../frameworks/marks-that-scale.md)).
- Brass wall: one colour, reversed on mid grey.
- 24 px app icon and 16 px favicon.

## Steps

1. Call `testSheet` on the mark, passing the field's marks for the
   shelf row. Keep the PNG and the flags. Done when the sheet
   exists for each mark.
2. Look at the picture itself, fresh, at true size. Read the
   views in this order and write one line on each:
   - Blur: is there a silhouette, and is it this mark's? `chase.md`
     blurred is still a ring with a square gap; a thin wordmark
     blurred is a grey bar. A grey bar is acceptable only for a
     wordmark whose one move still shows.
   - 16 px: is it the same mark, or a different, worse one? Counters
     filled, dots fused to stems and joins closed are the usual
     losses; Arabic dots go first.
   - One colour and reversed: does the idea survive without colour?
     Does anything swell or vanish on dark? Thin strokes look
     thinner reversed.
   - Shelf: find the mark in the row. If your eye does not land on
     it in a second, it is dressed like its rivals; say which rival
     and what they share.
   Done when four lines are written for each mark.
3. Read the flags as pointers, not verdicts. A flag at 16 px tells
   you where to look; the picture tells you whether it matters. A
   clean flag list with a blur that has no shape is still a weak
   mark.
4. Repair once. Thicken, open the counter, pull dots off stems,
   drop a detail, or draw a small form: a heavier, more open
   version for 16 and 24 px that keeps the one move
   ([marks that scale](../frameworks/marks-that-scale.md)). Re-run
   the sheet. Done when the mark holds, or is dropped.
5. Record what the sheet showed
   ([test sheet record](../templates/review-logo-test-sheet.md)) and
   keep the PNG beside the route. Done when both are stored.
6. On the signed mark, run the sheet again and the brand kit's own
   checks (clear space, Arabic joined and right to left, palette,
   contrast) before any file is built. Done when the kit's report
   is attached.

## Design a test that has a threshold

Use it for any question phrased as "does it survive", "how often is it
misread", "which colour" or "which of two marks". Every such test is
an automated render-and-read test. No person is recruited: no
customer sample, no native readers, no street survey (the machine
stranger test in [pre-hand-off](../checklists/pre-handoff.md), the
reads in [tools](../tools.md)). More on intervals and tests:
[measurement intervals](../../measurement/intervals.md) and
[test statistics](../../measurement/test-statistics.md).

1. Unit and readers. The unit is a render: vary the size (16, 24, 32,
   80 px), the ground, the blur, the crop and the font fallback. The
   readers are model readers, each on its own cold prompt, no memory
   of the other reads, the question fixed ("what word is this?",
   "what sector?"). Done when the render list and the prompt are
   written.
2. Threshold first. Write, before any run: the read-rate that passes,
   per size, and the sector placed [judgment]. Example form: name
   read by at least 90 per cent of reads at 32 px, sector placed by
   at least 3 in 5. Done when the line is dated before the run.
3. How many reads. To catch a defect that shows in a share q of the
   renders at least once, with chance c: **n = ln(1 - c) / ln(1 - q)**,
   rounded up. For c = 0.95 and q = 0.10, n = 29; for q = 0.05, n =
   59. Round up to cover every render variant. Done when n is
   written with q and c.
4. Report a count, an interval and the change. Count: k misreads in n.
   Interval: Wilson score for a proportion, p = k/n, z = 1.96:
   centre = (p + z^2/2n) / (1 + z^2/n); half-width = z x square root
   of (p(1 - p)/n + z^2/4n^2) / (1 + z^2/n) [S40] [S41]. Difference
   from a stated rate: an exact binomial test, the chance of k or
   more misreads in n at that rate. Then say what would change the
   decision (the number of misreads that flips pass to fail, or the
   repair to try). Done when all three are written.
5. A poll never overrides a read-back. If the mark fails the read at
   size, a count of preferences for it changes nothing; repair, then
   re-run [judgment].
6. Residual risk, in the test note: models share blind spots, so the
   interval describes these readers and renders, not all people. Write
   it down; do not escalate it to a person, and do not claim a person
   read the mark. The words are "checked by automated readers".

Worked case (Najma Tea, fictional; Arabic name نجمة, dots on three
of its four letters). Question: does the name misread at 24 px
often enough to matter? Threshold, written first: misreads of 5 per
cent or fewer. Defect that matters: one render variant in ten, so
n = 29; 40 reads are run, ten renders of each of four grounds and
blurs. Result: 6 misreads in 40, 15 per cent. Wilson: 7.1 to 29.1 per
cent. Exact binomial against 5 per cent: chance of 6 or more in 40 is
0.014, so the rate is above the stated one. Decision: fail; open the
dots, then re-run. It would flip to a pass at 4 or fewer misreads in
40 [judgment]. Residual risk: model readers share blind spots.

## Decision points

- Fails only at 16 px: draw the small form and keep the full mark
  for larger uses.
- The Arabic thins or fuses at 80 px wide while the Latin holds:
  raise the Arabic stroke or stack the lockup
  ([bilingual lockup at small size](../frameworks/bilingual-lockup-small.md)).
- No silhouette and no visible move after one repair: the idea is
  in the detail, not the form. Drop the mark; do not tweak again.
- Lost on the shelf but strong alone: change form or colour away
  from the nearest rival, both if it is well known.
- The usage list has a sign or a print smaller than 20 mm: also
  view a printer's proof at true size, and have the client ask the maker
  for the minimum line; no stroke or gap of the mark under 1.5 pt at card
  size, other lines not under 0.25 pt [judgment].

## Quality gate

Each shown mark has a sheet you looked at, four written lines, and
the repair or small form it led to. The lines say what was seen;
none says a person reviewed it.

## Output

One sheet a mark (PNG, flags and the record).

## Failure modes

- Reading the flags and not the picture.
- Judging the artboard at 800 px and calling it tested.
- A gradient hiding a failed one-colour view: test the flat twin.
- A shelf row of famous marks from other fields: the row is this
  client's rivals.
- Using the sheet to defend a mark instead of to see it.

## Effort

Minutes a run; the looking takes longer than the rendering, and
should.

## Choosing

- The full sheet (16, 24, 32, 80 px, one colour, reversed, blurred at
  two strengths, shelf): fits each of the five built marks and the
  signed mark. Near alternative, a three-size sheet: why not, blur and
  shelf find the faults that sizes do not.
- True-size print proof: fits a stamp, a card and any use under 20 mm.
  Not needed for a sign read at distance; use the distance test.
- Real-device check: fits an app icon; the client's developer views
  it on a phone. Until then write "device check open".
- A threshold test: write the pass number before the render, as the
  section above says; a test with no threshold is a look.

## What the vendors add, read 14 Dec 2026

- Material states the icon at 24 dp with a 48 dp touch target, drawn on
  whole pixels [S15200]. Render the 24 px row on a pixel grid and look
  at the 1x screen, not a zoom.
- Apple says thin lines and sharp corners lose crispness small [S15206];
  watch the thinnest stroke and the sharpest corner on the 24 px row.
- A logo that is a link needs a variant with enough contrast; the
  logo itself is exempt from the ratio [S8201]. Run the ratio on that
  variant.

## More traps

- Reading the sheet at 200 per cent zoom.
- A pass on the flags and a failed look: the look wins.
- The same blur strength for every mark; blur by the size of the mark.
