# Playbook: turntable and 3D jobs

Verified: 2026-12-11

## Trigger

A product must turn, orbit or rise in a scene built in 3D: a
turntable, a tower reveal with an Arabic title, a packshot orbit.

## Studied

- The Blender manual's Cycles pages [S42] [S43]: samples trade noise
  for time, and a glossy or glass product needs more light bounces.
  Why it matters: a chrome kettle at 48 samples shows grain on its
  highlights; the job states samples so the cost is known.
- The repository's three job templates (`packages/edit/src/
  blender-tpl-turntable.ts`, `blender-tpl-tower.ts` and their shared
  checks). They turn a brief into plain job data and refuse before
  Blender starts. Why it works: a wrong brief costs nothing.

## Steps

1. Pick the job. Turntable: one product, one whole turn, a loop.
   Tower reveal: a building rising, a climbing camera, an Arabic
   title. Packshot orbit: a camera on a circle round a still product.
   Done when the job and the reason are written.
2. Choose the source. A client model (GLB, OBJ, FBX) is the product's
   shape. A model lathed from a side picture is a stand-in only: say
   so in the pass, give the real height in metres, and never present
   it as the exact product ([product truth](
   ../frameworks/product-truth-and-honest-edits.md)).
3. Set the length. Turntable 6 to 14 seconds; tower 5 to 30; the job
   refuses outside them. Frames are seconds times fps, and a turntable
   turns 360 degrees over exactly that many frames, so the last frame
   leads into the first.
4. Set the size. Delivery is 1920 on the long edge; even sides; whole
   fps from 12 to 60. 4K only when the client asks, and it is written
   in the pass as asked.
5. Title. An Arabic title is shaped outside Blender as a transparent
   picture, because Blender's own text draws Arabic back to front. A
   title with no Arabic letter is refused. The title picture is then
   read back by OCR and passed to the reader panel
   (the Arabic editor's panel).
6. Samples. Start at the template's default (48 turntable, 64 tower);
   raise only where the still check shows grain on a glossy part.
7. Render stills first (frame numbers in the job), read the report,
   then the film. Done when the report states frames, size and engine.
8. Measure: the loop seam (frame 1 against the last frame plus one
   step), the product's colour against its photograph (delta E, see
   [product truth](../frameworks/product-truth-and-honest-edits.md)),
   label legibility on the frames where it faces the camera, and
   the blind viewer question "does the product look the same all the
   way round". Record each in the `composite-pass`.

## Choosing

- Turntable: one product, one whole turn, a loop of 6 to 14 seconds.
- Tower or other template: a taller product or a different move; 5 to
  30 seconds.
- Client model in GLB, OBJ or FBX: the true product; a stand-in is not
  shown as the real thing.
- Near alternative: a still pack shot; right when the route costs more
  than the shot is worth.

## Decision points

- Client sends no model and no side picture: refuse the 3D job;
  offer a photographed turn or a still. Do not invent the shape.
- The job needs a face, a hand or a real person: not a 3D job.
- Glass or chrome with visible grain at the default samples: raise
  samples one step and render the worst still again before the film.
- The route would cost more than the shot is worth: take the still.

## Quality gate

Whole-turn frame count; seam match; colour within the limit; title
read back correctly; size and fps as delivered; report saved.

## Output

The job data, the report, the stills, the film, and the rows in the
`composite-pass` with the measures.

## Failure modes

- A stand-in model shown as the real product.
- A turn of 359 or 361 degrees: a visible jump on the loop.
- Arabic typed into 3D text: letters reversed and unjoined.
- 4K rendered "to be safe": cost and time with no one asking.

## Effort

Turntable from a client model: 1 to 2 hours of bench time. Tower
reveal with title: 2 to 4 hours. [judgment]

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Blender 5.3 (released 10 November 2026): compositor effects stack, playback
  caching up to 2x faster on GPU, Kuwahara up to 10x faster; Cycles Principled
  BSDF gains Dispersion, anisotropic glass roughness and an NVIDIA DLSS
  viewport denoiser [S16452].
