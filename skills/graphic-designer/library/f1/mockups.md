# Mockups and product rendering

Verified: 2026-12-13

When you need X, read from the line of Y:
- Which kind of mockup: "Choosing".
- Building a flat or photographic mockup: "Methods".
- Checks so it is honest: "Honesty and checks".
- What was run here: "Running it here".

## When to use

Use when a design must be shown on a surface: a pack, a sign, a van,
a card, a screen, a shirt. Mockups are presentation, not proof; the
colour and print proof comes from the printer (`print.md`). The
presentation of design to a client is `playbooks/present-and-defend-
design.md`.

## Kinds

- Flat: the artwork on a plain shape (an outline of the box). Fast,
  honest, good for print review.
- Perspective: the artwork warped onto a plane in a scene. Good for
  signs, posters, screens.
- Photographic with shading: artwork laid onto a photo with the
  photo's light and texture kept. Good for packs, fabric, walls.
- 3D render: the object modelled and lit (Blender, in `media-
  generation` and the Blender pack). Good for packaging forms and
  products that do not exist yet.
- Physical sample: a printed and folded proof. Best for a pack
  that will be handled (`packaging-and-finishing.md`).

## Methods

Rule: keep three layers: the base photo or shape, the artwork, and the
light (shade and highlight). The artwork takes the base's light.

### Multiply with shading
1. Convert the base photo to a greyscale shade map with its own
   lights and darks.
2. Place the artwork above, set to Multiply, so white stays
   transparent and darks darken.
3. Add the highlight map above on Screen or Soft Light.
Start with highlights at 30% opacity. Depart when the artwork is
dark: multiply loses it; use a mask and a lift instead.

### Displacement for fabric, curved and rough surfaces
1. Blur the shade map by 1 to 2 px; use it as a displacement map.
2. Apply it to the artwork with a small scale (5 to 15 px at 2,000
   px wide) [judgment]. Too large tears the art.
3. Cut the artwork to the object with a mask before you apply it.

### Perspective
Match the vanishing lines of the scene: place four corner pins on
the target surface and warp the artwork to them. Check by drawing a
horizontal on the art; it must run parallel to the surface edge.

### Colour and finish
Check the artwork's colour space is the document's (sRGB for screens)
and that spot-colour or foil cannot be shown by a screen: label it.
Do not show gold foil as flat yellow; show it as a note or a render
with a metallic shader and say it is indicative.

## Choosing

- Early concept to a client: flat or perspective in an hour. Not a
  3D render: cost and time before direction is agreed.
- Packaging for retail: photographic or 3D with accurate dimensions;
  then a physical sample before print.
- Signage and vehicle wraps: perspective on a photo of the real
  site or vehicle (ask for a straight-on photo). Not a stock van:
  the clash with the real shape shows up on the day.
- App or site screens: a device frame only if it helps; screens
  alone are cleaner for hand-off.

## Honesty and checks

- Trap: a client approves the mockup's gloss or gold, then sees flat
  ink on the sample. Label what a screen cannot show.
- The mockup must not show a finish, size or colour the job will not
  get. Label foil, emboss and spot colour as indicative.
- Keep the mockup file name with `-mockup` and never send it as
  a print file (`naming.md`).
- Stock mockup templates carry licences; check commercial use
  (`licensing.md`).

## Running it here

ImageMagick 6.9.12 [S5126]: composed a green artwork over a vertical
grey shade ramp with the Multiply operator and wrote a PNG; used
the Mathematics operator for frequency separation (see
`retouching.md`). Perspective and displacement are available as
`-distort Perspective` and `-compose Displace` in the same tool;
only the Multiply case was run. Photoshop and paid mockup packs:
needs the owner.
