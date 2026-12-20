# CG render critique: judging a Blender render before the picture model

Verified: 2026-12-16

Load when a Blender or other CG render comes up for review, especially
when it will feed a picture model (the model restyles or finishes it)
and the scene itself can still be changed. The render is a plate, not
the final: your job is to find what to fix in the scene, because
anything wrong in the plate is copied or amplified downstream.
Maker-side craft is in the [blender pack](../../blender/SKILL.md) and
[judging a finish](../../blender/judging-a-finish.md); this file is the
director's eye. For a still that is already a picture, use
[honest picture](honest-picture.md) and
[picture slop](../../taste/slop-picture-film.md).

## Order of looking

1. **Brief fit and layout.** Does the frame say what the brief says,
   and is there room for the words ([web hero](web-hero-direction.md))?
2. **Counts and layout from the scene.** Ask for the scene's facts, do
   not count pixels: how many objects of each kind, their sizes in scene
   units, their positions, the camera's lens and height, and every text
   string with its font. A count in the brief (three screens, five
   cards) is checked against the scene, then against the render
   [judgment].
3. **Light.** Where is each light, how big, what colour? Name the key,
   the fill and the edge. One key with a reason reads as real [judgment].
4. **Materials.** Does each surface respond as its material would:
   metal reflects its surroundings, glass shows edges and tint, matte
   plastic has soft highlights, paper and fabric have grain?
5. **Scale cues.** Do small things carry proof of size: edge radii,
   screws, seams, text height, a hand or a known object?
6. **Edges.** Look at 100 per cent on the silhouette and the corners.
7. **CG tells.** Run the list below.
8. **Finish.** Noise, banding, colour, tone.

Stop at the first failure that changes the decision, as in the
[critique method](critique-method.md).

## Light

- Light has a source you can point to; shadows agree in direction and
  softness ([great visual](../../taste/great-visual.md)).
- Bounce light matters: with zero bounces a render has direct lighting
  only [S41012]. A flat, hard, bounce-less look means the scene was
  rendered with few or no bounces, or has no fill; the fix is in the
  light settings and the room, not in the picture model.
- Glossy and transmission surfaces need something to reflect or refract:
  a glass panel in an empty void looks fake. Give it a believable
  surround or a soft box [judgment].
- Large soft sources flatter a product; small hard ones model form. Say
  which the idea needs.

## Materials

- No perfect surfaces: add a faint roughness map, fine scratches, dust
  or a gentle edge wear where a hand would touch.
- Colour comes from the brand guide, checked on the render's own pixels,
  not on the swatch.
- Screens and panels in the scene: the glow has a source, the surface
  has a reflection, the pixels inside are sharp and legible.

## Edges and scale

- Real objects have a small radius on every edge that light can catch;
  a razor corner with no highlight is the commonest CG tell. A bevel on
  the edges, with a few segments and limited by angle so flat faces stay
  clean, fixes it in the scene [S41014].
- Radii agree across the set: all cards, all panels share one scale of
  rounding unless the idea says otherwise.
- Contact: things that sit on something touch it, with a soft contact
  shadow; nothing floats unless floating is the idea.
- Depth of field is a cue to size: a shallow field makes things look
  small. Match it to the scale the brief wants.

## CG tells to name

- Tell: razor-sharp, highlight-free edges. Fix: bevel the edges [S41014].
- Tell: everything the same sheen. Fix: vary roughness by material.
- Tell: empty, even environment. Fix: a considered backdrop or light
  source with shape.
- Tell: perfectly repeated objects, evenly spaced. Fix: break the
  pattern with small offsets and a reason.
- Tell: speckled noise or smeared detail. Fix: more samples or a lower
  noise threshold; denoising removes noise without more samples but can
  smear fine text, so check the text after it [S41013].
- Tell: text that is soft, wrong or mirrored. Fix: set the text as real
  geometry or in post at the right size and check Arabic direction and
  joins ([typography](typography-arabic-latin.md)).
- Tell: scale that cannot be read. Fix: add a known object or detail.
- Tell: banding in gradients, clipped highlights. Fix: render at higher
  bit depth and check the view transform before the picture model.

## What to fix in the scene, not in the picture model

A picture model repaints what it is given and invents the rest. So fix
these in the scene:

- Layout, counts, sizes, positions and camera: the model will not count
  or align for you.
- Every readable word and number: lock it in the scene; do not rely on
  the model to keep it ([smart assets](ai-asset-direction.md)).
- The product or interface itself: if it must be exact, it comes from
  the scene or a real capture, never from a prompt.
- Light direction and the shape of shadows.
- Brand colours on the surfaces.

Leave to the picture model only what the scene cannot carry: fine
texture, atmosphere, the look of real photography, and small variation.
Name which of the two each note belongs to, so the maker changes the
right thing.

## How to write the note

Criterion, evidence, change in the scene, check: "Edges fail: the card
corners are razor sharp with no highlight at 100 per cent. Bevel the
card meshes (radius 0.8 mm in scene units, three segments, limited by
angle) and re-render; I will check the corner highlight" ([critique
method](critique-method.md)). At most five changes per round.

## Failure modes

- Fixing the render with the picture model and shipping the scene's
  faults twice.
- Judging polish, not the brief: a gorgeous plate with the wrong count.
- Trusting the render's text; read each string against the scene data.
- Pushing samples up to hide a lighting fault.

## Choosing

- A first plate: layout, counts, light, scale. Not fine materials yet.
- A second plate: materials, edges, tells.
- A final plate before the picture model: text, colour, noise, edges.
- A render that is itself the deliverable: add the
  [finish checks](../../blender/judging-a-finish.md).

Traps: confusing "more realistic" with "more detailed"; treating noise
settings as a creative choice [S41013]; copying a bounce count from
another scene [S41012].
