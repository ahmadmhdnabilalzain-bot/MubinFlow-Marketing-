# Characters: photoreal skin, eyes and light

Read: 2026-12-13 from the Blender 5.3 manual; read again in full 2026-12-14
(the Principled BSDF subsurface text, S723, and the denoise page, S32
(the Albedo pass needs Denoising Data in Cycles), re-read and matching; the
defaults and the grain filter below re-run on bpy 5.3.1 and FFmpeg 6.1.1).
Steps marked [S755] were run with the bpy 5.3.1 module on 2026-12-13; steps
marked [unverified] were not run. Numbers marked [judgment] are examples to
measure on the render
machine.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: rendering an invented human or creature so it holds up at
a closeup, and deciding when not to try. Hair is in
[character-hair-cloth-crowds.md](character-hair-cloth-crowds.md);
generic materials in [three-d-materials.md](../../three-d-materials.md);
light in [three-d-lighting-camera.md](../../three-d-lighting-camera.md).

## Choosing

- A calm closeup where skin sells the brand: fits photoreal skin; does not fit
  toon, because the promise is realism.
- A speaking character: fits a stylised look; does not fit photoreal, because
  lip sync errors show on a real face.
- A far shot or an EEVEE film: fits Burley or a plain shader; does not fit
  Random Walk Skin, because the cost shows nowhere.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Photoreal skin.** Decision rule: pick it only when the film needs it.
  Starting point: Random Walk (Skin) at weight 1 [S723]. Depart when: a far
  shot or EEVEE. Trap: open meshes break Random Walk [S723].
- **Eyes.** Decision rule: pick separate cornea, iris and sclera. Starting
  point: a catchlight from the key light. Depart when: a stylised character.
  Trap: no catchlight, so dead eyes.
- **Face light.** Decision rule: pick a large soft key. Starting point: key,
  one quarter fill, rim. Depart when: a graphic, flat look. Trap: judging on
  one skin tone.
- **Denoise.** Decision rule: pick it for every final. Starting point: Open
  Image Denoise with albedo and normal [S32]. Depart when: a still where grain
  is wanted. Trap: smeared pores.

## First decide whether to go photoreal

Decision rule: go photoreal only if the film's promise needs it (a
clinic's calm, a luxury brand's skin). Otherwise stylise: a
stylised character survives a mid-budget render, a photoreal one
that is nearly right looks wrong [judgment].

- No "digital double": a real or named person is shown by their own
  photograph or footage, never a modelled or generated face.
- An invented person is never presented as Emirati, nor dressed in
  Emirati national dress, and is never shown as real staff.
- Depart to stylised when the character speaks in the film: lip
  sync errors are far more visible on a real face.

## Skin

- Use Principled BSDF with Subsurface. Methods: Christensen-Burley
  (faster to converge in some scenes, less accurate), Random Walk
  (volumetric, closed meshes), Random Walk (Skin), and a Legacy one
  that will be deleted [S723]. Random Walk and Skin are Cycles only
  [S723].
- Starting point for a human: **Random Walk (Skin)**, weight 1.0. It adjusts
  the radius from the colour texture, mixes diffuse and specular
  transmission, keeps more surface detail and matches measured skin
  more closely [S723]. Depart to Burley for EEVEE or a far shot
  [S723][judgment].
- On 5.3.1 the `subsurface_method` values are BURLEY, RANDOM_WALK,
  RANDOM_WALK_SKIN and RANDOM_WALK_LEGACY; a smooth sphere with
  RANDOM_WALK_SKIN, weight 1 and a radius of (1, 0.2, 0.1) rendered in
  Cycles on the CPU at 320 x 180 and 16 samples in about 1 second
  [S755].
- Defaults read 2026-12-13 on 5.3.1: a new Principled BSDF has the method
  RANDOM_WALK (not the Skin variant), Subsurface Weight 0, radius (1.0, 0.2,
  0.1) and scale 0.005, so skin needs the method and the weight set; nothing
  here is on by default [S40].
