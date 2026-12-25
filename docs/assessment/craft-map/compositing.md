# Craft map: Compositing

Unit M4, brief docs/briefs/u-craft-map.md. Role: after picture lock,
makes the composite-pass for UAE film and pictures: mattes, putting a
real product into a generated or filmed scene, relight, clean-up,
tracking and attaching graphics, repair of generated faults,
enlargement and added frames, and the decision not to composite.
Packs read: compositing plus the shared packs its agent.md lists
(blender, compliance, document-shapes, ecommerce, measurement,
media-generation, motion-design, platform-specs, studio-catalogue,
taste, uae-market, video-editing, video-production and six external
motion packs). Held means a file teaches it, not that it meets the bar
of LEDGER 4gt.

## Counts

- Topics: 81. Held: 81. Thin: 0. Missing: 0. After unit M9.
- Held = a pack file teaches it to working depth. Thin = a file
  touches it but lacks the named depth. Missing = no file.

## Sources the map is built from

- The Art and Science of Digital Compositing (Brinkmann): matte,
-  colour, grain, tracking, lens, deep and stereo chapters.
- The VES Handbook of Visual Effects: plates, clean plates, on-set
-  data, greenscreen, relight, set extension.
- Foundry Nuke documentation and Nuke training outline (nodes,
-  roto, keying, 3D, deep, colour management, scripting).
- Blackmagic Fusion manual (tools, tracking, Magic Mask, 3D).
- Blender manual: Compositing, Motion Tracking, Cryptomatte.
- OpenEXR, Cryptomatte and OpenColorIO specifications.
- Academy ACES documentation: compositing colour spaces.
- Senior compositing artist and VFX supervisor job descriptions; VES and FX
-  Guide award categories.
- Cannes Lions Film Craft VFX criteria.

## Craft tree and status

### Foundations

**Image**

- T01 Premultiplied alpha, straight against associated: HELD.
  compositing/frameworks/alpha-colour-and-bit-depth.md,
  blender/compositor-nodes-alpha-math-filters.md.
- T02 Linear light, ACEScg, bit depth: HELD.
  frameworks/alpha-colour-and-bit-depth.md,
  frameworks/cinema-delivery-exr-acescg.md.
- T03 OpenEXR, multilayer files, AOVs, Cryptomatte: HELD.
  blender/three-d-compositor-handoffs.md, render-output-settings.md; no
  Cryptomatte method or AOV recipe set.
  Filled in unit M9: library/m9/exr-aovs-cryptomatte.md
  (EXR sizes and half steps run; Cryptomatte hash reproduced; no renderer
  file). (M9).
- T04 Resolution, crop and pixel-aspect arithmetic: HELD.
  frameworks/crop-arithmetic-phone-footage.md, enlargement-and-added-frames.md.
- T05 Safe areas and bands: HELD. frameworks/safe-areas-and-bands.md.
- T06 Colour pipeline in compositing (view against working): HELD.
  blender/colour-ocio-aces.md; no compositing-specific viewing and OCIO node
  rules.
  Filled in unit M9: library/m9/compositing-colour-viewing.md
  (OCIO 2.6 views and roles run; no node graph opened). (M9).
### Matte

**Keying**

- T07 Chroma and luma keying, difference keys: HELD.
  blender/compositor-keying-masks.md, motion-design/keying-and-roto.md.
- T08 Despill and edge colour: HELD. library/h5/matte-craft-2.md. (H5).
- T09 Core and edge mattes, garbage mattes: HELD. library/h5/matte-craft-2.md.
  (H5).
**Roto**

- T10 Rotoscoping and spline work: HELD. library/h5/matte-craft-2.md. (H5).
- T11 AI matting and segmentation (SAM, robust video matting): HELD.
  library/h5/ai-matting.md (code not run). (H5).
- T12 Cut-out of a subject for compositing: HELD.
  playbooks/cut-out-a-subject.md, frameworks/matte-quality.md.
