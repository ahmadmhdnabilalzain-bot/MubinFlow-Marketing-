# Playbook: true views, artist's impressions and permit wording

Verified: 2026-12-11

## Trigger

A picture of a building, a unit, a view or a place that is sold or not
yet built. Extends
[product and place fidelity](product-and-place-fidelity.md) and
[aerial](aerial-drone-and-time-lapse.md).

## Inputs

The architect's renders and floor plans, the floor heights, site and
drone photographs, the neighbouring buildings, the sales list of units,
the `compliance` wording and the permit details for the piece.

## Steps

1. Name the true source of each thing shown: finishes and layouts from
   the architect's renders and drawings; views from site photographs or
   drone captures taken at the height of the floor, in the direction of
   the unit; neighbours from the same captures. A model is not a source
   of what a window sees.
2. Make a view table by floor band: floors, direction, what is truly
   seen (open sea, partial sea, a neighbouring tower at X metres). The
   floors facing a neighbour are shown as they are. "A sea view from
   every unit" is never generated: no floor band is drawn with a view
   the table does not hold.
3. Where no capture exists for a band, ask for it (a drone at that
   height, or a camera on a neighbouring roof) or use the architect's
   3D model with the sun path; until then a neutral angle is shown.
4. A generated picture shown to buyers is an impression. The wording
   ("artist's impression" and its Arabic) and its size and place are
   `compliance`'s; the designer sets the type, never a model. The plan
   leaves a clean strip for it on every frame.
5. Permit and registration details: Dubai's Land Department issues
   real-estate advertising permits through its Trakheesi system; the
   service page lists electronic advertisements, outdoor, printed and
   project launch events among the permit kinds and a copy of the
   advertisement is part of the application [S96]. The permit number
   is text from the permit, placed by the designer; no model makes it.
   For Dubai property the service page also says unit marketing for an
   unregistered off-plan project is not allowed in an exhibition. Other
   emirates have their own rules; `compliance` decides. Nothing here
   claims any piece is permitted.
6. Never show what the building will not deliver: a finish not in the
   specification, an amenity not in the plan, a view not in the table.
   A missing finish (a bathroom floor no one specified) is asked of the
   architect; marketing wishes ("make it marble") are not sources.
7. Accept rows: finishes match the render; the view matches the table;
   the neighbour is present on the south floors; the impression strip is
   clear; no number, name or permit is made by a model.

## Decision points

- Sales wants one sea for all floors: the table decides, and the answer
  to Sales says which floors have which view.
- A buyer-facing film uses a generated sky: the sky is allowed, the view
  line is not moved.

## Output

The view table, the source list, the clean-strip rule and the accept rows.

## Failure modes

- A view drawn from an imagined window.
- A permit number made by a model.
- An impression with no label.

## Effort

A day for the table once the captures exist.
Example: [true views](../examples/sidra-court-true-views.md).
