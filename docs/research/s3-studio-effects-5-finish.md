# Studio effects, family 5: finish (colour, light, optics, texture)

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index.

Shared rules for the family:

- Finish unifies a piece; it is applied once, at the top of the layer
  stack, as a chain in a fixed order: grade, bloom or halation, optics
  (aberration, distortion), motion blur, grain, vignette, then a
  safety clip. The order is part of the component's contract.
- At most three kinds of finish in one frame at level 3 and 4, two at
  level 2, one at level 1 (pack depth-and-richness). Text and logos keep
  their contrast and colour: measure the worst pixel behind a letter.
- Everything is seeded by the frame number; no clock, no unseeded noise.
- Test from frames: a flat grey chart rendered through the chain must
  match stored values within 2 levels; a text-contrast probe frame must
  stay at 4.5 to 1 or better; two runs hash equal.

## F1 `fin.grade`: a look, as numbers

- Sees: colour and contrast change as one decision across the piece:
  warm and rich, cool and clean, faded, high contrast.
- Params: lift, gamma, gain per channel (-0.2 to 0.2, 0.6 to 1.6, 0.6 to
  1.4), contrast S-curve strength 0 to 1, saturation 0.6 to 1.4, hue
  shift +/- 10 degrees, tint of shadows and highlights, skin-hue
  protect on or off, our own 3D LUT (33 points, generated, not copied).
- Time: static per shot; between shots lerp over 9 frames; never shift
  grade during a title.
- Use: unify generated and filmed clips; match brand palette. Misuse:
  crushing blacks under text; shifting the logo colour off the sheet.
- Test: brand-colour swatches inside the piece remain within 2 levels
  per channel of the sheet when the grade says `protect brand`.
- Seen: grading controls in compositing and colour tools (lift/gamma/
  gain, curves, LUTs) [K]; `lut3d`, `curves`, `colorbalance` filters
  [V FF: filter list on the same page].
- OSS: yes (FFmpeg filters; WebGL shader).

## F2 `fin.grain`: seeded film grain

- Sees: a fine moving texture that removes the digital smoothness and
  hides banding in gradients.
- Params: amount 2 to 4 per cent, size 1 to 1.5 px at 1080, colour
  mono or slight chroma (0 to 20 per cent), luminance response (more
  in mid-tones), renewal each frame or every second frame, seed.
- Time: constant; fades with the picture at the end card.
- Use: any generated or flat graphic piece to give a photographic floor;
  gradient skies. Misuse: above 6 per cent (dirty), frozen grain from a
  seed that ignores the frame number.
- Test: frame-to-frame grain correlation under 0.1; histogram mean
  unchanged within 1 level.
- Seen: film grain as the image of silver crystals in film [V WP/Film_
  grain]; grain controls in all grading tools [K]; the pack's numbers.
- OSS: yes (noise shader).

## F3 `fin.bloom`: bright areas glow into their surroundings

- Sees: highlights spread a soft light; a screen and a metal edge feel
  lit.
- Params: threshold 0.7 to 0.9 of luminance, radius 2 to 8 per cent of
  width, multi-scale (3 to 5 blurs), intensity 0.15 to 0.6, tint
  neutral or warm, knee 0.1.
- Time: constant; pulses only on a beat, 6 frames, never beyond 1.6x.
- Use: product highlights, glass, neon, night shots. Misuse: bloom on
  white backgrounds (everything greys); bloom hiding text edges.
- Test: pixels above threshold gain energy outside their own mask
  within the radius; text contrast probe unchanged.
- Seen: bloom as a graphics effect [V WP/Bloom_(shader_effect)]; glow
  filters in 2D engines [V NPM: @pixi/filter-glow MIT]; unreal-style
  bloom pass in three.js [K].
- OSS: yes (three.js, postprocessing Zlib) [V NPM].

## F4 `fin.halation`: the warm halo around bright edges

- Sees: a soft red-orange fringe around bright points and edges, as
  from a film base; a nostalgic, expensive warmth.
- Params: threshold 0.8 to 0.95, radius 1 to 3 per cent of width, tint
  red-orange (hue 5 to 20 degrees), strength 0.1 to 0.4, applied on
  the red channel first.
- Time: constant.
- Use: lifestyle, hospitality, cinematic grades. Misuse: on cool
  corporate or medical work; stacked on top of strong bloom.