- T13 Hair, glass, smoke and motion-blur edges: HELD.
  library/h5/matte-craft-2.md. (H5).
- T14 Matte quality tests (edge, flicker, chatter): HELD.
  frameworks/matte-quality.md.
### Integration

**Light**

- T15 Light direction, softness, colour match: HELD.
  frameworks/light-shadow-reflection.md.
- T16 Shadows, contact and ambient occlusion: HELD.
  frameworks/light-shadow-reflection.md.
- T17 Reflections and glass caustics: HELD.
  playbooks/glass-caustics-and-hero-finish.md.
- T18 Relighting a shot (normals, depth, 2.5D): HELD.
  library/h5/relight-with-depth.md. (H5).
- T19 Light wrap and spill from environment: HELD.
  library/h5/relight-with-depth.md. (H5).
**Camera**

- T20 Perspective, scale and lens match: HELD.
  frameworks/perspective-scale-and-lens.md.
- T21 Lens distortion, vignette, chromatic aberration: HELD.
  library/h5/camera-match.md. (H5).
- T22 Depth of field, defocus, bokeh match: HELD. library/h5/camera-match.md.
  (H5).
- T23 Motion blur and shutter match: HELD. library/h5/camera-match.md. (H5).
**Image**

- T24 Grain, noise and sharpness match: HELD.
  frameworks/grain-sharpness-and-colour-match.md.
- T25 Black-level, haze and atmosphere match: HELD. library/h5/camera-match.md.
  (H5).
- T26 Phone footage and rolling-shutter issues: HELD.
  library/h5/camera-match.md. (H5).
### Tracking

**Track**

- T27 2D point and planar tracking: HELD. playbooks/track-and-attach.md,
  blender/tracking-and-stabilisation.md.
- T28 3D camera solve and match-move: HELD.
  library/h5/camera-solve-and-screens.md. (H5).
- T29 Stabilise, smooth and re-apply motion: HELD.
  blender/tracking-and-stabilisation.md, motion-design/tracking-and-repair.md.
- T30 Attaching graphics and screens to surfaces: HELD.
  playbooks/track-and-attach.md, playbooks/graphics-over-film.md.
- T31 Screen replacement: HELD. library/h5/camera-solve-and-screens.md. (H5).
- T32 Object and face tracking for beauty or masking: HELD.
  library/h5/camera-solve-and-screens.md. (H5).
### Repair

**Clean-up**

- T33 Removal: wires, rigs, logos, people: HELD.
  playbooks/clean-up-and-remove.md.
- T34 Clean plates and temporal fill: HELD.
  library/h5/clean-plates-and-beauty.md. (H5).
- T35 Inpainting and generative fill: HELD.
  library/h5/clean-plates-and-beauty.md. (H5).
- T36 Dust, scratches, flicker, banding repair: HELD.
  playbooks/repair-generated-faults.md; flicker only.
  Filled in unit M9: library/m9/film-defects-repair.md
  (dust, banding run; scratch recipe from method, not run). (M9).
- T37 Repairing generated faults (hands, morphing, text): HELD.
  playbooks/repair-generated-faults.md, media-generation/fallbacks.md.
**Enlarge**

- T38 Upscaling and detail restoration: HELD.
  playbooks/enlarge-and-add-frames.md, playbooks/brief-enlarge-and-repair.md.
- T39 Frame interpolation and added frames: HELD.
  frameworks/enlargement-and-added-frames.md.
### Product

**Truth**

- T40 Product truth and honest edits: HELD.
  frameworks/product-truth-and-honest-edits.md.
- T41 Putting a product into a scene: HELD.
  playbooks/put-a-product-in-a-scene.md.
- T42 Turntable and 3D product jobs: HELD. playbooks/turntable-and-3d-jobs.md.
- T43 Hero finish for glass, metal, liquid: HELD.
  playbooks/glass-caustics-and-hero-finish.md.
