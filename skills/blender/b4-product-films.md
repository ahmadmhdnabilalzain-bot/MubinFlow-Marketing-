# Product films: turntables, exploded views, studio light, macro

Verified: 2026-12-14 (read in full; manual pages S809, S810, S811 re-read
and 5.3.1 defaults read headless the same day; S817 to S819 are blogs,
not vendor pages, and carry the lighting habits only). Apply by reading:
`scripts/turntable-loop.mjs` in Blender 5.3.1 headless, Cycles CPU,
24 frames, 360 degrees, seam check passed ("turntable ok"). The other
methods here were not run; their claims rest on the manual.

Read for: a hero product turned, taken apart, lit like a studio set or
shot in macro, built for Blender 5.3 and driven headless. The ready
steps are in `b4-playbook-product.md`; liquid pours in
`b4-liquids-and-sims.md`; the finish in
`../motion-design/tool-ffmpeg-assembly.md`. Cost anchors come from
`render-engines-and-cost.md`.

Each method is: rule, starting point, when to depart, trap.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: Slow turn of a glossy product, Cycles, gradient
  panels. Does not fit: Exploded view and fast cuts: they cheapen it.
- **Playful social post**: fits: Short camera orbit, bright flat light, EEVEE.
  Does not fit: Moody macro: too slow for a feed.
- **Explainer**: fits: Exploded view, layer by layer. Does not fit: Plain
  turntable: hides how it works.
- **Food or drink**: fits: Macro on texture, warm key, pour (liquids file).
  Does not fit: Chrome-style panels: wrong mood.
- **Tech**: fits: Exploded view plus hard rim light. Does not fit: Soft
  catalogue light: loses edge.

## 1. The seamless turntable

- **Rule**: key the turn at frame 1 and frame N+1, linear, and render
  frames 1 to N only. Frame N+1 would repeat frame 1, so the loop
  hitches by one frame [judgment].
- **Starting point**: 360 degrees, 300 frames at 30 fps (10 s), 1080 x 1080
  or 1080 x 1920. One full turn in 10 s reads as "slow and premium";
  under 6 s reads as a toy [judgment].
- **Depart**: a half turn (180 degrees) with an ease at both ends when
  the back of the product is dull; the loop is then a swing, not a
  spin. A swing needs an ease in and out and a reverse (see
  `b4-abstract-loops.md`, ping-pong).
- **Trap**: Bezier interpolation, Blender's default, slows the turn at
  the seam. Set every key to `LINEAR` after inserting. Cyclic
  extrapolation on the curve is the second way and is also valid.
- Rotate a parent empty, not the mesh, so the pivot is the base
  centre and the product can be re-posed without re-keying [judgment].

## 2. Turn the product or orbit the camera

- **Rule**: glossy or metallic product, turn the product under fixed
  lights, so highlights slide across it as on a physical turntable.
  Matte product or a hero "camera move": orbit the camera; shadows
  and highlights stay fixed [judgment].
- **Starting point**: product turns. The lights, backdrop and camera stay.
- **Trap**: a turned product with an HDRI that is also parented to
  nothing is fine; an HDRI rotated with the product freezes the
  reflections and the metal looks painted on.

## 3. Studio light that looks like a photographer's set

The size of the source decides the softness: big and close is soft,
small and far is hard [S817].

- **Key**: a large area light about 45 degrees to the side and a
  little above. Starting size: at least the product's height.
  Hard shadows (tech, sport): make it smaller or move it back
  [S817].
- **Fill**: weaker area light opposite, one stop under the key as a
  starting ratio (1:2). A catalogue look keeps modelling in the shadow side
  [S817]; a dramatic look drops the fill to nothing [judgment].
- **Rim**: a strip from behind to separate from the backdrop; it
  reads stronger on dark [S817].
- **Gradient panels for glass and polished metal**: emissive planes
  with a gradient texture give long, clean reflections with soft
  falloff; point lights give hard blobs [S817]. Rotate the panel to
  slide the reflection to the exact line wanted.
- **Bounce and flag cards**: a white matte plane beside the dark side
  opens it; a black plane removes a reflection you do not want [S817].
- **Hide the light, keep its light**: set the light object's camera
  visibility off (`obj.visible_camera = False`) so a panel does not
  appear in the frame but still lights and reflects. Check by
  rendering a reflection test frame. [judgment]
- **Sweep or shadow catcher**: a curved plane that meets the floor
  with no seam, or a gradient world plus a shadow-catcher floor;
  both work in Cycles and EEVEE [S817]. Starting point: the sweep, when the
  brand colour must match, because the colour is then in the scene.
- **Trap**: a white backdrop lit hard goes grey. Light the backdrop
  separately and expose to the brand white, then check it in the
  grade, not by eye (`colour-ocio-aces.md`).

## 4. Glass, liquid in a bottle, gloss, and the noise they bring

- **Rule**: transmission bounces 12 or more for a bottle with liquid;
  lower for a plain jar. Total bounces at least the transmission
  count [S809]. On 5.3.1 the defaults are total 12 in the panel,
  transmission 12, glossy 4, diffuse 4, volume 0 (read 2026-12-14
  [S40]); a lower minimum than the maximum stops long paths at
  random: same image, faster, noisier [S809].
- **Caustics**: path tracing finds them badly [S811]. Starting point: turn
  reflective and refractive caustics off; the studio panels give the
  highlights instead [S809][S818]. Depart: a hero frame where a
  caustic on the backdrop sells the glass; then render that shot at
  a lower threshold and accept the cost.
