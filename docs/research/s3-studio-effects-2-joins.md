# Studio effects, family 2: transitions and scene joins

Since ruled: Remotion and GSAP are not used; where named here they were
only studied. Frame counts below are at 30 fps; a cinematic film is 24.

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index.

Shared rules for the family:

- A join is an overlap of A-end and B-start. It shortens the total
  length by its duration unless it is an overlay; the composition
  states both numbers [V pack transitions.md].
- Direction follows the reading direction of the piece: Latin pushes
  go left to right, Arabic pieces right to left; a recap goes back.
- Text on either side is at rest before the join starts; nothing is
  read through a join (pack rule).
- Test from frames: sample join start, middle, end; start frame equals
  the last frame of A, end frame equals the first frame of B (difference
  score 0 outside the effect), the total frame count equals sum minus
  overlaps, and the middle frame has no text over text.
- A catalogue of mathematically defined joins exists: FFmpeg's xfade
  lists 58 named effects plus a progress-driven custom expression
  mode [V FF xfade], the MIT gl-transitions package ships 482 of
  shader joins [V NPM gl-transitions 3.7.0], Remotion lists its own
  presentations (blur slide, book flip and others) [V RM]. We implement
  few and well; the lists are a menu of mechanisms, not a target.

## J1 `join.whip-blur-push`: a blurred push into the next shot

- Sees: shot A is dragged out of frame by a fast directional blur;
  shot B arrives on the same blur and settles.
- Params: direction (4 + arcs), travel 100 per cent of frame width,
  shutter angle 180 to 360, samples 8 to 16, blur ends sharp; edge
  mode mirror or wrap; B scale 104 to 100 per cent.
- Time: 6 to 9 frames total, middle frame is the peak blur; curve
  accelerate then decelerate: (0.3, 0, 0.8, 0.15) out, (0.05, 0.7, 0.1,
  1) in [P Material, pack]; step per frame at most 10 per cent of width.
- Use: energy, product montage, sports, food. Misuse: a whip between
  every cut; a whip on a serious or medical brand (pack restraint).
- AR: direction reversed for Arabic pieces. 9:16: whip may be vertical
  (up) in a feed rhythm; keep the safe-zone clean at the middle frame.
- Test: peak frame has horizontal-gradient energy below 20 per cent of
  the sharp frames; frames 1 and last equal the sources.
- Seen: whip pan as the in-camera origin [V WP/Whip_pan]; a blur-slide
  presentation in Remotion [V RM]; a `hblur` option in xfade [V FF].
- OSS: yes: sample-accumulation blur; Remotion motion-blur package is
  source-available, ours is written fresh.

## J2 `join.shape-wipe`: a geometric edge sweeps the frame

- Sees: a circle, iris, rectangle, radial sweep, diagonal or slice edge
  reveals B over A.
- Params: shape (circle open/close, rect, radial clock, diagonal,
  horizontal/vertical slice), origin point (a subject or the logo),
  feather 0 to 4 per cent of width, slice count 2 to 8, rotation.
- Time: 9 to 15 frames on (0.2, 0, 0, 1); slices stagger 1 to 2 frames.
- Use: chapter change; origin on the product or the brand mark makes
  the wipe a reason, not a decoration. Misuse: wipe starting from
  nowhere; iris over text.
- AR: radial sweep runs the direction of reading (anti-clockwise is
  not mirrored automatically; the spec says which).
- Test: coverage of B (share of pixels from B) at each frame is a
  monotone sequence from 0 to 1 within 1 per cent of the analytic area.
- Seen: xfade names circleopen, circleclose, rectcrop, circlecrop,
  radial, diagtl, hlslice, vuslice, wipeleft [V FF]; gl-transitions
  CircleOpen, ClockWipe, DirectionalWipe, IrisFold [V NPM].
- OSS: yes: gl-transitions (MIT), xfade (FFmpeg, LGPL/GPL build).

## J3 `join.zoom-through`: the camera dives into the frame

- Sees: A scales up into a bright or matched shape and B grows out of
  the same point.
- Params: focal point, scale to 160 to 220 per cent, blur radial 0 to
  24 px, B starts at 60 to 70 per cent and settles at 100, optional
  colour flash 0 to 20 per cent.
- Time: 12 to 18 frames [P pack: transitions.md]; curve exponential in
  then out (0.7, 0, 0.84, 0) and (0.16, 1, 0.3, 1) [E]. Full-frame scale
  change above 20 per cent per second is allowed only in the join.
- Use: hook to body, product to detail, "into the screen". Misuse:
  repeated jumps; without a matched shape it reads as a zoom effect.
- AR: none beyond mirrored focal offset. 9:16: focal point in the
  middle third so the subject is not under platform controls.
- Test: at the middle frame the focal pixel colour continuity between
  A and B within 12 per cent; radial energy peaks at the middle.
