# Playbook: product and place fidelity

Verified: 2026-12-10 (film study added)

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
7. Accept rows for fidelity, read by `viewer-frames` against the reference:
   shape, label, count, colour within the colourist's measures
   (the `colourist`'s keep-the-product-true playbook), landmark
   geometry, sign text, shadows that fit the stated hour. A fidelity
   test uses readers of another model family than the generator; the
   generator does not mark its own work. Flag weak light or low
   resolution in the client's photographs before they become
   references. A re-make after a failed agency check is the agency's
   cost, not a change order.
8. Record the route in the plan, one route per shot (shot, composite or
   generate), with the reference ids. Done when no row reads "shoot or
   generate".

## The client's own pictures are the real product

Owner (`LEDGER.md` 4da): a product on the client's website is the
real product. Source for the film route: `docs/research/ai-film-1.md`.

1. Take the pictures from the client's site or files: every side
   available, the pack artwork if they have it. Done when each is a
   reference with its source address and date, and the sheet lists it.
2. Plate-lock by compositing. The generated frames carry the scene, the
   hand, the light and the motion; the client's real picture (cut out,
   same size and perspective) is placed over the product in every frame
   and tracked, so label, logo and Arabic on the pack are the client's
   pixels and never redrawn. Hand the frames and the picture to the
   `compositor`; accept rows check the label at full size, the edge and
   the shadow.
3. Turning shots (a pack that rotates, a camera that orbits): a model
   cannot be trusted to hold a label across angles. Build a 3D model
   from the client's pictures (our connector: `generate_3d`, or the
   `blender` pack), use it for pose, perspective and motion, and put
   the real label pixels on it by compositing; a generated texture
   is a drawing and fails the rule.
4. Where only one picture exists, the turning shot waits or becomes
   a cut between the sides the client has shown; do not invent a back.
5. Light and grade: the composite takes the scene's hour, direction and
   colour so the product sits in it; the `colourist` checks colour
   against the reference value.
6. Per-shot route in the plan: generate (product not in frame), or
   composite (product in frame), or 3D plus composite (product turns).
   No row may read "generate the product".
7. Drift check at every return of the product: shape, label, count,
   size against the hand, colour value, against the client's picture,
   not against the previous shot.

## Places across a film

- One empty establishing wide per place, with the light source clear and
  three or four spotter details; every later angle of the place is
  checked against it, and an Element made from it holds the place
  across shots.
- A place is harder to hold than a face: furniture position, light
  direction, wall colour, window view and hour all stay fixed while the
  camera moves. Name them on the sheet.
- A real place named in the film comes from the client's own pictures or
  a shoot; a generated layout of a real place is not that place. Where
  the layout must match from every angle, build it in 3D from the
  references and render the angles.

## Choosing

- Composite the supplied photograph: fits any label, logo, count or
  colour that must be true; does not fit a turn the photograph does not
  cover (ask for more views).
- Image to video from the photograph: fits a short slow move with the
  label area still; does not fit a hero close-up at the last frame.
- Generated plate of an invented setting: fits when the brief names no
  real place; does not fit a named venue or skyline, which come from
  the client's own pictures or a shoot.
- Near alternative: a reference-based generation of the product; only
  for a plain shape with no print, and the proportions are measured.

## Decision points

- The client says "just have the AI make the box": the box is
  composited from the real pack file, or the shot waits for a photograph.
- A model returns the right place with wrong signage: composite the real
  sign; do not reroll for luck.
- The venue is a real building that must be recognisable: reference
  plates and a `viewer-frames` check of the geometry; if it fails, the shot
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

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
