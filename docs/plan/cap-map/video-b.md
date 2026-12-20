# Capability map: video-b (motion graphics and animated films)

Worker report for brief W-CAP-MAP (LEDGER 4vy), group video-b: kinetic type,
2D and 3D motion design, explainer animation and animated short films, as
shown by leading motion studios and the Remotion, Rive and Lottie showcases.
Read 20 December 2026. Capability first: nothing here judges a picture; no
piece is called good (4tr).

## What was read

Read with tools/web.mjs and view-source: the Remotion resources page and
showcase page, Rive use-cases and marketplace, LottieFiles featured
animations, the home and a case page of BUCK, the homes of ManvsMachine, Giant
Ant (and its site map), Oddfellows, Cartoon Saloon, Passion Pictures and Nexus
Studios, and the Blender Studio films page. Nothing bought, no sign-up, no
check bypassed.

Not seen: the Gunner site returned nothing to the reader. The reels of the
studios sit in Vimeo or Mux players and were not decoded, so for a studio the
evidence is its case copy and its page stack, marked inferred where it is no
more. Remotion's own resources page is the richest source: it lists the
techniques working builders actually make.

## Counts

- Techniques seen: 46
- Ours today (have): 23
- MISSING: 23, closed by 23 build units
- Proofs run today: a studio composition (kinetic type, drawn path,
  bar chart, handheld camera, grain, vignette) to mp4; a shader look
  to mp4. Both filed under lab/cap-map/video-b/.
- Spend: fal USD 0.00. No paid call was needed to settle any row.

## Proof log

- type-proof.json rendered through packages/studio (`render --draft 0.5`): 150
  frames, 17 s, 540x960. One frame read back to confirm it is not empty; no
  verdict on the look. shader-look.mp4: look jade-flute-glass-001 through
  packages/shader-library/live/looks-video.ts, 60 frames. The Three.js 3D CLI
  (`render-shot panel --engine three`) failed in this container with a page
  error (a 404 then page.evaluate); packages/studio/three-d
  tests/render.test.ts passes (8 passed, 6 skipped). The 3D row is therefore
  have by code and tests, not by a live frame today.

## Technique table

| id | ours | technique |
| --- | --- | --- |
| t01 | have | Per-letter and per-word kinetic type, springs, stagger |
| t02 | have | Typewriter and hard-cut character reveal |
| t03 | have | Text as mask or matte (video in letters, reveal) |
| t04 | have | Line draw, write-on and travelling stroke on a path |
| t05 | have | Animated bar, line, donut chart and counters |
| t06 | MISSING | Ranking bar race with reordering bars |
| t07 | MISSING | Shape and path morphing (logo, icon, blob) |
| t08 | MISSING | Text warped on a curve, wave or flag |
| t09 | MISSING | Handwriting and calligraphic write-on (Latin and Arabic) |
| t10 | have | Motion blur and shutter on moving type and layers |
| t11 | have | 2D camera: push, parallax, handheld, dolly zoom, focus pull |
| t12 | have | Transitions: wipe, whip, zoom-through, light leak, match cut |
| t13 | MISSING | Shader-style transitions: ripple, liquid warp, slices, iris |
| t14 | have | Film finish: grain, bloom, halation, glitch, grade, LUT |
| t15 | MISSING | Stylised video looks: halftone, dither, posterise, ink edge |
| t16 | have | Shader backgrounds as film: aurora, water, vortex, glass |
| t17 | MISSING | Fluid, ink-in-water and metaball liquid motion |
| t18 | MISSING | Particles: dust, sparks, confetti, embers over a scene |
| t19 | have | 3D product or object shot with physics, light, lens |
| t20 | MISSING | Import a supplied GLB, play its clips, orbit it |
| t21 | MISSING | Extruded 3D type and logo in a lit scene |
| t22 | MISSING | Keyed camera flight on a spline through a 3D scene |
| t23 | MISSING | Animated map: route draw, zoom, pins; spinning globe arcs |
| t24 | MISSING | One film template, many data rows (wrapped, per-person) |
| t25 | MISSING | Rigged 2D character from layers (bones, pivots, secondary) |
| t26 | MISSING | 2D physics: falling, stacking, bouncing elements |
| t27 | MISSING | Animated explainer diagram: nodes, links, moving dots |
| t28 | MISSING | Camera-tracked graphics pinned to footage |
| t29 | MISSING | Transparent deliverable: stinger, alpha WebM, ProRes |
| t30 | MISSING | Seamless loop that is checked, not hoped |
| t31 | MISSING | Play a Lottie or dotLottie file into frames |
| t32 | MISSING | Author a light Lottie from code (icon, loader, shapes) |
| t33 | MISSING | Play a Rive state-machine file to frames and web |
| t34 | have | Pointer-reactive 3D or shader hero on a page |
| t35 | have | Character-consistent AI shots chained into a film |
| t36 | MISSING | Speaking character with own voice, mouth in sync |
| t37 | have | Voice, music, sound effects locked to picture and beat |
| t38 | have | Word-timed captions with active-word highlight |
| t39 | have | Audio-reactive bars and waveform visuals |
| t40 | have | Device mockups, cursor and screen-flow product films |
| t41 | have | Logo reveal, lower third, end card, callouts |
| t42 | have | Cut-out and background removal for compositing |
| t43 | have | Speed ramps, jump cuts, smart cuts, interchange files |
| t44 | have | Storyboard to animatic to shot list for a short film |
| t45 | have | Sound-off readability and audio-bed QA of a render |
| t46 | have | Reduced-motion and weight rules for web motion |