- Test: red-channel spread outside a synthetic white disc exceeds green
  and blue by the set ratio.
- Seen: halation explained as light reflecting from the film base back
  into the emulsion, anti-halation backing prevents it [V WP/Halation].
- OSS: yes.

## F5 `fin.optics`: aberration, distortion and vignette

- Sees: edges of the frame separate slightly in colour and bend a little;
  the corners darken softly; the picture feels lensed.
- Params: lateral aberration 0 to 1.5 px at the corners (radial, red
  out, blue in), barrel distortion 0 to 4 per cent, vignette 8 to 15
  per cent at the corners with 60 per cent radius falloff, anamorphic
  streak 0 to 20 per cent optional.
- Time: constant; a push on a beat of up to 3 px over 6 frames.
- Use: unify generated footage, cinematic feel. Misuse: strong
  aberration over text (colour fringes on letters); logo distorted
  (forbidden for guarded marks, so apply under the logo layer).
- Test: edge colour offset measured on a chart; centre unchanged; logo
  region difference score 0.
- Seen: chromatic aberration as a lens fault [V WP/Chromatic_
  aberration]; vignetting [V WP/Vignetting]; lens-correction filters
  [V FF: `lenscorrection`, `vignette`, `chromashift`].
- OSS: yes.

## F6 `fin.light-sweep`: a lit band or flare crossing the picture

- Sees: a soft band of light crosses a product, a screen or a logo
  plate; or a flare with streak and ghost discs sits at a bright point.
- Params: band width 15 to 25 per cent of the object, angle 20 to 35
  degrees, opacity 20 to 40 per cent, blend screen or add, clip to the
  object's alpha; flare: position, streak length, 2 to 5 ghosts with
  radii and tints; one pass only.
- Time: 12 to 18 frames on (0.45, 0, 0.55, 1); one pass; ends before
  the hold [P pack logo-reveals].
- Use: logo, product, metal, glass. Misuse: loops, flares over faces,
  sweeps brighter than the scene highlights (reads as a flash).
- Test: luminance gain bounded; area outside the alpha unchanged.
- Seen: lens flare as internal reflection in a lens [V WP/Lens_flare];
  LensFlare and LightStreaks joins [V NPM]; light effects in editors [K].
- OSS: yes.

## F7 `fin.shutter-blur`: motion blur from a shutter angle

- Sees: fast things smear along their path; slow things stay crisp;
  movement feels filmed rather than stepped.
- Params: shutter angle 90 to 360 degrees (180 is the film norm),
  shutter phase -90 to 0, samples 8 to 32 (adaptive), applies per layer
  and to camera moves; text excluded unless the move is a join.
- Time: exposure is `(angle / 360) / fps`: 1/60 s at 180 and 30 fps
  [P pack]. Blur length in px is `step x angle / 360`.
- Use: whips, pushes, fast graphics. Misuse: blur on a stopped object;
  too few samples (stepped ghosts); blur on reading text.
- AR: none.
- Test: analytic blur length on a moving bar within 1 px; zero blur on
  stationary frames.
- Seen: motion blur defined by exposure during movement [V WP/Motion_
  blur]; rolling shutter distortion as the sensor cousin [V WP/Rolling_
  shutter]; the pack's cited tool parameters (shutter angle and sample
  count) [P pack S15].
- OSS: yes (accumulation buffer; `tmix` and `minterpolate` in FFmpeg).

## F8 `fin.glitch`: a short, controlled digital break

- Sees: for 3 to 6 frames, bands of the picture shift sideways, red and
  blue separate, scan lines flicker, then the picture is clean.
- Params: band count 3 to 12, shift 2 to 8 per cent of width, rgb split
  4 to 16 px, duration 3 to 6 frames, repeat at most twice, seed,
  exclude layers (logo, price, legal).
- Time: hard steps (no ease); clean frame on both sides.
- Use: tech, gaming, youth; beat accent; a title in. Misuse: on
  calm brands; with flash-like luminance; on text that must be read.
- AR: bands horizontal only, so joins in Arabic words survive on the
  frames where the text is excluded.
- Test: glitch frames count within the cap; excluded layers equal to
  the source; luminance flash check passes.
- Seen: glitch art as an aesthetic [V WP/Glitch_art]; GlitchBands,
  GlitchDisplace, GlitchMemories in the shader list [V NPM].
- OSS: yes (gl-transitions MIT).
