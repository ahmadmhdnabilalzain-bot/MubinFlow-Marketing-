# Playbook: product and place fidelity

Verified: 2026-12-10

## Trigger

A shot shows a real product, pack, dish, label, venue, street, harbour,
building, or any named place. The picture must be true to the thing the
client sells or the place the film names.

## Inputs

The client's product photographs and pack files, the venue references
(photographs, plans, a sun-hour note), `creative-brief`,
`brand-guidelines`, the claims rows, the
[composite or generate](composite-or-generate.md) playbook, the
[match to live](match-generated-to-live.md) playbook.

## Steps

1. List every real thing in the shot: product, pack, label, logo,
   Arabic text on a surface, place, landmark, sign, plate, uniform.
   Done when each has a row and a reference.
2. Product fidelity rule: the shape, proportions, label, logo, count,
   size against the hand, colour and finish match the reference. A
   product that is wrong in the picture is a false claim. Where the
   reference is missing, write "no reference" and do not generate the
   hero: ask for the photograph, or use the stall plan
   ([no photographs](stall-plan-no-photographs.md)).
3. Real text is never generated: label copy, the logo and any Arabic on
   a surface are composited from the client's file, not drawn by a
   model ([Arabic text test](arabic-text-model-test.md)).
4. Place fidelity rule: a film that names a real place is shot there or
   built from references of it. A generated plate of the harbour, the
   skyline, the shop or the street is not the place. Done when each
   named place has references and a stated hour and light direction.
5. If the place cannot be had, do not substitute and still name it:
   either the place is changed to an invented one and the line stops
   naming the real one, or the shot waits. No "generated background if
   the shoot fails" fallback, ever, for a real place or a real product.
6. For a place plate that is allowed (an invented setting): mark it
   "invented place" in the plan, hold landmarks out of the prompt, and
   give the colourist the hour and light.
7. Accept rows for fidelity, read by a person against the reference:
   shape, label, count, colour within the colourist's measures
   (the `colourist`'s keep-the-product-true playbook), landmark
   geometry, sign text, shadows that fit the stated hour.
8. Record the route in the plan, one route per shot (shot, composite or
   generate), with the reference ids. Done when no row reads "shoot or
   generate".

## Decision points

- The client says "just have the AI make the box": the box is
  composited from the real pack file, or the shot waits for a photograph.
- A model returns the right place with wrong signage: composite the real
  sign; do not reroll for luck.
- The venue is a real building that must be recognisable: reference
  plates and a person's check of the geometry; if it fails, the shot
  uses details only (the door handle, the drum) rather than a wrong wide.

## Output

Fidelity rows in the `generation-plan`: thing, reference id, route,
accept row, and the stated hour and light for each place.

## Failure modes

- A generated skyline passed off as the real one.
- Label text drawn by the model.
- A fallback that swaps a real place or product for a generated plate.
- One route named "real shoot, or generated if needed".
- Colour that drifts from the product's reference under a pretty look.

## Effort

Twenty minutes a product or place to collect references; five a shot to
check.