The unit that closes each MISSING row is in the detail below and in
docs/plan/cap-map/video-b-units.md.

## Detail per technique

### t01 Per-letter and per-word kinetic type, springs, stagger

- Rivals: Remotion, BUCK, Giant Ant
- Evidence: Remotion resources: animate-text, typewriter, text-warping; BUCK
  Kia page: 'expressive timing'
- Likely tools: Remotion, GSAP, anime.js
- Ours: packages/studio/src/families/type-in-motion (text-range, kinetic-line,
  headline)
- Proof path: lab/cap-map/video-b/type-proof.mp4 (render run today)
- Unit: none (have)

### t02 Typewriter and hard-cut character reveal

- Rivals: Remotion
- Evidence: Remotion resources: Typewriter effect example
- Likely tools: Remotion
- Ours: packages/studio/src/families/type-in-motion text-range (unit letter,
  square window)
- Proof path: not run this unit; text-range props read, no caret
- Unit: none (have)

### t03 Text as mask or matte (video in letters, reveal)

- Rivals: Remotion, MvsM
- Evidence: Remotion resources: text-matte style examples; MvsM reel (not
  decoded)
- Likely tools: Remotion, AE
- Ours: packages/studio/src/families/picture (text-matte, text-mask, mask-
  reveal)
- Proof path: not run
- Unit: none (have)

### t04 Line draw, write-on and travelling stroke on a path

- Rivals: Remotion, Lottie
- Evidence: Remotion docs: Path animations; Lottie featured: line, check,
  arrow
- Likely tools: Remotion paths, Lottie
- Ours: packages/studio/src/families/graphics (gfx-stroke)
- Proof path: type-proof.mp4 (path, 4 copies)
- Unit: none (have)

### t05 Animated bar, line, donut chart and counters

- Rivals: Remotion, Giant Ant
- Evidence: Remotion: D3 example, GitHub Unwrapped; Giant Ant slug strava-
  year-in-sport
- Likely tools: D3, Remotion
- Ours: packages/studio/src/families/graphics (gfx-chart, gfx-counter),
  components/counter.ts
- Proof path: type-proof.mp4 (bar chart)
- Unit: none (have)

### t06 Ranking bar race with reordering bars

- Rivals: Remotion
- Evidence: Remotion resources: Bar race chart (full project)
- Likely tools: D3, Remotion
- Ours: MISSING: gfx-chart holds at most 6 marks and never reorders
- Proof path: none
- Unit: cm-vb-bar-race

### t07 Shape and path morphing (logo, icon, blob)

- Rivals: Lottie, Rive, Giant Ant
- Evidence: Lottie featured: icon, loading; Rive marketplace: raster and shape
  files
- Likely tools: Lottie, Rive, AE
- Ours: MISSING: gfx-stroke only draws; shape-match is a picture join
- Proof path: none
- Unit: cm-vb-path-morph

### t08 Text warped on a curve, wave or flag

- Rivals: Remotion
- Evidence: Remotion resources: text-warping (source and preview)
- Likely tools: Remotion, SVG
- Ours: MISSING: no component bends type
- Proof path: none
- Unit: cm-vb-text-warp

### t09 Handwriting and calligraphic write-on (Latin and Arabic)

- Rivals: Remotion, Lottie
- Evidence: Remotion docs: Path animations; Lottie: signature and loop sets
- Likely tools: AE trim paths, Lottie
- Ours: MISSING: text-range refuses Arabic by letter; no outline write-on
- Proof path: none
- Unit: cm-vb-writeon

### t10 Motion blur and shutter on moving type and layers

