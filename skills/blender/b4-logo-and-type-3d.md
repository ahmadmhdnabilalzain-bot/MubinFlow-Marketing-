# Logo and typography animation in 3D

Verified: 2026-12-13 (Blender 5.3 manual and repositories read the
same day; nothing rendered here, no Blender installed).

Read for: a logo sting, a 3D wordmark, per-letter type, from a vector
file to an alpha clip. Arabic letters: `three-d-arabic-text.md` first
(shaping rules); flat kinetic type outside Blender:
`../motion-design/kinetic-type.md` and `logo-reveals.md`.

Each method: rule, starting point, depart, trap.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: Restrained 3D sting, matte or metal, hold on
  master. Does not fit: Glitch or pop: cheapens it.
- **Playful social post**: fits: Pop or bounce with bright colour. Does not
  fit: Chrome sting: too heavy.
- **Explainer**: fits: Flat type and logo (motion-design pack). Does not fit:
  3D sting: slows the message.
- **Food or drink**: fits: Warm matte logo, soft wipe. Does not fit: Cold
  chrome: wrong mood.
- **Tech**: fits: Assembly or glitch, glow edge. Does not fit: Soft wipe
  alone: bland.

## 1. Choose 3D or flat

- **Rule**: use 3D only when depth, light, reflection or a camera
  move is the point. A flat reveal is faster, sharper and cheaper in
  the motion-design pack [judgment].
- **Starting point**: 3D for a hero sting of 3 to 5 s on a product or event
  film; flat for captions, lower thirds and any Arabic line the
  Arabic editor must check letter by letter.

## 2. Logo from vector to mesh

- **Rule**: the mesh must be the logo, not a trace of it. Take the
  client's vector file, convert strokes to filled outlines in a vector
  tool, and import filled paths. `linework-3d` takes one stroke-outline
  SVG and extrudes it; its check is shape fidelity against the vector
  raster, with intersection over union at or above 99% on an
  orthographic render [S823].
- **Starting point**: extrude depth 1.2 times the stroke width (the repository
  default [S823]); for solid shapes, 8 to 12% of the logo's height
  [judgment]; a bevel under 5% of the depth.
- **Trap**: the SVG importer reads curves; gradients, strokes and
  effects are lost and must be rebuilt as materials; a logo that
  imports "close enough" fails brand fidelity (`../compliance/SKILL.md`).
- **Gate**: render an orthographic front view, matte it, compare with
  the vector's raster: the overlap score, and a palette check that
  every pixel is on the brand colours [S823]. No score, no sign-off.
- Licence: `linework-3d` has no licence file, so only the method is
  taken; no code is copied (`repos-b4.md`).

## 3. Motion devices that work for a logo

From `animated-logos-skill` (MIT): assembly, orbit, pop, fold, glitch
and wipe for the symbol, with matching wordmark treatments; three
parameter profiles (clean, restrained, elastic) [S824].
- **Rule**: one device for the symbol, one for the wordmark, never
  more; the identity must read in the last second [judgment].
- **Starting point**: assemble the symbol (3 to 5 pieces) in 1.2 s, move it
  to its lock-up position, wipe the wordmark in over 0.6 s, hold
  1.5 s. Ease out on arrivals, with at most one small overshoot.
- **Hold on the master**: the final hold uses the unsplit master
  artwork, not the 3D pieces [S824]. This makes the brand mark exact
  at the hold, wherever the 3D build drifted.
- **Swing or spin**: a flat mark vanishes edge-on, so it swings; a
  gem or coin spins [S823].
- Deterministic motion: compute the easing samples once and share
  them between the Blender builder and any other renderer, so the same
  move is reproducible [S824].
- **Trap**: a logo that has been "improved" by the animation is a
  changed logo. Keep proportions, spacing and colours.

## 4. Light and material for a logo

- **Starting look**: matte or satin colour, a soft key from the upper
  left, a faint reflection on a glossy floor, a contact shadow; the
  repository's v2 stack adds shade 0.5, depth of field f/5.6 and a
  contact shadow of 0.3 [S823].
- **Chrome or glass** only when the brand is a metal or glass
  identity; they need an HDRI and Cycles (`b4-product-films.md`).
- **Brand colour**: AgX and other view transforms change a flat
  colour. Check the result in the grade, with the Standard view where
  a colour must be exact (`colour-ocio-aces.md`).
