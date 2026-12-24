# Studio effects, family 3: camera, depth and 3D

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index.

Shared rules for the family:

- Camera moves are values of one virtual camera (position, target, roll,
  field of view, focus) applied to a layered scene; text and graphics
  that must stay put live in a screen-space layer above the camera.
- Vocabulary is the filmmakers': dolly, truck/track, pedestal, pan, tilt,
  roll, zoom, whip, arc/orbit, following, aerial, static; speed words
  slow-motion, time-lapse, hyperlapse [V AWS]. The generative video
  tools take the same words, advise one move per clip, advise naming the
  centre and the arc of an orbit, and say fast pans and orbits are where
  generated footage warps [V LU, RW, KW]. A move over generated footage
  is therefore specified once, kept to one axis, and judged by a viewer.
- Limits (pack): full-frame scale change under 20 per cent per second
  outside a join; no full-frame rotation; no shake under text; per-frame
  step under 4 per cent of width unblurred, 10 per cent blurred.
- Test from frames: track two or more feature points (or the synthetic
  markers the test scene contains) and fit the camera path; the fitted
  path must match the commanded one within 1 px per frame.

## C1 `cam.move`: the named moves on a flat or layered plate

- Sees: the picture is pushed, pulled, trucked, pedestalled, panned,
  tilted or rolled by a small amount; the frame feels filmed.
- Params: move (push, pull, truck-l/r, pedestal-u/d, pan, tilt, roll);
  amount: scale 100 to 108 per cent (up to 115 on a hero shot), travel
  1 to 4 per cent of width, roll 0 to 2 degrees; length 45 to 240
  frames; curve (0.45, 0, 0.55, 1) or ease-out only; anchor point.
- Time: long and slow reads as filmed; 3 per cent per second is the
  quiet end, 20 per cent per second the ceiling [P pack restraint].
- Use: every still or locked-off shot. Misuse: 40 per cent zoom on a
  full-frame photo (pack failure mode); motion that stops dead at the
  end of the shot (ease-in too).
- AR: mirror pans and trucks only when the move carries story
  direction. 9:16: push centre on the subject, not the frame centre.
- Test: scale series is monotone and smooth: second difference of the
  fitted scale within 0.2 per cent per frame squared.
- Seen: Ken Burns effect: pan and zoom over stills [V WP/Ken_Burns_
  effect]; camera movement table [V AWS]; presets and sliders for
  direction and intensity in generative tools [V RW].
- OSS: yes: a 2D transform per frame.

## C2 `cam.layer-parallax`: planes at several depths shift differently

- Sees: foreground, hero, mid and far planes move at different rates
  as the camera pushes or trucks; the hero stays sharpest.
- Params: layers with depth d in 0.2 to 2.0; push 4 to 8 per cent;
  truck 0 to 40 px; scale per layer `1 + push x depth` with far 0.3,
  mid 0.6, hero 1.0, foreground 1.4 [P pack depth-and-richness];
  edge fill (extend, blur, mirror); depth-of-field per layer.
- Time: 60 to 150 frames on (0.45, 0, 0.55, 1).
- Use: product hero stills, cut-outs, illustration. Misuse: hero moving
  slower than ground (rule in pack); gaps at layer edges.
- Test: scale of each layer equals the formula within 0.3 per cent;
  no transparent pixel inside the frame at any frame.
- Seen: parallax scrolling as technique [V WP/Parallax_scrolling]; 3D
  layers and cameras in compositing tools [S AE].
- OSS: yes (three.js MIT or pure 2D transforms) [V NPM].

## C3 `cam.depth-photo`: one photograph given depth

- Sees: a single still moves as if photographed with a gentle camera
  travel; near things move more than far things; no stretching.
- Params: depth map (estimated or supplied), displacement 1 to 3 per
  cent of width, travel path (arc, push, sway), edge inpaint radius
  8 to 24 px, depth smoothing, focus plane 0 to 1.
- Time: 90 to 180 frames, ease in and out; sway one period over the shot.
- Use: archive or client photographs to give life; real-estate rooms,
  food, portraits. Misuse: faces and text near depth edges stretch;
  displacement over 3 per cent shows the trick.
- AR: none. 9:16: crop to 9:16 before displacement so depth edges are
  inside the frame.
- Test: disocclusion area per frame under 1.5 per cent of pixels;
  structural similarity of the first frame to the source above 0.98.
- Seen: commonly sold as "3D photo" or depth effects in editors [K];
  depth estimation models exist as open weights, with mixed licences
  (small variants permissive, larger ones non-commercial) [K: licence
  to be checked by the lead before any is used].
- OSS: the displacement renderer yes (three.js, ogl Unlicense) [V NPM];
  the model: licence check required.

## C4 `cam.dolly-zoom`: the subject holds size, the world stretches

- Sees: the subject stays the same size while the background swells or
  collapses; unease or drama; or an apparent reveal.
- Params: subject width fixed; dolly distance ratio `d1/d0`, zoom
  field of view `f0 -> f1` with `d1/d0 = tan(f0/2)/tan(f1/2)` (the
  relation that keeps the size fixed); length 30 to 90 frames; direction
  in or out [V WP/Dolly_zoom; V AWS: dolly out plus zoom in or the
  reverse].
