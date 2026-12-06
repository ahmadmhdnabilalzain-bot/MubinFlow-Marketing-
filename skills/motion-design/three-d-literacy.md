# Three-dimensional literacy: camera, light, materials, a product turn

Read when a shot has a virtual camera, light or an object in depth:
a product turn, a floating device, a 2.5D parallax of a still. It is
the minimum a motion designer needs to specify a 3D shot and check
it; building a full 3D scene is a specialist's, and an artist's tool
project is handed over for that. The product's truth is the first
rule: the 3D object matches the real product.

## The product comes first

A 3D product render is not the default way to show a product: a finished
product film uses the client's photographs or footage, or generated shots
built on them. A render from the client's own CAD with real materials and
photographic light is allowed only where the client supplies the CAD and
a person has compared it with reference pieces.

A 3D product must be built from the client's own data: CAD, technical
drawings, measured dimensions and the supplied artwork for labels.
Without them, a 3D model is a guess, and a product shown wrongly is a
critical failure. Alternatives: a photo turntable from the client's
photographs, a flat-card parallax, or a clean mockup marked
"illustrative". Generated product video is the business of
[media-generation](../media-generation/SKILL.md), and its product-truth
rules apply.

## Camera

- Field of view: `fov = 2 x atan(sensor width / (2 x focal length))`.
  For a 36 mm sensor width: 24 mm gives 73.7 degrees, 35 mm gives
  54.4, 50 mm gives 39.6, 85 mm gives 23.9.
- Product shots: 50 to 85 mm equivalent; under 35 mm the product's
  near edges stretch. [judgment]
- Moves: orbit, dolly in, push to a detail, crane up. One move per
  shot. A full turntable of 360 degrees in 120 to 180 frames at 30 fps
  (2 to 3 degrees a frame), constant speed for an even inspection or
  eased at both ends for a hero. [judgment]
- Speed limit: displacement per frame on the product's edge follows
  the same limits as in [principles-as-numbers.md](principles-as-numbers.md).
- Depth of field: focus pulls take 12 to 24 frames; blur radius at most 3
  per cent of frame width on the product's plane or the product reads as
  soft.
- 2.5D: layers of a still, separated and moved in depth; limit the
  camera move to 5 per cent scale and 3 degrees of parallax or the
  edges of cut layers show.

## Light

- Three points: key, fill, rim. Key to fill ratio 2 to 1 (one stop)
  to 4 to 1 (two stops); rim about equal to the key. [judgment]
- A large soft source for glossy products to give long clean
  highlights; a small hard source for texture.
- An environment map (HDRI) gives believable reflections on metal and
  glass; choose one that matches the brand setting (a studio, a warm
  interior).
- Colour temperature of the key: 3200 to 4500 K for warm coffee and food
  looks, 5600 K neutral. [judgment]
- Shadows: a soft contact shadow (blur 6 to 12 px, 40 to 60 per cent
  opacity); a missing contact shadow makes a product float.
- Light direction stays constant through a turn, and in a composite
  matches the plate ([compositing-basics.md](compositing-basics.md)).

## Materials (physically based)

Parameters: base colour, roughness, metalness (almost always 0 or 1),
and for glass an index of refraction near 1.45 to 1.52. [judgment]

- Matt plastic: roughness 0.5 to 0.8. Satin: 0.3 to 0.5.
- Polished metal: roughness 0.05 to 0.2, metalness 1.
- Brushed metal: roughness 0.3 to 0.5 with anisotropic stretch.
- Glass: transmission 1, roughness 0 to 0.1, IOR as above.
- Print and labels: from the supplied artwork at twice the size they
  will show; Arabic and English labels keep their reading direction
  and are never mirrored by the mapping.
- Base colour is the brand's own value; check the final render sample
  against the sheet within the tolerance a grade allows (colour
  accuracy is a measured delta, never a guess).

## In a code renderer

A Three-based canvas can take the same timing props as other
elements in a renderer, so a 3D scene is driven by the frame number
like any other [S3]. Physics and particles take a seed. A scene is
written so that frame `n` renders the same image every time
([in-code.md](in-code.md)).

## Checks

From sampled frames:

1. The product's silhouette bounding box height is constant within 3
   per cent across the turn (no pumping).
2. The label faces the camera at frame 0 and is readable; text on it
   is not mirrored.
3. Clipped highlights: pixels at full white are under 0.5 per cent of the
   product's area. [judgment]
4. Contact shadow present in every sampled frame.
5. Brand colour sampled from a flat area equals the sheet's value
   within a small tolerance.
6. A turn that looks smooth: `viewer-or-person`.

## Failure modes

- A 18 mm lens on a bottle: a bulbous, stretched shape.
- A product that spins faster than its label can be seen (over 6
  degrees a frame blurs the print).
- Plastic look on a matte ceramic mug.
- A model that is not the real product: wrong cap, wrong proportion.
- Lighting that changes direction mid-turn because the light was
  parented to the camera by mistake.
