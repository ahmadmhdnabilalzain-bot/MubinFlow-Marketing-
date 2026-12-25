# Playbook: composite the real product, or generate it

Verified: 2026-12-06

## Trigger

A product, pack, label, logo, screen or place of the client's appears in a
generated picture or shot.

## Inputs

`production-plan` routes, the client's pictures, the product's printed
details, the list of what the shot needs to show of it. The rule that a
changed shape, label or colour fails the attempt however good the rest is:
[product fidelity](../../media-generation/SKILL.md). The work of laying the
product in belongs to the Film Editor (`composite-pass`) and the Graphic
Designer's renderer; you plan it and generate the plate.

## Steps

1. List what of the product the shot must show: silhouette only, the front
   face, the label legibly, the product in use, two sides. Done when each
   item has a row.
2. Apply the ladder, top first:
   1. Plate and composite: generate only the scene, empty where the product
      goes, and lay the real photograph in (with a matte, shadow and
      reflection). Use whenever the label must read, the colour must be
      exact, or a print must be true.
   2. Image to video from the client's photograph, short and slow, the label
      area out of motion [judgment].
   3. Reference-based generation with several views, when the product moves
      or is held; the label may drift, so the accept rows judge it [judgment].
   4. A product from words: never.
3. Prepare the plate: ask for the scene with "an empty space where a
   product will be placed, a flat surface at the right height, light from
   the left, soft shadows" and keep the camera locked so the composite does
   not need tracking [judgment]. Done when the plate's light direction and
   horizon are written into the plan for the film editor.
4. Match what a composite needs: one light direction, a surface to cast a
   shadow on, a believable reflection (glass, stone, water), and grain that
   matches (the plate is generated at the same size as the final) [judgment].
5. For a moving shot, make the plate with a locked camera and move the
   product in the composite, or use image to video from a still that already
   holds the product and accept the risk of drift on the label, naming the
   composite as the fall-back in `risks`.
6. State in the plan which element each asset's accept rows hold true: "tin
   label legible and equal to the client's photograph" is a row for the
   composite, not for the model.

## Choosing

Pick by the rung the shot needs, not by habit or by price:
- Rung 1 (plate and composite): the label must read, the colour or
  print must be exact, or a screen or Arabic print is in frame. Costs
  the film editor's pass in the schedule.
- Rung 2 (image to video from the photograph): a short slow move, the
  label area still. Does not fit a close-up on the label.
- Rung 3 (reference generation): the product moves or is held and the
  accept rows can judge drift. Does not fit a printed pack.
- Rung 4 (from words): never for a real product.
Near alternative to the ladder: a new photograph or clip from the
client, named when no rung passes; we shoot nothing.

## Decision points

- Label that must be legible at the last frame, in a hero or close-up
  frame: composite, always [judgment]. A label small in frame during a
  slow push-in, with the move ending before it fills the frame: image to
  video from the photograph is allowed, with the label row on the last
  frame and the composite named as the fall-back [judgment].
- Product is a simple shape with no print (a plain cup, a bare bottle):
  reference generation is acceptable; check the proportions.
- Product held in a hand: hands are a catalogue fault; make the hand and the
  product separately and composite, or choose a shot without the hand.
- A screen or interface: never generated; it is laid on from a capture
  (`motion-design`) [judgment].
- A pack with Arabic print: composite
  ([rule](../frameworks/arabic-in-images.md)).
- Lead time: a composite needs the film editor's pass; the plan must give it
  time. If the piece needs compositing the production plan says so
  (`piece-needs-compositing`).

## Quality gate

Each real element has a route (composite, image to video, reference) with a
reason; the plate's light and horizon are written; the fall-back is a
composite wherever the first route is generation.

## Output

Asset rows for the plate and, where the plan says so, a note for the
`composite-pass`; accept rows that name the client's photograph as the
standard.

## Failure modes

- A plate with the product partly generated "as a placeholder": it conflicts
  with the real one and the seam shows. Ask for the space empty.
- A plate generated at a smaller size and enlarged: grain and softness
  differ from the product; generate at the final size.
- Light that comes from two sides: the composite cannot be matched.
- A moving camera on the plate: the composite needs tracking and the shot
  costs a repair step.

## Effort

Twenty minutes to plan; the film editor's time is the cost.