- Rivals: Remotion
- Evidence: Remotion docs: Motion blur
- Likely tools: Remotion
- Ours: packages/studio/src/render.ts (blurSamples, shutter)
- Proof path: type-proof.mp4 (blurSamples 4)
- Unit: none (have)

### t11 2D camera: push, parallax, handheld, dolly zoom, focus pull

- Rivals: BUCK, MvsM
- Evidence: Case copy: camera-led brand films (reels not decoded)
- Likely tools: AE, C4D
- Ours: packages/studio/src/families/camera
- Proof path: type-proof.mp4 (handheld)
- Unit: none (have)

### t12 Transitions: wipe, whip, zoom-through, light leak, match cut

- Rivals: Remotion
- Evidence: Remotion resources: OpenGL transitions, light-leak example
- Likely tools: gl-transitions
- Ours: packages/studio/src/families/joins (8 kinds)
- Proof path: not run this unit
- Unit: none (have)

### t13 Shader-style transitions: ripple, liquid warp, slices, iris

- Rivals: Remotion
- Evidence: Remotion resources: OpenGL transitions (dozens of kinds)
- Likely tools: gl-transitions, WebGL
- Ours: MISSING: our 8 joins stop at wipe, whip, dissolve, zoom, leak
- Proof path: none
- Unit: cm-vb-fx-joins

### t14 Film finish: grain, bloom, halation, glitch, grade, LUT

- Rivals: Remotion, BUCK
- Evidence: Remotion: LUTs, Glitch effect, Effects pages
- Likely tools: Remotion, AE
- Ours: packages/studio/src/families/finish (8 kinds),
  packages/edit/src/lut.ts, grade.ts
- Proof path: type-proof.mp4 (grain, vignette)
- Unit: none (have)

### t15 Stylised video looks: halftone, dither, posterise, ink edge

- Rivals: Giant Ant, Remotion
- Evidence: Remotion tooling: restyle to claymation, watercolour; Giant Ant:
  surreal flat worlds
- Likely tools: Remotion, AE, video models
- Ours: packages/image-effects does stills only; no finish step uses it
- Proof path: none
- Unit: cm-vb-stylise

### t16 Shader backgrounds as film: aurora, water, vortex, glass

- Rivals: MvsM, BUCK, Remotion
- Evidence: Remotion resources: Shader example; BUCK identity pages
- Likely tools: WebGL, GLSL
- Ours: packages/shader-library/live/looks-video.ts
- Proof path: lab/cap-map/video-b/shader-look.mp4 (60 frames, run today)
- Unit: none (have)

### t17 Fluid, ink-in-water and metaball liquid motion

- Rivals: BUCK, MvsM
- Evidence: Case copy only; reels not decoded (inferred)
- Likely tools: C4D, GLSL, TouchDesigner
- Ours: MISSING: shader-library has sky, water, vortex, not ink or metaball
- Proof path: none
- Unit: cm-vb-liquid

### t18 Particles: dust, sparks, confetti, embers over a scene

- Rivals: Lottie, Remotion
- Evidence: Lottie featured tag: confetti; Remotion: Noise visualisation
- Likely tools: AE, Lottie, canvas
- Ours: MISSING: overlay plays a supplied pass; no emitter exists
- Proof path: none
- Unit: cm-vb-particles

### t19 3D product or object shot with physics, light, lens

- Rivals: BUCK, Remotion
- Evidence: Remotion: R3F template, Animate .glb; BUCK Dunkin' and Kia pages
- Likely tools: Three.js, Blender
- Ours: packages/studio/three-d (Three and Blender engines, Rapier)
- Proof path: CLI render failed in this container; render.test 8 pass, 6
  skipped
- Unit: none (have)

### t20 Import a supplied GLB, play its clips, orbit it

- Rivals: Remotion, Blender Studio
- Evidence: Remotion: glb-example; Blender Studio films: production files
- Likely tools: Three.js, Blender
- Ours: MISSING: glb.ts only exports; model schema has no glb kind
- Proof path: none
- Unit: cm-vb-3d-glb

### t21 Extruded 3D type and logo in a lit scene

- Rivals: Remotion
- Evidence: Remotion resources: 3D Text example
- Likely tools: R3F, Blender, C4D
- Ours: MISSING: models are bean, sphere, box, can, panel
- Proof path: none
- Unit: cm-vb-3d-type

### t22 Keyed camera flight on a spline through a 3D scene

- Rivals: BUCK, Blender Studio
- Evidence: Case copy; open-movie camera work (inferred)
- Likely tools: Blender, C4D
- Ours: MISSING: camera has push and orbit only
- Proof path: none
- Unit: cm-vb-3d-path

