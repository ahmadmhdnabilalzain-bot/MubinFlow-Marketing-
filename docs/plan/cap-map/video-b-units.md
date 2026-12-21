# video-b build units

Style of docs/plan/rival-units.md. Every unit is one worker for 2 to 3 hours,
creates new files, and names the few existing files it changes. Rules for all:
line length 80, British spelling, UAE only (4fq), no price (4ro), no rival
name, look or asset in the product (learn the technique, never copy their
work), no compliance claim, nothing called good (4tr). Each files a live run
in docs/verification/<unit-id>.txt (4kg). Registration lines
(families/index.ts, package.json dependencies, package index exports) are
applied by the lead, not by the unit.

### cm-vb-bar-race (about 2.5 h) closes t06

- What: Ranking bar race.
- Creates:
  - packages/studio/src/families/data-race/ (index, race, cases)
  - packages/studio/tests/families/data-race/
- Changes: nothing (family registration is the lead's line).
- Tests: ranks stay unique per frame; bars never overlap; Arabic reads right
  to left; 12 rows over 8 steps keep one scale.
- Live proof: render 8 steps of 10 UAE brands' fictional scores in EN and AR;
  file frames and mp4.
- Needs: nothing.

### cm-vb-path-morph (about 2.5 h) closes t07

- What: Path and shape morph.
- Creates:
  - packages/studio/src/families/path-morph/ (index, morph, resample, cases)
  - packages/studio/tests/families/path-morph/
- Changes: nothing.
- Tests: paths of unequal point count resample to equal; start point matched;
  mid frame lies between both; same input gives same frames.
- Live proof: morph a supplied outline logo mark to a circle and back over 24
  frames; file the frames.
- Needs: nothing; uses packages/vector-kit read only.

### cm-vb-text-warp (about 2 h) closes t08

- What: Warped type: arc, wave, flag, bulge.
- Creates:
  - packages/studio/src/families/text-warp/ (index, warp, cases)
  - packages/studio/tests/families/text-warp/
- Changes: nothing.
- Tests: warp 0 equals flat text pixel for pixel; Arabic stays joined (whole-
  run filter, never per letter); text stays in the safe zone.
- Live proof: EN and AR line on an arc and a wave, 60 frames each, mp4 filed.
- Needs: nothing.

### cm-vb-writeon (about 3 h) closes t09

- What: Write-on text, Latin and Arabic.
- Creates:
  - packages/studio/src/families/write-on/ (index, outline, reveal, cases)
  - packages/studio/tests/families/write-on/
- Changes: nothing.
- Tests: outline of a joined Arabic word is one path; reveal runs right to
  left for Arabic; final frame equals the plain text frame.
- Live proof: write 'Dubai' and the Arabic for Dubai at 1080x1920, 72 frames;
  file mp4 and last frame diff.
- Needs: nothing; reads vector-kit shaping and measure.

### cm-vb-fx-joins (about 3 h) closes t13

- What: Filter-built transitions.
- Creates:
  - packages/studio/src/families/joins-fx/ (index, ripple, liquid, slices,
    iris, checker, cases)
  - packages/studio/tests/families/joins-fx/
- Changes: nothing.
- Tests: frame at progress 0 is the old clip, at 1 the new clip; no black
  frame; same input gives same frames.
- Live proof: two plate pictures joined by each of the five kinds; contact
  sheet filed.
- Needs: nothing; box effects only (SVG filter and clip), no WebGL.

### cm-vb-stylise (about 3 h) closes t15

- What: Stylised video looks.
- Creates:
  - packages/studio/src/families/stylise/ (index, halftone, dither, posterise,
    ink-edge, cases)
  - packages/studio/tests/families/stylise/
- Changes: nothing; reads packages/image-effects engines.
- Tests: each step is a pure function of the frame; blank frame stays defined;
  strength 0 is identity; 30 frames run under the frame budget.
- Live proof: apply each look to 30 frames of the stand-in plate; file the
  sheet and timings.
- Needs: nothing.

### cm-vb-particles (about 3 h) closes t18

- What: Particle emitter pass.
- Creates:
  - packages/studio/src/families/particles/ (index, emitter, kinds, cases)
  - packages/studio/tests/families/particles/
- Changes: nothing.
- Tests: seeded: same frames each run; count never above the cap; no particle
  leaves the safe canvas when clamp is on.
- Live proof: confetti burst and drifting dust over a plate, 90 frames each,
  mp4 filed.
- Needs: nothing.

### cm-vb-liquid (about 3 h) closes t17

- What: Liquid shader looks.
- Creates:
  - packages/shader-library/src/shaders/liquid.ts
  - packages/shader-library/tests/liquid.test.ts
- Changes: packages/shader-library/src/shaders/index.ts (one registration
  line).
- Tests: seamless 12 s loop (first and last frame match); reduced-motion
  still; frame budget respected.
- Live proof: render the new looks with live/looks-video.ts, 5 s each; file
  mp4.
- Needs: nothing; sequence with any web unit that edits index.ts.

### cm-vb-3d-glb (about 3 h) closes t20

- What: Supplied GLB in a 3D shot, with clips.
- Creates:
  - packages/studio/three-d/src/model-glb.ts
  - packages/studio/three-d/tests/model-glb.test.ts
- Changes: three-d/src/schema.ts (model union gains kind glb);
  engines/three/scene.ts; compile.ts.
- Tests: licence and size limits refused in words; clip name unknown refused;
  same seed same frames; Blender and Three agree on bounds.
- Live proof: pick one CC0 GLB through packages/asset-pipe; orbit it 3 s; file
  frames.
- Needs: nothing. First of three units that edit schema.ts; merge in order.

### cm-vb-3d-type (about 3 h) closes t21

- What: Extruded type in a 3D shot.
- Creates:
  - packages/studio/three-d/src/model-type.ts
  - packages/studio/three-d/tests/model-type.test.ts
- Changes: three-d/src/schema.ts (model union gains kind text).
- Tests: Arabic outline keeps joins; depth, bevel limits; glyph count cap;
  engines agree on bounds.
- Live proof: extrude 'Dubai' EN and AR, light sweep, 2 s each; file frames.
- Needs: cm-vb-3d-glb merged (same schema file).

### cm-vb-3d-path (about 2.5 h) closes t22

- What: Spline camera path.
- Creates:
  - packages/studio/three-d/src/camera-path.ts
  - packages/studio/three-d/tests/camera-path.test.ts
- Changes: three-d/src/schema.ts (camera gains path), camera.ts.
- Tests: path passes through every key; speed eased; look-at keys honoured;
  same frames each run.
- Live proof: fly a camera through a 3-key path round a procedural can scene,
  3 s.
- Needs: cm-vb-3d-type merged.

### cm-vb-geo-motion (about 3 h) closes t23

- What: Map route and globe arcs.
- Creates:
  - packages/studio/src/families/geo/ (index, project, route, globe,
    data/uae.json, cases)
  - packages/studio/tests/families/geo/
- Changes: nothing; dependency d3-geo added by the lead.
- Tests: UAE data only (4fq); route length matches draw length; arcs end on
  their cities; Arabic labels right to left; data is public domain with its
  source in the file.
- Live proof: draw Dubai to Abu Dhabi route and a globe with three arcs, 90
  frames each.
- Needs: nothing.

### cm-vb-data-batch (about 2.5 h) closes t24

- What: Template with data rows.
- Creates:
  - packages/studio/src/batch/ (fill, run, manifest)
  - packages/studio/tests/batch/
- Changes: nothing (package script added by the lead).
- Tests: unfilled placeholder refused; each row gives one named file; one
  failed row does not stop the rest; manifest lists every row.
- Live proof: five fictional UAE customer rows into one 3-second template;
  five mp4 and the manifest filed.
- Needs: nothing.

### cm-vb-puppet (about 3 h) closes t25

- What: Layered 2D character rig.
- Creates:
  - packages/studio/src/families/puppet/ (index, rig, pose, cases)
  - packages/studio/tests/families/puppet/
- Changes: nothing.
- Tests: parent chain moves children; pivot respected; joint limits clamp;
  secondary spring settles; rig JSON validated in words.
- Live proof: rig a five-layer figure (layers from nano-banana layer split or
  drawn), wave and nod, 72 frames.
- Needs: nothing; nano-banana-3 'layers' output is optional input.

### cm-vb-physics2d (about 3 h) closes t26

- What: Baked 2D physics.
- Creates:
  - packages/studio/src/families/physics2d/ (index, bake, bodies, cases)
  - packages/studio/tests/families/physics2d/
- Changes: nothing; dependency rapier2d-compat added by the lead.
- Tests: bake is seeded and cached; bodies stay in canvas; replay matches bake
  frame for frame.
- Live proof: ten icons drop and stack, 90 frames; file the bake and mp4.
- Needs: nothing.

### cm-vb-diagram (about 3 h) closes t27

- What: Animated flow diagram.
- Creates:
  - packages/studio/src/families/diagram/ (index, layout, edges, cases)
  - packages/studio/tests/families/diagram/
- Changes: nothing.
- Tests: no node overlap; edges never cross a label; RTL mirrors the layout;
  reveal order follows the steps.
- Live proof: five-step booking flow in EN and AR, 120 frames each.
- Needs: nothing.

### cm-vb-track (about 3 h) closes t28

- What: Point and planar tracker.
- Creates:
  - packages/video-tools/py/track.py
  - packages/video-tools/src/track.ts
  - packages/studio/src/families/track-pin/ (index, pin, cases)
  - tests for each
- Changes: nothing.
- Tests: track of a synthetic moving square within 1 px; lost track reported,
  never invented; pin applies the stored track.
- Live proof: pin a label on a moving shape in a made clip, 60 frames.
- Needs: nothing; OpenCV in the existing Python env.

### cm-vb-alpha-out (about 2.5 h) closes t29

- What: Alpha delivery.
- Creates:
  - packages/studio/src/alpha-encode.ts
  - packages/studio/tests/alpha-encode.test.ts
- Changes: packages/studio/src/render.ts (a transparent flag),
  src/renderer.ts.
- Tests: corner pixel alpha is 0 on empty areas; text edge alpha is partial;
  WebM VP9 alpha and ProRes 4444 both probe as having alpha.
- Live proof: render a lower third on transparent; probe both files; composite
  over a plate with ffmpeg.
- Needs: nothing.

### cm-vb-loop-check (about 1.5 h) closes t30

- What: Loop check.
- Creates:
  - packages/video-tools/src/loop-check.ts
  - packages/video-tools/tests/loop-check.test.ts
- Changes: nothing.
- Tests: a made seamless loop passes; a clip with a jump fails with the frame
  and the measure; motion direction at the seam is compared.
- Live proof: check the shader loop and the type proof clip; file both
  reports.
- Needs: nothing.

### cm-vb-lottie-in (about 3 h) closes t31

- What: Lottie to frames.
- Creates:
  - packages/studio/src/lottie/ (render-lottie, probe)
  - packages/studio/tests/lottie/
- Changes: nothing; dependency lottie-web added by the lead.
- Tests: frame count and size read from the file; unsupported feature listed
  in words; output is an alpha PNG sequence the overlay reads.
- Live proof: render one CC0 Lottie 60 frames, composite over a plate through
  overlay.
- Needs: nothing; licence of the file recorded.

### cm-vb-lottie-out (about 3 h) closes t32

- What: Lottie writer.
- Creates:
  - packages/lottie-kit/ (new package: shapes, keyframes, text-outline)
- Changes: nothing.
- Tests: output validates against the Lottie schema; trim path, fill,
  transform keys, easing kept; weight under 30 KB for a loader.
- Live proof: write a loader and a success tick; play both through cm-vb-
  lottie-in; file frames.
- Needs: cm-vb-lottie-in merged (proof path); reads vector-kit outlines.

### cm-vb-rive-play (about 3 h) closes t33

- What: Rive file to frames.
- Creates:
  - packages/studio/src/rive/ (render-rive, inputs)
  - packages/studio/tests/rive/
- Changes: nothing; dependency @rive-app/canvas added by the lead.
- Tests: state-machine input set by name; unknown input refused in words;
  output an alpha sequence.
- Live proof: play one community Rive file with permissive licence, two input
  states, 60 frames each.
- Needs: how a .riv is authored without the Rive editor was not seen; lead to
  read their docs.

### cm-vb-dialogue-shot (about 3 h) closes t36

- What: Dialogue shot with own voice.
- Creates:
  - packages/media-gen/src/dialogue-shot.ts
  - packages/media-gen/src/dialogue-check.ts
  - tests for each
- Changes: packages/media-gen/src/index.ts (export line, the lead's).
- Tests: speech length fits the take limits; request carries
  reference_audio_urls; check compares spoken words of the clip with the
  script (audio-check align).
- Live proof: one 5 s line, one character, one fal call (muse or wan), cost
  recorded; fal spend at most USD 4.
- Needs: a locked character from lock-gate; ElevenLabs line from eleven-speak.