- Seen: zoom-through and crosszoom joins [V NPM: CrossZoom, DreamyZoom],
  xfade zoomin [V FF].
- OSS: yes (gl-transitions CrossZoom, MIT).

## J4 `join.shape-match`: a match cut with an assist

- Sees: a shape in A (round lid, ring, door, screen) lines up with a
  similar shape in B; the cut is invisible; a small scale or position
  settle of 2 to 4 per cent hides the mismatch.
- Params: matched box in A and B (x, y, w, h), tolerance 5 per cent of
  frame, settle 6 frames, optional mask morph between two outlines.
- Time: 0 frames for the cut; settle 6 frames on (0.2, 0, 0, 1).
- Use: story pieces, lifestyle, product to place. Misuse: forced
  matches the viewer can see are not matches.
- Test: the two boxes' centre and size differences are within the
  tolerance on the cut frame; histogram difference of the box < 25 per
  cent (shape match, not colour).
- Seen: match cut as editing technique [V WP/Match_cut]; morph
  transitions in shader catalogues [V NPM: Morph].
- OSS: yes for the morph; the match rule is ours.

## J5 `join.luma-matte-wipe`: a texture decides where B arrives

- Sees: B is revealed through a moving matte: ink bleed, brush stroke,
  paper tear, grain, liquid, light streaks.
- Params: matte source (generated noise, supplied still or loop),
  threshold ramp 0 to 1, softness 0.02 to 0.2, scale 0.5 to 2 x frame,
  seed, edge colour line 0 to 3 px optional.
- Time: 12 to 20 frames; threshold on linear (the matte supplies the
  shape of the ease).
- Use: editorial, fashion, food, brand story. Misuse: stock ink packs
  with another brand's watermark colours or a licence not ours (we
  generate or hold our own matte stills).
- AR: matte direction mirrored by a flag; text over the matte edge is
  forbidden.
- Test: threshold-to-coverage curve is monotone; seed repeatable
  (determinism hash equal on two runs).
- Seen: LumaWipe, NoiseDissolve, InkBleed, PaintDissolve, BrushWipe
  in the MIT list [V NPM]; luma wipes in editors [K].
- OSS: yes.

## J6 `join.cover-reveal-slide`: panels slide over or off the next shot

- Sees: B slides in over A (cover), A slides off to show B (reveal), or
  both move together (push) with a small parallax difference.
- Params: mode cover/reveal/push, direction, parallax ratio 0.6 to 1.0
  (A moves slower), edge shadow 0 to 30 per cent, panel count 1 to 5.
- Time: 9 to 15 frames on (0.2, 0, 0, 1); push distance equal for both.
- Use: neutral, readable chapter turns; level 2 and 3. Misuse: a push
  against story direction.
- AR: mirror. 9:16: vertical push is the native feed gesture.
- Test: panel edge x(t) follows the curve within 1 px; no gap pixel.
- Seen: xfade coverleft/up, revealright, slideleft, smoothleft [V FF];
  Remotion `slide` presentation [V RM].
- OSS: yes.

## J7 `join.flash-and-leak`: an overlay of light over a cut

- Sees: a warm light leak or a white flash passes over the cut and
  hides it; timing does not change.
- Params: colour from the brand palette, peak opacity 15 to 60 per
  cent, blend screen or add, 8 to 14 frames, source generated
  (gradient with noise), at most 1 per 2 seconds.
- Time: rises 3 frames, falls 8; the cut sits on the peak frame.
- Use: beat accents, reveals. Misuse: repeated flashes (flash limits:
  pack accessibility; luminance change under 10 per cent between
  frames, or one at most per 2 s).
- Test: luminance series: flashes per second; peak frame matches cut.
- Seen: `fadewhite`, `fadeblack` in xfade [V FF]; LightStreaks,
  LensFlare, FilmBurn names in the shader list [V NPM].
- OSS: yes; no stock leak footage is copied: ours are generated.

## J8 `join.dissolve-family`: the quiet joins

- Sees: cross dissolve, dip to black or white, blur dissolve, film
  dissolve (non-linear, with grain), grey fade, pixel dissolve.
- Params: type, duration 6 to 20 frames, dip hold 0 to 4 frames, blur
  0 to 16 px at the middle, grain 0 to 3 per cent on the middle.
- Time: cross dissolve 9 to 12; dip 12 to 20 total; curve linear for
  the pure cross, (0.2, 0, 0, 1) for blur dissolve [P pack].
- Use: the default of serious brands (level 1 and 2). Misuse: under 6
  frames (reads as a glitch).
- Test: at the middle frame mean of A and B within 2 levels per
  channel of the cross (for the linear type).
- Seen: fade, fadeblack, fadewhite, fadegrays, dissolve, pixelize,
  hblur in xfade [V FF]; DefocusBlur, FilmDissolve in the list [V NPM].
- OSS: yes.