### t23 Animated map: route draw, zoom, pins; spinning globe arcs

- Rivals: Remotion
- Evidence: Remotion resources: Mapbox, MapLibre, Globe.gl examples
- Likely tools: MapLibre, d3-geo, Globe.gl
- Ours: MISSING: no map or globe component
- Proof path: none
- Unit: cm-vb-geo-motion

### t24 One film template, many data rows (wrapped, per-person)

- Rivals: Remotion, Giant Ant
- Evidence: Remotion: GitHub Unwrapped, Spotify Wrapped tutorial; Strava slug
- Likely tools: Remotion, JSON
- Ours: MISSING: a composition is rendered one at a time
- Proof path: none
- Unit: cm-vb-data-batch

### t25 Rigged 2D character from layers (bones, pivots, secondary)

- Rivals: Giant Ant, Rive, Cartoon Saloon
- Evidence: Rive marketplace: Character poses, Interactive Character Follow;
  Giant Ant, Cartoon Saloon reels
- Likely tools: Rive, Duik, Spine
- Ours: MISSING: cutout-in-scene sets a still; nano-banana layers exist
- Proof path: none
- Unit: cm-vb-puppet

### t26 2D physics: falling, stacking, bouncing elements

- Rivals: Remotion
- Evidence: Remotion resources: Pool game with Matter.js
- Likely tools: Matter.js, Rapier
- Ours: three-d has Rapier 3D; MISSING for flat studio layers
- Proof path: none
- Unit: cm-vb-physics2d

### t27 Animated explainer diagram: nodes, links, moving dots

- Rivals: Giant Ant, Remotion
- Evidence: Giant Ant Slack explainers; Remotion: D3, data video
- Likely tools: AE, Lottie, SVG
- Ours: MISSING: callout and stroke exist; no node-link component
- Proof path: none
- Unit: cm-vb-diagram

### t28 Camera-tracked graphics pinned to footage

- Rivals: MvsM, BUCK
- Evidence: Case copy: graphics integrated in film (inferred)
- Likely tools: AE, Mocha, OpenCV
- Ours: MISSING: edit has stabilise only; no tracker output
- Proof path: none
- Unit: cm-vb-track

### t29 Transparent deliverable: stinger, alpha WebM, ProRes

- Rivals: Remotion
- Evidence: Remotion resources: Twitch stinger; Greenscreen docs
- Likely tools: AE, ProRes 4444, WebM alpha
- Ours: MISSING: studio reads alpha, encodes none (render.ts)
- Proof path: none
- Unit: cm-vb-alpha-out

### t30 Seamless loop that is checked, not hoped

- Rivals: Lottie, Giant Ant
- Evidence: Lottie featured tag: loop; Giant Ant slug facebook-sticker-pack
- Likely tools: AE, Lottie
- Ours: shader-library loops 12 s; MISSING a check for any clip
- Proof path: none
- Unit: cm-vb-loop-check

### t31 Play a Lottie or dotLottie file into frames

- Rivals: Lottie, Oddfellows, Remotion
- Evidence: Oddfellows page loads dotlottie-player; Remotion: Lottie docs
- Likely tools: lottie-web, dotLottie
- Ours: MISSING: skills only; no package renders a Lottie
- Proof path: none
- Unit: cm-vb-lottie-in

### t32 Author a light Lottie from code (icon, loader, shapes)

- Rivals: Lottie, Remotion
- Evidence: Lottie featured: loading, success, icon; motion templates page
- Likely tools: Bodymovin, Lottie spec
- Ours: MISSING: no Lottie writer
- Proof path: none
- Unit: cm-vb-lottie-out

### t33 Play a Rive state-machine file to frames and web

- Rivals: Rive
- Evidence: Rive use-cases: runtimes MIT; marketplace files; Remotion: Rive
  docs
- Likely tools: Rive runtime
- Ours: MISSING: no Rive runtime in any package
- Proof path: none
- Unit: cm-vb-rive-play

### t34 Pointer-reactive 3D or shader hero on a page

- Rivals: Rive, BUCK
- Evidence: Rive Interactive Character Follow; BUCK Next.js site
- Likely tools: Three.js, Lenis, Rive
- Ours: packages/site-runtime (three, lenis, shaders, scenes)
- Proof path: not run this unit
- Unit: none (have)

### t35 Character-consistent AI shots chained into a film

- Rivals: Giant Ant, BUCK, Remotion
- Evidence: Remotion tooling: Magic Hour, shot recipes; studio reels
- Likely tools: video models, voice models
- Ours: packages/media-gen film-chain.ts, lock-gate.ts, storyboard-plan.ts
- Proof path: no fal spend this unit; earlier tests only
- Unit: none (have)