- T44 Product from photogrammetry or splats: HELD. blender pack names splats
  once; no capture-to-comp method.
  Filled in unit M9: library/m9/capture-to-comp.md
  (licences read; no capture or GPU, nothing run). (M9).
- T45 Landmarks, likeness and the dead: HELD.
  frameworks/landmarks-and-the-dead.md.
- T46 Beauty work and face or body retouch on film: HELD.
  library/h5/clean-plates-and-beauty.md. (H5).
### Effects

**Elements**

- T47 Action effects and the hit frame: HELD.
  playbooks/action-effects-and-the-hit-frame.md.
- T48 Smoke, fire, dust, water elements: HELD. library/h5/element-library.md.
  (H5).
- T49 Particles, sparks, ambient dust: HELD. library/h5/element-library.md.
  (H5).
- T50 Volumetrics, god rays, haze: HELD. library/h5/element-library.md. (H5).
- T51 Sky replacement and set extension: HELD. library/h5/set-extension.md.
  (H5).
- T52 Matte painting and 2.5D projection: HELD. library/h5/set-extension.md.
  (H5).
- T53 Digital crowds and duplication: HELD. library/h5/element-library.md. (H5).
- T54 Licensed element libraries and logs: HELD.
  frameworks/licensed-element-log.md.
- T55 Glow, bloom, lens flare and screen effects: HELD.
  blender/lens-and-finish-effects.md.
  Filled in unit M9: library/m9/glow-bloom-flare.md
  (bloom energy run; flare from method). (M9).
### Pipeline

**Process**

- T56 Compositing decision: when not to composite: HELD.
  playbooks/when-not-to-composite.md.
- T57 Composite-pass document and brief: HELD.
  playbooks/write-the-composite-pass.md, templates/composite-pass.md.
- T58 Compositing deadline and clock planning: HELD.
  playbooks/deadline-clock.md.
- T59 Opening a job and take-in of plates: HELD. playbooks/open-the-job.md.
- T60 Accepting returned work: HELD. playbooks/accept-returned-work.md.
- T61 Briefing a vendor or desk; running many: HELD.
  playbooks/brief-the-desk.md, run-many-vendors.md,
  frameworks/vendor-package-form.md.
- T62 Who does what, person against engine: HELD.
  frameworks/who-does-the-work.md.
- T63 Hand-off to Nuke and After Effects: HELD.
  playbooks/hand-off-to-nuke-and-after-effects.md.
- T64 Client in the room: HELD. playbooks/client-in-the-room.md.
- T65 Stills compositing pass: HELD. playbooks/stills-pass.md.
- T66 Where a cut-out runs (placements): HELD.
  playbooks/where-a-cut-out-runs.md.
- T67 Content credentials on hand-back: HELD.
  frameworks/content-credentials-handback.md.
- T68 Phone and encode test of a composite: HELD.
  frameworks/phone-and-encode-test.md.
- T69 Owner reply in Arabic: HELD. frameworks/owner-reply-in-arabic.md.
### Tools

**Node**

- T70 Nuke node graph, scripting, gizmos: HELD. library/h5/tools-nuke.md.
  Reference only, not run (H5).
  Filled in unit M9: library/m9/tools-scripts-and-expressions.md
  (docs read; Nuke paid, not run, needs the owner). (M9).
- T71 Fusion node tools in Resolve free: HELD. library/h5/tools-fusion.md.
  Reference only, not run (H5).
  Filled in unit M9: library/m9/tools-fusion-and-natron-notes.md
  (vendor page read; Resolve not run). (M9).
- T72 Blender compositor (nodes, passes, Cryptomatte): HELD.
  blender/compositor-nodes-*.md (5 files), compositor-keying-masks.md.
