# Playbook: put a real product into a scene

Verified: 2026-12-06

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

The product must be shown exactly as it is (pack, bottle, device,
vehicle, a property's photograph) and the scene around it is generated
or filmed without it. The generation plan marks the plate as "product
absent" or the generated product is not true.

## Inputs

Product photographs: several angles, flat light, sharp, at least the
size the product will occupy in the final frame; the plate (a still or
a clip); the shot's camera move; `brand-guidelines`.

## Steps

1. Check the plate is made for this: a clear surface where the product
   will sit, a camera that does not move through the product's space,
   a light you can read. Done when you can say where the light comes
   from and how hard it is. If the plate has a generated product in
   that place, remove it first (clean-up and remove).
2. Pick the product view that matches the plate's camera: height of
   the lens against the product, the angle to its front, within 10
   degrees. [judgment] A mismatch cannot be fixed by a transform.
3. Cut out the product (cut out a subject). A supplied cut-out is
   preferred.
4. Set scale and perspective with the
   [perspective](../frameworks/perspective-scale-and-lens.md)
   framework: the horizon line, the surface plane, a known object for
   size.
5. Place the contact: the base touches the surface; add the contact
   shadow first. Then the cast shadow in the plate's direction and
   softness; then the reflection if the surface is glossy.
   Numbers are in
   [light, shadow, reflection](../frameworks/light-shadow-reflection.md).
6. Match: blacks and whites, colour cast, softness, grain, lens
   effects, as in
   [grain match](../frameworks/grain-sharpness-and-colour-match.md).
7. Add interaction: steam passes in front, a hand's shadow falls on
   the pack, condensation on a bottle. One or two touches; every one
   is a risk of looking fake. Done when the product is part of the plate
   and not on top of it.
8. If the camera moves, track the plate (track and attach). A
   product that slides on a pan is the commonest failure.
9. Check the label: text is the supplied artwork, unchanged. Compare
   with the supplied photograph at 100 per cent. Any change to the
   label is a refusal (product truth).
10. Look at the first frame and the cover frame: the product is the
    sharpest, best lit thing in the shot unless the brief says
    otherwise.

## Choosing

- Still cut-out on a locked plate: fits a product at rest on a clear
  surface with a known light; does not fit a rotating or held product.
- Tracked placement: fits a moving camera; costs the track and its
  slip measure (see [track and attach](track-and-attach.md)).
- Generated product reference: fits a plain shape with no print; never
  for a label, a logo or Arabic print.
- Reshoot the plate: fits a plate with no readable light or no clear
  surface; cheaper than a repair that shows.
- Near alternative: image to video from the photograph; no composite
  pass, but the label can drift; see the generation specialist's
  composite or generate ladder.

## Decision points

- Hand holding the product: the hand must be real or well made; a
  generated hand around a pasted pack fails the grip. Ask for a
  shot with the pack already in the hand and fix the pack's label by
  texture replacement on the pack (track it), or change the shot.
- Product moves or rotates in the shot: a still cut-out will not do.
  Use the client's footage of the product or their own 3D model, or
  change the shot to a locked camera.
- Plate light is soft and overcast: the shadow is a faint, wide dip;
  do not draw a hard shadow.
- Plate is a narrow lens, product from a wide lens: perspective
  clashes; find another view.

## Quality gate

No floating (contact shadow present); shadow direction and softness
agree with the plate; edge halo under the matte-quality limit;
reflection or its absence is right for the surface; label unchanged;
the shot at phone size at 100 per cent crop of the product.

## Output

Placed shot reference, before and after, measures: row of the
`composite-pass`.

## Failure modes

- A floating product (no contact shadow).
- A shadow that points toward the light.
- A sharp product in a soft plate (or the reverse).
- Perfect colour with the wrong light colour on the edges.
- A label that has been "improved" by a model: not allowed.
- A glossy surface with no reflection at all of the product.

## Effort

One locked-camera shot with a supplied cut-out: 1 to 2 hours. A
panning shot with a track and a reflection: 3 to 5 hours. [judgment]