- Backdrop: a dark gradient or the brand colour; never the default
  grey.

## 5. Type in 3D

- **Latin text**: a text object with extrude and bevel is enough;
  fonts must be licensed for embedding (`../compliance/SKILL.md`).
- **Per-letter motion**: in geometry nodes, String to Curves
  (`GeometryNodeStringToCurves`) gives each letter as an instance;
  its outputs on bpy 5.3.1 are Curve Instances, Remainder, Line, Word
  and Pivot Point [S19006]; Fill Curve gives a
  face; an extrude gives depth (the manual's Fill Curve and Curve to
  Mesh pages). Delay each letter by its index for a stagger
  of 2 to 3 frames [judgment].
- **Arabic**: never type the string into a text object. Shape it with
  an engine and import the outlines as curves, per
  `three-d-arabic-text.md`. For per-letter motion in a joined script,
  animate by whole joined word or by shaped glyph runs, not by letter,
  or the joins break.
- **Trap**: kerning pairs and ligatures are lost if letters are
  animated as separate objects; animate whole words when the face has
  heavy ligatures.

## 6. Alpha output and the FFmpeg finish

- Render with transparent film and a PNG sequence (RGBA)
  (`render-output-settings.md`).
- To a layout in the same build: put the sequence in as a picture layer
  with alpha.
- To hand over: ProRes 4444 (`-c:v prores_ks -profile:v 4444
  -pix_fmt yuva444p10le`) is the safe master [judgment]; WebM VP9
  with alpha (`-c:v libvpx-vp9 -pix_fmt yuva420p`) for the web. The
  stock decoder can drop VP9 alpha, so decode with `libvpx-vp9` when
  compositing [S823]. Run on FFmpeg 6.1.1 on 2026-12-14 with a
  half-transparent test card: the ProRes line wrote a 4444 file that
  `ffprobe` reported as `yuva444p12le` (the encoder chose 12 bits,
  not the 10 asked for), and the WebM line wrote a file `ffprobe`
  reports as `yuv420p` with the stream tag `alpha_mode=1`: the alpha
  sits in a side channel, so a probe that shows no `a` in the pixel
  format does not mean the alpha is lost [S19011]. Check alpha by
  decoding with `libvpx-vp9`, not by the pixel format.
- Over a colour for a quick check:
  `ffmpeg -f lavfi -i color=0x101014:s=1080x1080:r=30 -c:v libvpx-vp9
  -i sting.webm -filter_complex "[0][1]overlay=shortest=1"
  -c:v libx264 -crf 18 -pix_fmt yuv420p out.mp4` [S823].
- Mix sound last (`sound-in-blender.md`); FFmpeg guide:
  `../motion-design/tool-ffmpeg-assembly.md`.

## 7. Cost

Prices and the formula: `render-engines-and-cost.md`.

- EEVEE sting: 4 s at 30 fps is 120 frames; at 1.5 s a frame, 0.05 h,
  USD 0.06 on an L40S [S23][judgment]; the figure is tiny. The real
  cost is the number of revisions, so lock the identity (section 3)
  before rendering variants.
- Cycles with glass or chrome at 25 s a frame: 120 frames is 0.83 h,
  USD 0.91; with 20% about AED 4.
- Example UAE use: a 4-second sting for a coffee roaster in Dubai,
  with an English and an Arabic lock-up, rendered as two alpha clips.

## 8. Checks before sending

- Overlap score at or above 99% on the front view; palette check; the
  hold frame is the master; the seam of a looped sting is identical;
  Arabic read back by the Arabic editor, not by the render.
- No claim in the clip of a licence, award or approval that the client
  has not given.

## 9. Choosing: what fits, what does not (4gx)

Starting points above are not choices. Say why the choice fits and why the
near alternatives do not.
- **3D sting**: fits a hero intro, an event or product film. Not for
  captions, lower thirds or a fast reel, where flat is sharper.
- **Assembly**: fits a logo of 3 to 5 distinct pieces. Not for a single
  solid shape; use a wipe or a swing.
- **Swing**: fits flat brand marks. Not for coin or gem forms.
- **Chrome or glass**: fits metal or glass identities. Not for matte
  brands, and costs Cycles time.
- **Per-letter motion**: fits short Latin words. Not for joined Arabic
  (animate by whole word) or long lines.