- T73 After Effects layers, precomps, expressions: HELD.
  motion-design/tool-lottie-rive.md side; hand-off playbook only.
  Filled in unit M9: library/m9/tools-scripts-and-expressions.md
  (expression reference read; After Effects paid, not run). (M9).
- T74 Natron and open node compositors: HELD. library/h5/tools-natron.md.
  Reference only, not run (H5).
  Filled in unit M9: library/m9/tools-fusion-and-natron-notes.md
  (guide read; Natron not installable here, not run). (M9).
**Open**

- T75 FFmpeg filters for matte and overlay (alphamerge, blend): HELD.
  library/h5/tools-open-code.md. (H5).
- T76 OpenCV and Python for tracking, inpainting, measures: HELD.
  library/h5/tools-open-code.md. (H5).
- T77 ComfyUI and open image models for repair: HELD. Named in passing; no
  workflow.
  Filled in unit M9: library/m9/comfyui-repair.md
  (docs and licences read; no GPU, not run). (M9).
- T78 Frame measures: matte edge, flicker, colour distance: HELD.
  compositing/tools.md "Measures from frames".
### Choosing the approach

**Fit to the brief**

- T79 Composite, regenerate or reshoot decision: HELD.
  playbooks/when-not-to-composite.md, who-does-the-work framework.
- T80 Matte method fit (key, roto, AI, regenerate): HELD.
  library/h5/matte-craft-2.md; library/h5/ai-matting.md. (H5).
- T81 Alternatives rejected recorded in the pass: HELD.
  templates/composite-pass.md.
  Filled in unit M9: library/m9/alternatives-rejected.md
  (block and worked example; the template itself is unchanged). (M9).
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- Blender compositor, Motion Tracking and Cryptomatte: in LEDGER 4bv;
-  taught yes (five compositing node files, tracking, three-d handoffs).
- FFmpeg filters (alphamerge, overlay, blend, colorkey, chromakey,
-  minterpolate): open, in LEDGER; taught partly (one tools.md section
-  and the motion-design assembly file).
- DaVinci Resolve free (Fusion page): in LEDGER as reserve; not
-  taught.
- Natron (open, GPL) node compositing: open; not taught.
- Nuke Non-commercial or Nuke Indie: paid for commercial use; needs the
-  owner; taught as a hand-off only.
- After Effects: paid; needs the owner; hand-off only.
- Segment Anything 2 (Apache 2.0) and Robust Video Matting for AI
-  mattes: open; licences to be checked before use; not taught.
- Depth Anything and similar monocular depth models for relight and
-  fog: open or research licence, check each; not taught.
- OpenCV, scikit-image, numpy for tracking and measures: open; not
-  taught.
- ComfyUI with open inpainting and upscale models (Real-ESRGAN, RIFE):
-  open; licences vary; not taught.
- Cryptomatte, OpenEXR, OpenColorIO specifications: open; taught
-  partly.

## Gaps ranked by UAE demand

1. Matte craft: despill, core and edge mattes, roto method, hair and smoke, AI
   matting (T08, T09, T10, T13, T11): frameworks/matte-craft-2.md,
   playbooks/ai-matting.md.
2. Integration depth: relight with depth, lens distortion, defocus, motion blur,
   haze, light wrap, rolling shutter (T18, T21, T22, T23, T25, T19, T26):
   frameworks/camera-match.md, playbooks/relight-with-depth.md.
3. Open node tools and code: Natron, Nuke reference, Fusion, OpenCV and Python,
   ComfyUI repair, FFmpeg matte filters (T70, T71, T74, T76, T77, T75): a
   skills/open-comp pack.
4. Effects elements and set work: sky replacement, set extension, matte
   painting, volumetrics, particles, crowds (T51, T52, T50, T49, T48, T53):
   playbooks/set-extension.md, element-library.md.
5. Tracking depth and clean plates: camera solve, screen replacement, clean
   plate and temporal fill, beauty work (T28, T31, T34, T46, T32, T35).
