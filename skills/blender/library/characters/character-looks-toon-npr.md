# Characters: toon, anime and other non-photoreal looks

Read: 2026-12-13 from the Blender 5.3 manual and public toon-shader
breakdowns. Not run here (no Blender in this build environment);
FFmpeg lines were run on FFmpeg 6.1.1.

Read for: choosing and building a stylised look (flat toon, anime,
ink-and-paint, painterly) for an invented character, and finishing it
cheaply. Drawn 2D work is in
[character-grease-pencil-2d.md](character-grease-pencil-2d.md); the
older Grease Pencil API in
[three-d-grease-pencil.md](../../three-d-grease-pencil.md).

## Choose the technique

Decision rule: start from the engine, because most toon tricks work
in only one.

- Flat bands of light, soft or hard: Shader to RGB, then a Color Ramp
  [S726]. EEVEE only.
- The same in Cycles: Toon BSDF with size and smooth [S722]. Cycles
  only.
- Ink lines on 3D: Line Art modifier on Grease Pencil [S724]. Both.
- Edge lines by render: Freestyle [S725]. Both.
- Cheap outline: inverted hull, a Solidify shell with flipped normals
  and back-face culling [judgment]. Both.
- Lines from passes: a Sobel filter on normal and depth passes in the
  compositor [judgment]. Both.

Default for a mascot film: EEVEE, Shader to RGB with a two-step
ramp, an inverted-hull outline, a rim light. Depart to Cycles Toon
BSDF when the scene needs real glass, mirrors or bounce light.

## The pieces and their traps

**Shader to RGB.** EEVEE only; a colour ramp on a diffuse BSDF gives
a flexible toon shader [S726]. It breaks the physically based
pipeline: ambient occlusion, contact shadows, soft shadows and
screen-space refraction become unpredictable, upstream BSDFs are
invisible to Screen Space Reflection, Subsurface Scattering and alpha
clip or hashed blending, and it does not behave in render passes
[S726]. Plan the render with that: no SSS skin, no pass-based
compositing of these materials.

**Toon BSDF.** Cycles only; diffuse or glossy component; size sets the
angle of reflection from 0 to 90 degrees, smooth blends the edge
[S722]. Good for hard-shaded characters in a Cycles scene; normalise
its look to the EEVEE ramp if both engines appear in one film
[judgment].

**Line Art.** Needs an active camera and draws only what the camera
sees [S724]. Each Line Art modifier runs its own occlusion, so many
modifiers multiply the time; the cache option reuses the first
modifier's data with some settings unavailable [S724]. Sources are
scene, collection or object [S724]. Default: one modifier on the
character collection, one on props.

**Freestyle.** An edge-based engine with a view map, line sets and
line styles; it is memory-hungry (all mesh objects load at once) and
supports only faced meshes [S725]. Use only for a hand-drawn
look on light scenes; for a crowd or a city it will run out of
memory.

**Inverted hull.** A copy of the mesh, pushed out along normals with
a Solidify modifier, normals flipped, back-face culling on, flat
dark material [unverified]. Thickness by a vertex group makes lines
thin at the nose and thick at the jaw. Cheap and clean; it fails on
very thin parts and sharp corners; add bevels.

## Anime-style recipe

Decision: copy the *conventions*, never a named game or series'
shader or characters [judgment]. Open toon frameworks exist; see
[repos-b3.md](repos-b3.md) for their licences and why some are
study-only.
1. Two or three tone ramp with a hard threshold, the shadow colour a
   hue shift of the base (cooler, more saturated), not black.
2. A rim light from a Fresnel or Layer Weight node, multiplied by the
   side of the key light, so it only shows on the lit edge.
3. Specular as a shape: a ramp with a hard edge, for glossy hair
   and eyes.
4. Outline: variable thickness by vertex group.
5. Eyes: large, with a flat highlight shape that does not move with
   the light; a separate eye object.
6. Hair as thick, stylised clumps with a ramp, not strands.
7. Animate "on twos": hold each pose for two frames [judgment].

## Animate on twos, and render half

For a 24 fps film on twos, render every second frame and let FFmpeg
double it. This halves the render cost with no loss of look:
- In Blender, render frames 1, 3, 5 ... (frame step 2, a render
  setting in Output properties).
- `ffmpeg -framerate 12 -i %05d.png -r 24 -c:v libx264
  -pix_fmt yuv420p out.mp4` (run here: 12 frames in, 24 out, each
  repeated once). Name the output frames in sequence for FFmpeg
  (renumber first) [judgment].
- Do it for shots of fully on-twos animation only; camera moves
  look better on ones, so render the camera shots at full rate.

## Cost on the rented GPU

EEVEE with Shader to RGB is the cheapest route here: an example of 3
seconds a frame, as in
[render-engines-and-cost.md](../../render-engines-and-cost.md), gives a
30-second 24 fps film (720 frames) of 2,160 seconds, 0.6 hours, about
USD 0.65 on an L40S at USD 1.09 an hour, about AED 2.4. On twos it is
half. Line Art with many modifiers and Freestyle at 4K can add
minutes a frame [judgment]. Time three frames; the numbers are
examples.

## FFmpeg finish

- Keep the palette: encode toon work with a higher bitrate for flat
  areas, `-crf 14`, or banding shows in gradients [judgment].
- Add a paper or halftone texture with a blend:
  `[0:v][1:v]blend=all_mode=multiply:all_opacity=0.25` [unverified].
- Join and caption: see
  [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Failure modes

- Outlines flicker: Line Art on thin parts; raise crease angle,
  or use inverted hull for the character [S724].
- Out of memory: Freestyle on a big scene [S725].
- SSS skin goes dark under Shader to RGB [S726].
- Look differs between shots: one shot in Cycles Toon BSDF, others
  in EEVEE ramp [S722][S726].

## Quality gate

Hero frame in the final engine; ramp steps counted; outline on a
dark and a light background; twos shots separated from ones shots;
three timed frames; any open toon add-on listed with its licence.