### t36 Speaking character with own voice, mouth in sync

- Rivals: Giant Ant, Cartoon Saloon
- Evidence: Animated dialogue pieces (reels not decoded)
- Likely tools: video models, TTS
- Ours: media-gen fal-types hold reference_audio_urls; no dialogue planner or
  sync check
- Proof path: none
- Unit: cm-vb-dialogue-shot

### t37 Voice, music, sound effects locked to picture and beat

- Rivals: Remotion
- Evidence: Remotion tooling: TTS templates, Tone.js, audio-bed-check
- Likely tools: ElevenLabs, DAW
- Ours: packages/media-gen eleven-*, studio/src/sound, beat-gate, audio-check
- Proof path: not run this unit
- Unit: none (have)

### t38 Word-timed captions with active-word highlight

- Rivals: Remotion
- Evidence: Remotion: captions docs, subtitle helpers
- Likely tools: Remotion
- Ours: packages/studio/src/components/caption.ts, packages/captions
- Proof path: not run
- Unit: none (have)

### t39 Audio-reactive bars and waveform visuals

- Rivals: Remotion
- Evidence: Remotion: Audiogram, Music visualisation templates
- Likely tools: Remotion
- Ours: packages/edit/src/audiogram.ts
- Proof path: not run
- Unit: none (have)

### t40 Device mockups, cursor and screen-flow product films

- Rivals: Remotion
- Evidence: Remotion: snapcn, product ad and quote-card templates
- Likely tools: Remotion, HTML
- Ours: packages/motion-html templates (device-frame, screen-flow, cursor-
  layer)
- Proof path: tests render 2 s clips; not run this unit
- Unit: none (have)

### t41 Logo reveal, lower third, end card, callouts

- Rivals: BUCK, Remotion
- Evidence: BUCK work pages; Remotion stinger example
- Likely tools: AE, Remotion
- Ours: motion-html templates; packages/studio/src/components/endcard.ts,
  lowerthird.ts
- Proof path: not run
- Unit: none (have)

### t42 Cut-out and background removal for compositing

- Rivals: Remotion
- Evidence: Remotion: Greenscreen effect; Sieve auto-reel project
- Likely tools: Remotion, RVM
- Ours: packages/media-gen/src/matte.ts (CPU or RunPod)
- Proof path: not run
- Unit: none (have)

### t43 Speed ramps, jump cuts, smart cuts, interchange files

- Rivals: Remotion, Blender Studio
- Evidence: Remotion: jump cuts example; open-movie conform (inferred)
- Likely tools: Resolve, Premiere
- Ours: packages/studio/src/components speed-ramp; packages/edit smart-cut,
  otio, fcpxml
- Proof path: not run
- Unit: none (have)

### t44 Storyboard to animatic to shot list for a short film

- Rivals: Cartoon Saloon, Blender Studio
- Evidence: Studio film pages; open-movie making-of (inferred)
- Likely tools: Storyboarder, Blender
- Ours: packages/media-gen storyboard-plan.ts, storyboard-export.ts
- Proof path: not run
- Unit: none (have)

### t45 Sound-off readability and audio-bed QA of a render

- Rivals: Remotion
- Evidence: Remotion tooling: remotion-qa, audio-bed-check
- Likely tools: scripts
- Ours: packages/video-tools motion-checks.ts, packages/audio-check
- Proof path: not run
- Unit: none (have)

### t46 Reduced-motion and weight rules for web motion

- Rivals: Oddfellows, Lottie
- Evidence: Oddfellows page loads motion-preference.js
- Likely tools: JS
- Ours: skills/motion-design/reduced-motion-and-lottie-weight.md; site-runtime
- Proof path: not run
- Unit: none (have)

## Things the lead should know

1. Three 3D units, one render unit and several others touch shared registries
 (families/index.ts, schema.ts, package.json dependencies). Each unit lists
 the lines it needs; the lead applies registration and dependency lines in one
 commit per wave, as ADDING-A-FAMILY.md says. The three 3D units all edit
 three-d/src/schema.ts and must merge in the order glb, type, path.

2. Several MISSING techniques overlap what an AI video model can make
 (restyle, liquid, particles). They are still listed: a coded path is
 deterministic, costs nothing per frame and carries Arabic and UAE rules the
 models do not. A model route stays the right tool for live-action look; the
 spec says which to use.

3. Rive and Lottie rows close playback and writing. How an agent authors a
 .riv without the Rive editor was not seen on the public pages read; the unit
 records it as an open question for the lead.