- Time: 45 frames typical, ease in-out (0.45, 0, 0.55, 1) [E].
- Use: a single beat, a reveal of consequence. Misuse: decoration on a
  calm brand; on flat 2D footage (needs depth layers or a 3D scene).
- Test: subject bounding-box width constant within 2 per cent over the
  shot while background marker spacing changes monotonically.
- Seen: Dolly zoom a.k.a. Hitchcock, Vertigo, Jaws effect, zolly shot
  [V WP/Dolly_zoom]; camera lexicon [V AWS].
- OSS: yes in three.js with a perspective camera (fov and position).

## C5 `cam.arc`: a partial orbit or 3D tilt around a subject

- Sees: the camera sweeps around a product or card by 10 to 180
  degrees, the subject pinned in the centre, background rotating.
- Params: centre, radius, arc degrees (15 to 180), perspective 800 to
  1400 px for card tilts, rotateY +/- 8 to 20 degrees, height, speed.
- Time: 60 to 150 frames; ease in-out; fast arcs are the generative
  tools' weakest case [V LU].
- Use: hero product, device, packaging. Misuse: card tilt on text-
  heavy cards (blurs), orbit over footage that is not a 3D object.
- AR: the arc direction may mirror; text on the card keeps its reading
  direction when the card faces the camera.
- Test: model orientation angle vs frame number linear to the curve; the
  centre pixel of the subject within 1 per cent of the frame centre.
- Seen: arc shot / 360 tracking / orbit [V AWS]; orbit prompts name
  centre and degrees [V LU, KW].
- OSS: yes (three.js).

## C6 `cam.handheld`: a living, never-still camera

- Sees: subtle drift, breath and micro-shake, as if shot by hand; or a
  harder shake on an impact.
- Params: amplitude 0.2 to 1.0 per cent of width (impact up to 3),
  frequency 0.5 to 3 Hz with 2 to 3 octaves, roll 0 to 0.5 degrees,
  seed, impact decay 8 to 15 frames; text layers excluded.
- Time: noise is continuous; an impact is an exponentially decaying
  oscillation: `amp x sin(2 pi f t) / exp(k t)` with f 6 to 12 Hz,
  k 5 to 9 [P form from MS; numbers E].
- Use: documentary feel, energy on a beat. Misuse: shake over copy or
  logo; looping full-frame motion.
- Test: spectrum of the fitted path: energy below 4 Hz; amplitude cap
  respected; determinism for equal seeds.
- Seen: wiggle and wiggle-ease functions [V GS CustomWiggle: wiggles,
  types easeOut, easeInOut, anticipate, uniform, random]; camera shake
  [V WP/Camera_shake]; "handheld" in the camera vocabularies [V KW].
- OSS: yes (simplex noise; GSAP is ruled out, do not use its wiggle).

## C7 `cam.focus-pull`: depth of field and rack focus

- Sees: one plane sharp, others softly blurred; focus shifts from one
  subject to another; highlights bloom into soft discs.
- Params: focus distance (or layer), focus area width, aperture 0 to 1,
  near and far blur radius 0 to 30 px at 1080, highlight shape (disc,
  hexagon), highlight gain 0 to 1.5, quality (samples 16 to 64).
- Time: pull 12 to 24 frames on (0.45, 0, 0.55, 1); hold 15 before
  and after; raise quality while the focus is animated to avoid ripples.
- Use: product, food, portrait emphasis. Misuse: blur on text the
  viewer must read; focus pull with no subject change.
- AR: none. 9:16: sharp plane on the eye-line third.
- Test: sharpness (Laplacian variance) of the focus layer high and of
  others lower, ratio at least 3 at the end of the pull.
- Seen: depth-of-field controls named focus distance, focus area width,
  aperture, near and far blur level in a compositing tool [S AE];
  rack focus as technique [V WP/Rack_focus]; bokeh [V WP/Bokeh].
- OSS: yes (three.js bokeh pass; postprocessing, Zlib) [V NPM].

## C8 `cam.turntable`: a real 3D object, lit and turned

- Sees: a product model rotates on a floor with soft shadows and a
  moving highlight; used when only a model, not a photograph, exists.
- Params: model (glTF), turn 360 degrees over 90 to 240 frames, camera
  height and distance, three lights (key, fill, rim) with angle and
  intensity, environment map, floor shadow opacity 20 to 45 per cent.
- Time: linear rotation for a turntable (the one place linear is right);
  ease only at the first and last 10 frames.
- Use: packaging, devices, jewellery when a model is supplied. Misuse:
  stand-in models drawn in code for a real product (owner's ruling:
  4ab and the studio goal).
- Test: silhouette angle vs time; material colour sampled within
  brand tolerance; shadow contact present in every frame.
- Seen: 3D layers and cameras in compositing tools [S AE]; turntable
  prompts and 3D-staged references in generative tools [V RW].
- OSS: yes (three.js MIT).
