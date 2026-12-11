# Playbook: the logo method, step order

## Trigger

The `logo-brief` is confirmed and paid. This playbook sets the order
of the whole design job; the other playbooks carry the detail of each
step.

## Inputs

`logo-brief`, the client's own marks, the licensed font list, and the
kit in `packages/vector-kit` (`constructionGrid`, `matchWeights`,
`smallSizeCheck`, `contrastRatio`, `onBackgrounds`).

## Steps

1. Survey the field (field survey framework; search playbook). 24
   marks, four tags each, crowded and open zones, three look-alikes,
   the gap, one page. Done when the one-page sheet ends with the
   not-a-trade-mark-search line.
2. Generate ideas (idea generation framework). 30 or more thumbnails
   over letter, symbol, abstract, emblem and wordmark, Arabic drawn
   from the first thumbnail; cut with the six named tests to three,
   with reasons. Done when three ideas have written reasons.
3. Choose two routes and the reserve. Done when the choice is
   recorded; the reserve is not shown unasked.
4. Build each route on a grid. Call `constructionGrid` for the guide
   set; every anchor on the grid or a circle; then optical correction.
   Done when the overlay is saved with the route.
5. Draw the Arabic (Arabic lettering framework): style, four lines,
   module, forms, dots, joins, kashida limits. Done when the lettering
   record is on the route.
6. Match the two names (matching and lockup frameworks). Call
   `matchWeights(latin, arabic)`; Arabic stem within 5 percent after
   the offset. Done when both stems and the offset are recorded.
7. Draw the lockups in both orders, stacked and side by side, and the
   small form. Done when each lockup exists in both orders.
8. Measure small: `smallSizeCheck` at 16, 24, 32 and 80 px wide for
   the mark and the lockups; thinnest stroke and smallest counter at
   least 1 px. A fail is rebuilt once as a small form, then dropped.
   Done when the numbers are on the test sheet.
9. Set colour: `contrastRatio(fg, bg)` for every pair (text 4.5:1,
   marks 3:1), then `onBackgrounds(svg, colours)` on every ground the
   client uses. Done when each ratio and each PNG is on the sheet.
10. Score each route with the critique rubric; run the size test sheet
    playbook; then present (present-the-routes playbook). Done when
    the pre-hand-off checklist passes.

## Decision points

- Fewer than 24 marks exist: say the field is thin, widen the far ring
  once, and record the count.
- A route fails step 8 twice: drop it and show the reserve in its
  place; tell the Creative Director, never the client first.
- `matchWeights` cannot bring the Arabic within 5 percent without
  breaking the style: change the style or the Latin, not the limit.
- The kit lacks a named tool on this machine: say so on the sheet and
  measure by hand with the numbers recorded; never skip the step.

## Quality gate

The survey sheet, 30 thumbnails with strikes, three reasoned ideas, two
routes on a grid, the lettering record, the stems, the small-size
numbers and the contrast and ground renders, all on one test sheet.

## Output

`logo-routes` with the test sheet and the overlay attached.

## Failure modes

- Drawing before the survey, or after one look.
- A cut made by liking, with no named test.
- Arabic drawn last.
- Small size judged by eye alone.

## Effort

Two to three days of agent time for a full run.
