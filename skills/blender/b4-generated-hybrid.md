# Combining Blender with generated footage, textures and depth

Verified: 2026-12-14 (read in full; bpy 5.3.1 identifiers and FFmpeg
6.1.1 commands run the same day; no generation model was run here;
S813 mist page and the Poly Haven licence pages S814, S815 re-read: CC0,
any use, commercial included).

Read for: using generated images or clips as inputs to a Blender
film, and using Blender renders as structure for generation. The
models, prompts and routing are in `../generation-specialist/SKILL.md`
and its `playbooks/composite-or-generate.md`; generated pictures as
the product are in `playbook-generated.md`.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: Client's product model over a generated mood
  plate. Does not
  fit: Generated product: fidelity risk.
- **Playful social post**: fits: Generated plate or 2.5D parallax of a still.
  Does not fit: Long CG sim: slow for the gain.
- **Explainer**: fits: Structure passes from Blender to keep geometry exact.
  Does not fit: Free-form generation: wrong details.
- **Food or drink**: fits: Real photo composited into a generated scene. Does
  not fit: Generated food as the product: fidelity.
- **Tech**: fits: Footage on a screen plane inside the 3D set. Does not fit:
  Generated screen text: wrong letters.

## 1. Rule of the ladder: real first

- **Rule**: the product, its label, its colour and its logo are never
  generated; they come from
  the client's own picture or a supplied or scanned model, or are
  composited. A changed shape, label or colour fails the
  attempt (`../generation-specialist/playbooks/composite-or-generate.md`).
- Generated material is for what has no fidelity duty: skies, rooms,
  backgrounds, mood plates, custom patterns, secondary props.

## 2. Generated texture to material

- **Rule**: build procedural materials first; generate a texture only for a
  pattern that shaders cannot make, never from a free library (an invented
  geometric
  pattern in a mashrabiya style, for example) [judgment].
- Steps: generate square, at least 2048; make it tile (offset by half,
  blend the seam) or use it unrepeated on one object; derive roughness
  by a compositor or a separate pass, not by hoping the model baked
  it; connect colour through Image Texture to Principled Base Colour,
  set the colour space Non-Color for roughness, normal and height
  (`three-d-materials.md`, `colour-ocio-aces.md`).
- **Starting point**: generated image as Base Colour only, hand-set roughness
  and a bump from luminance; judge at the render size.
- **Trap**: baked-in light and shadow in a generated "albedo": the
  shadow will not move with your lights. Reject textures with a visible
  light direction.
- Arabic or any lettering in a generated texture is wrong until the
  Arabic editor reads it; use real text from the shaping route instead
  (`three-d-arabic-text.md`).

## 3. Generated footage inside the scene

- **A screen or window in a 3D set**: put the clip on a plane as an
  Image Texture with source `MOVIE`; set frame start, duration and
  auto-refresh; emissive strength so it reads as a lit screen
  [judgment]. Headless jobs read the file from disk, so use the
  proxy file, not a URL. Checked on 5.3.1: the Image Texture's
  `source` takes `MOVIE`, and its image user has `frame_start`,
  `frame_duration`, `frame_offset`, `use_cyclic` and
  `use_auto_refresh` [S40].
- **Footage as the background plate**: render the CG element with a
  transparent film and a shadow-catcher floor, then composite over
  the plate in the compositor or FFmpeg (`compositor-keying-masks.md`,
  `tracking-and-stabilisation.md` for matching the camera move).
- **Match**: grain, grade, motion blur and lens (`lens-and-finish-
  effects.md`) so the CG does not float; a 24 fps plate gets 24 fps
  render.
- **Trap**: a generated clip drifts in length and speed; conform it
  with FFmpeg first (`-r`, `setpts`) and fix its duration in the job
  note, or the composite slides. Run on FFmpeg 6.1.1 with a 5 s,
  30 fps clip (150 frames): `-r 24` alone resamples and drops frames
  (122 frames, 5.08 s: same speed, fewer frames); `-vf
  setpts=PTS*1.25 -r 24` keeps all 150 frames and stretches the clip
  to 6.25 s (slower motion). Choose by whether the action may change
  speed [S19011]. Shadow catcher: the object flag is
  `is_shadow_catcher` on 5.3.1 [S40].

## 4. Depth from generated stills: 2.5D parallax

- **Method**: a depth map gives a displaced plane or layers (no depth
  model is set up here, so split the layers by hand); the camera moves a
  small distance and the still seems to move in 3D. Blender does the
  camera move, light and depth of field.
- **Build**: a plane subdivided finely with a Displace modifier from
  the depth image (or per-layer planes), UV-projected from the camera
  so the picture sits on the shape (the Displace modifier's
  `texture_coords` offers LOCAL, GLOBAL, OBJECT and UV on 5.3.1
  [S40]); camera moves about 3 to 5% of the
  image width [judgment].
- **Better**: split foreground, middle and background into separate
  layers with alpha, and generate or paint the hidden background
  behind each; then parallax shows no holes.
- **Trap**: stretched textures on steep depth edges and holes behind
  moved objects. Limit the move; add depth blur; never push the
  camera past the layers.
- **Licence**: depth and generation models carry their own licences;
  record the model, version and licence in the job note, as the
  generation pack requires (`../generation-specialist/tools.md`).
- Repositories: no depth add-on is rated for use (`repos-b4.md`); the
  method needs only Blender's own modifiers.

## 5. Blender as the director for generation

- Render a structure pass from Blender and give it to the generation
  step: a clean beauty frame, a depth or mist pass [S813] (the mist pass must be
  on in the View
  Layer before World ‣ Mist Pass shows Start, Depth and Falloff; the
  haze is complete beyond Start plus Depth [S813]), a normal
  pass, a line render. The generator restyles within that structure
  [judgment].
- Enable passes in the view layer and write a multilayer EXR
  (`compositor-nodes-io.md`); convert to 8-bit PNG for tools that
  take pictures only.
- **Camera path**: because Blender holds an exact camera move, a
  generated shot can follow it frame by frame (`tracking-and-
  stabilisation.md` for the reverse direction).
- **Trap**: structure guidance keeps shapes but not the label; any
  text or logo returns wrong. Composite the real product back over the
  generated frame.

## 6. Temporal stability

- Generate clips with a video model, not frame by frame, or flicker
  appears. Short shots (2 to 4 s) cut together beat one long take.
- Keep generated shots out of the loop seam; a seam needs exactness
  (`b4-abstract-loops.md`).

## 7. Cost and record

- Generation costs are priced by the generation pack's tools; Blender's
  share is the same as any render (`render-engines-and-cost.md`).
- The job note holds: which inputs are generated, model and version,
  prompts, licence, the agent check of fidelity, and the
  disclosure line the compliance pack requires.

## 8. Gate

Fidelity of the product checked against the client's picture; generated
parts marked; seams, grain and grade matched; no generated text kept;
no real person or real brand look-alike; the render and the plate in
the same frame rate.

## 9. Choosing: what fits, what does not (4gx)

Say why the choice fits this brief and why the near alternatives do not.
- **Own procedural texture**: fits any ordinary surface. Generated texture fits
  only a pattern that does not exist; not for lettering.
- **Footage as plate**: fits a real or generated setting behind a CG
  product. Not when the camera moves unmatched.
- **Footage on a screen plane**: fits screens inside a set. Not as a
  full-frame background.
- **2.5D parallax**: fits a still with depth and a small move. Not for
  large moves or objects needing true sides; build them in 3D.
- **Blender structure for generation**: fits shots needing an exact
  camera path. Not for anything whose label or logo must be exact.
