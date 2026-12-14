# Characters: toon, anime and other non-photoreal looks

Read: 2026-12-13 from the Blender 5.3 manual and public toon-shader
breakdowns; read again in full 2026-12-14. Steps marked [S755] were run with
the bpy 5.3.1 module on 2026-12-13; steps marked [unverified] were not run.
FFmpeg lines were run on FFmpeg 6.1.1 and the twos encode (12 in, 24 out) and
the multiply blend (50 frames from 2 s at 25 fps) re-run 2026-12-14. The
Shader to RGB, Toon BSDF, Line Art and Freestyle texts (S722, S724 to S726)
are manual pages, re-read 2026-12-14 and matching (Toon BSDF Cycles only,
size 0 to 1 for 0 to 90 degrees; Line Art needs an active camera; Freestyle
loads all meshes and takes faced meshes only; Shader to RGB EEVEE only and
wrong in render passes); S756 is a studio blog page.

Read for: choosing and building a stylised look (flat toon, anime,
ink-and-paint, painterly) for an invented character, and finishing it
cheaply. Drawn 2D work is in
[character-grease-pencil-2d.md](character-grease-pencil-2d.md); the
older Grease Pencil API in
[three-d-grease-pencil.md](../../three-d-grease-pencil.md).

## Choosing

- An EEVEE explainer: fits Shader to RGB with a ramp; does not fit Toon BSDF,
  because it is Cycles only.
- A Cycles scene with glass or bounce: fits Toon BSDF; does not fit Shader to
  RGB, because it is EEVEE only.
- Ink on rigid props: fits Line Art; does not fit Freestyle, because it is
  memory heavy.
- An outline on a bendy character: fits inverted hull; does not fit Line Art,
  because thin parts flicker.
- Stylised body animation on a budget: fits twos; does not fit ones for
  everything, because it doubles the render.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Shader to RGB toon.** Decision rule: pick it for EEVEE films. Starting
  point: a constant colour ramp [S726]. Depart when: real glass or bounce
  light is needed. Trap: SSS and pass effects fail under it [S726].
- **Toon BSDF.** Decision rule: pick it for Cycles. Starting point: diffuse
  component [S722]. Depart when: the film is EEVEE. Trap: mixing engines in
  one film.
- **Line Art.** Decision rule: pick it for clean ink on rigid parts. Starting
  point: one modifier per group [S724]. Depart when: the character bends a
  lot. Trap: a hairline radius at small sizes [S755].
- **Freestyle.** Decision rule: pick it for a drawn look on light scenes.
  Starting point: a line style you create [S755]. Depart when: a big scene.
  Trap: no line style, no lines [S755].
- **Inverted hull.** Decision rule: pick it for a bendy character. Starting
  point: Solidify with Flip Normals on [S755]. Depart when: thin parts and
  sharp corners. Trap: Flip Normals off puts the shell inside [S755].
- **Twos.** Decision rule: pick them for stylised body animation. Starting
  point: render every second frame. Depart when: camera moves. Trap: rendering
  twos shots at full rate wastes money.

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

Starting point for a mascot film: EEVEE, Shader to RGB with a two-step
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
compositing of these materials. Run on 5.3.1 [S755]: a diffuse BSDF
into a Shader to RGB node (`ShaderNodeShaderToRGB`), a constant Color
Ramp and an Emission node gave two flat bands on a sphere in EEVEE.
On a machine with no graphics card EEVEE needs the EGL and Mesa
libraries installed (`libegl1`, `libgl1-mesa-dri`); without them
the process exited silently. With them a 320 x 180 frame took about
20 seconds on software rendering, mostly shader compile; do not time
EEVEE there.

**Toon BSDF.** Cycles only; diffuse or glossy component; size sets the
angle of reflection from 0 to 90 degrees, smooth blends the edge
[S722]; its components are DIFFUSE and GLOSSY and its inputs Color,
Size, Smooth, Normal and Weight [S755]. Good for hard-shaded
characters in a Cycles scene; normalise its look to the EEVEE ramp if
both engines appear in one film [judgment].

**Line Art.** Needs an active camera and draws only what the camera
sees [S724]. Each Line Art modifier runs its own occlusion, so many
modifiers multiply the time; the cache option reuses the first
modifier's data with some settings unavailable [S724]. Sources are
scene, collection or object [S724]. Starting point: one modifier on the
character collection, one on props. Run on 5.3.1 [S755]:
`bpy.ops.object.grease_pencil_add(type='LINEART_SCENE')` made a
GREASEPENCIL object with a LINEART modifier; a sphere gave 2 strokes.
Its `radius` defaults to 0.0025, which left no visible line at 320 x
180; 0.03 drew a clear black contour (rendered in Cycles). Raise the
radius for small renders and test at the delivery size.

**Freestyle.** An edge-based engine with a view map, line sets and
line styles; it is memory-hungry (all mesh objects load at once) and
supports only faced meshes [S725]. Use only for a hand-drawn
look on light scenes; for a crowd or a city it will run out of
memory. Trap, run on 5.3.1 [S755]: a scene started with
`read_factory_settings(use_empty=True)` has a line set with no line
style, the render logs "strokes set empty" and draws nothing. Assign
`ls.linestyle = bpy.data.linestyles.new('LS')`; a red style of
thickness 4 then drew a clear outline.

**Inverted hull.** A shell larger than the body whose faces point
inward, so the camera sees only the far side of the shell as a rim.
Run on 5.3.1 in Cycles [S755]: Solidify with thickness 0.08, offset
1.0 and **Flip Normals on** put the shell outside with inward normals;
with Flip Normals off the same settings put the shell inside, and no
outline showed. Give the shell its own material slot
(`material_offset = 1`). The shader: Geometry node Backfacing as the
Mix Shader factor, Emission in the first input (shown where
Backfacing is 0, the far side) and Transparent in the second. This
gave a solid blue rim round a white sphere. EEVEE would use the
material's back-face culling instead (the setting is
`use_backface_culling` on bpy 5.3.1 [S19006]; not rendered in EEVEE
here). Thickness by a
vertex group makes lines thin at the nose and thick at the jaw.
Cheap and clean; it fails on very thin parts and sharp corners; add
bevels.

## What the studio does

Sprite Fright keeps one shape language across modelling, shading,
grooming and animation, adds complexity only where it makes the
simple form believable, avoids glossy surfaces and noisy textures, and
gives the eyes one animated highlight [S756]. For any toon film
write the shape language in one line on the style sheet and reject
a shot that breaks it [judgment].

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
  `[0:v][1:v]blend=all_mode=multiply:all_opacity=0.25` (ran on FFmpeg 6.1.1:
  a 1080p, 2 s clip gave 50 frames, no error).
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
