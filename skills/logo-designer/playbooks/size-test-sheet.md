# Playbook: the test sheet

## Trigger

A mark exists as a vector: each of the three built marks, the two
shown routes after colour, and the signed mark before files are
built.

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
  view a print at true size, and ask the maker for the minimum
  line; about 0.25 pt is a common floor for a positive line
  [judgment].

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