- Random Walk needs closed meshes without overlapping faces or
  holes [S723]; ears, nostrils and mouth interiors need thickness.
- Weight should be 0 or 1, not in between [S723].
- Maps: a colour map from a painted or scanned skin tile
  (our own, never from a free library), a roughness
  map around 0.35 to 0.5 with oilier T-zone, a normal or
  displacement map for pores. Never one tiled texture over the whole
  face; break repetition with a mask [judgment].
- Skin colour range: build the shader with a tone slider and review
  three tones side by side so the lighting suits all of them
  [judgment].

## Eyes

- Separate objects: sclera, iris, cornea (a transparent dome with
  IOR about 1.34 to 1.38 [judgment]), tear line and lashes.
- Keep the iris slightly recessed behind the cornea; a light in the
  catchlight position is what makes the face alive.
- Use a small light or an area light for the catchlight at the
  position of the key light; 3 per cent of frame width in size
  [judgment].
- Eyes follow with a Track To or Damped Track constraint on a
  target (`DAMPED_TRACK` with `track_axis = 'TRACK_Y'` was accepted on
  5.3.1 [S755]); add a little saccade noise [judgment].

## Light for faces

- Large soft key about 45 degrees to the side and above, a fill at
  one quarter of the key, a rim from behind; a built sky
  for the surround [S737].
- Check the light on three skin tones, and on the darkest at the
  exposure that keeps the brightest unclipped.
- Avoid a flat frontal key; it kills the shape.

## Render settings that keep skin

- Cycles, adaptive sampling with noise threshold 0.01, denoise with
  Open Image Denoise and albedo and normal passes so pores survive
  [S32]. Those are the 5.3.1 defaults: denoising on, OpenImageDenoise,
  input passes RGB_ALBEDO_NORMAL (the others are RGB and RGB_ALBEDO),
  prefilter ACCURATE, noise threshold 0.01 [S40]. Over-denoising smears pores.
- Clamp indirect light to remove fireflies in skin and hair rather
  than raise samples (see
  [render-engines-and-cost.md](../../render-engines-and-cost.md)).
- Light paths: keep Diffuse bounces at 3 to 4 for faces near walls
  [judgment].

## Cost on the rented GPU

The formula and prices are in
[render-engines-and-cost.md](../../render-engines-and-cost.md). Example, not
a measurement: a 1080p closeup with Random Walk (Skin) and 150,000
hair strands at 60 seconds a frame, 10 seconds at 30 fps (300
frames): 18,000 seconds, 5 hours, USD 5.45 on an L40S at USD 1.09 an
hour, about AED 20; with the 20 per cent allowance USD 6.54, about AED 24
[judgment]. A mid shot at 25
seconds a frame costs under half. Time three frames; do not trust
this example.

## FFmpeg finish

- Render a PNG or EXR sequence; grade skin tones in the Blender
  view transform (see
  [colour-ocio-aces.md](../../colour-ocio-aces.md)), then encode:
  `ffmpeg -framerate 30 -i %05d.png -c:v libx264 -crf 16
  -pix_fmt yuv420p out.mp4`.
- Add film grain at the end with FFmpeg `noise=alls=6:allf=t`
  (strength 0 to 100, flag `t` makes the pattern change each frame
  [S19005]; run on FFmpeg 6.1.1, 2026-12-14), which also hides banding in skin
  gradients.
- Join and caption as in
  [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).
- Delivery sizes and checks:
  [delivery-and-export.md](../../delivery-and-export.md).

Trap: judging skin on a bright monitor with the denoiser off; the
final, denoised, graded frame at 100 per cent is the only valid test.

## Failure modes

- Waxy skin: weight under 1 or wrong method for the closeup [S723].
- Black patches in ears: open mesh with Random Walk [S723].
- Dead eyes: no catchlight or flat cornea.
- Plastic hair: no per-strand variation [S721].
- Uncanny talking head: go stylised.

## Quality gate

Three-tone test frame reviewed; closeup viewed at 100 per cent with
pores kept; catchlights present; no fireflies; cost estimate from three
timed frames; no likeness of a real person.