- **Fireflies**: clamp indirect light and filter glossy at 1.0 rather
  than raise samples; both trade accuracy for noise [S809]. Defaults
  on 5.3.1: Clamp Indirect 10.0, Clamp Direct 0.0 (off), Filter Glossy
  1.0, reflective and refractive caustics both on [S40]. Clamping
  dims other bright highlights too, so a chrome hero needs the clamp
  raised or the glints checked at 100 per cent [S809].
- **Sharp highlight seen through rough gloss** is the hard case:
  raise the roughness slightly; the highlight gets bigger and easier
  to find [S811].
- **Many lights**: the light tree is on by default on 5.3.1 and cuts
  noise at a somewhat longer time per sample; it does not account
  for custom falloff, ray visibility or complex textured shaders,
  so a studio of emissive gradient panels can be noisier than the
  tree suggests [S810][S40]. Time one frame with it on and off. Blog
  write-ups call it a speed-up for many lights [S818][S819]; the
  manual's own limits above are the better guide.
- **Trap**: real objects have no sharp edges. Add a small bevel
  (modifier width 0.2 to 1 mm at real scale) so edges catch light;
  without it the model reads as CG [judgment].

## 5. Exploded views

- **Rule**: order the parts by what covers what. Outer shells leave
  first and return last; screws come out before anything; parented
  parts travel together; the part that should stay is the anchor
  [S820]. An explode that pushes every part straight out from the
  centre sends inner parts through outer ones [S820].
- **Starting point**: a layer step of 0.15 to 0.25 of the product's longest
  side between layers, ease out on the way apart, hold 1 s, ease back.
  Stagger layers by 4 to 6 frames. [judgment]
- **Use**: `BuruCebe/auto-explode` (MIT) or the script method below;
  `blender-exploded-assembly-studio` (GPL-2.0) as a tool only
  (`repos-b4.md`).
- **Script method**: name parts by layer (`L1_shell`, `L2_board`,
  `S_screw01`); for each part set a keyframe at the assembled offset,
  a second at `layer_index * step` along the explode axis, with the
  stagger; use an ease-out. No code is copied from an add-on.
- **Trap**: scale applied on a parent changes the explode distance.
  Apply scale first; measure steps in metres.
- Cost: a transform animation adds no simulation; cost is the render
  only.

## 6. Macro

- **Rule**: macro needs real scale and a real focus plane. Load the
  supplied or scanned model in metres (a 4 cm capsule is 0.04); turn
  depth of field on with the f-stop at 2.8 to 5.6 for a shallow macro
  [judgment]; set the focus distance by an empty on the focus feature,
  not by number.
- **Starting point**: f/4, a 50 to 100 mm lens, focus on the first sharp
  edge. At a shallow stop only the focus plane is sharp; two or
  three hero macros of 1.5 to 2 s each, as in the product playbook.
- **Depart**: for a long, sharp surface, focus-stack two renders in
  the compositor (a near and a far focus) rather than closing the
  aperture, which loses the macro look.
- **Surface detail** (brushed metal, grain, leather): real height
  from a displacement or bump map from CC0 sets (`repos-b4.md`); the
  texture must be 4K for a close frame; check the memory
  (`render-engines-and-cost.md`, out of memory).
- **Trap**: depth of field from the camera is expensive in noise;
  render a hero with the engine's blur, the rest in the compositor
  (`lens-and-finish-effects.md`).

## 7. Render cost and the FFmpeg finish

- Cycles, 1080 square, denoised, 240 frames: at 12 s a frame on an
  L40S, 0.8 h, USD 0.87, plus 20%: USD 1.05, about AED 4 [S23]
  (`render-engines-and-cost.md`). EEVEE at 2 s a frame is a sixth of
  that. The 12 s is an example; time the hardest frame.
- Render a PNG sequence (lossless), then encode (see
  `tool-ffmpeg-assembly.md`): `ffmpeg -framerate 30 -i f_%04d.png
  -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart out.mp4`
  [judgment]. To repeat a loop for a longer clip, `-stream_loop 2`
  before the input of a short encoded clip; do not re-render.
- Alpha product on a layout: render PNG with alpha (RGBA) and
  composite in FFmpeg or the engine's picture layer
  (`compositor-keying-masks.md`).
- Gate: first frame equals the frame after the last (see script);
  brand colour of the pack checked in the grade; no visible light
  panel in a reflection that should not be there.

## 8. Choosing: what fits, what does not (4gx)

Starting points above are not choices. State why the chosen
one fits this brief and why the near alternatives do not.
- **Turn the product**: fits glossy or metal products and "premium
  and slow". Not for matte products or a brand that wants a camera
  move; use the orbit.
- **Orbit the camera**: fits matte products, packs and reveals. Not for
  chrome or glass, where fixed highlights look painted on.
- **Half-turn swing**: fits a product with a dull back. Not for a loop
  that must read as a continuous spin.
- **Exploded view**: fits products whose inner parts are the benefit.
  Not for solid or sealed items (a bottle, a bar).
- **Macro**: fits a texture or detail that sells (grain, brushed metal).
  Not for a shape-led product at small size on a phone.
- **Cycles with panels**: fits glass, liquid, gloss. Not for flat,
  stylised work, where EEVEE is as good and far cheaper.
