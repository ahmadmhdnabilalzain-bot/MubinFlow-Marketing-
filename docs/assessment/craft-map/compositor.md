# Craft map: Compositor

Unit M4, brief docs/briefs/u-craft-map.md. Role: after picture lock,
makes the composite-pass for UAE film and pictures: mattes, putting a
real product into a generated or filmed scene, relight, clean-up,
tracking and attaching graphics, repair of generated faults,
enlargement and added frames, and the decision not to composite.
Packs read: compositor plus the shared packs its agent.md lists
(blender, compliance, document-shapes, ecommerce, measurement,
media-generation, motion-design, platform-specs, studio-catalogue,
taste, uae-market, video-editing, video-production and six external
motion packs). Held means a file teaches it, not that it meets the bar
of LEDGER 4gt.

## Counts

- Topics: 81. Held: 43. Thin: 28. Missing: 10.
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
- Senior compositor and VFX supervisor job descriptions; VES and FX
-  Guide award categories.
- Cannes Lions Film Craft VFX criteria.

## Craft tree and status

### Foundations

**Image**

- T01 Premultiplied alpha, straight against associated: HELD.
  compositor/frameworks/alpha-colour-and-bit-depth.md,
  blender/compositor-nodes-alpha-math-filters.md.
- T02 Linear light, ACEScg, bit depth: HELD.
  frameworks/alpha-colour-and-bit-depth.md,
  frameworks/cinema-delivery-exr-acescg.md.
- T03 OpenEXR, multilayer files, AOVs, Cryptomatte: THIN.
  blender/three-d-compositor-handoffs.md, render-output-settings.md; no
  Cryptomatte method or AOV recipe set.
- T04 Resolution, crop and pixel-aspect arithmetic: HELD.
  frameworks/crop-arithmetic-phone-footage.md, enlargement-and-added-frames.md.
- T05 Safe areas and bands: HELD. frameworks/safe-areas-and-bands.md.
- T06 Colour pipeline in compositing (view against working): THIN.
  blender/colour-ocio-aces.md; no compositing-specific viewing and OCIO node
  rules.
### Matte

**Keying**

- T07 Chroma and luma keying, difference keys: HELD.
  blender/compositor-keying-masks.md, motion-design/keying-and-roto.md.
- T08 Despill and edge colour: THIN. Mentioned in keying files; no despill
  algorithm comparison or edge-extend recipe.
- T09 Core and edge mattes, garbage mattes: THIN.
  blender/compositor-keying-masks.md; no layered-matte method.
**Roto**

- T10 Rotoscoping and spline work: THIN. motion-design/keying-and-roto.md; no
  shape-count, motion-blur-aware roto method.
- T11 AI matting and segmentation (SAM, robust video matting): MISSING. No file;
  only service cut-outs named.
- T12 Cut-out of a subject for compositing: HELD.
  playbooks/cut-out-a-subject.md, frameworks/matte-quality.md.
- T13 Hair, glass, smoke and motion-blur edges: THIN.
  playbooks/glass-caustics-and-hero-finish.md; hair and smoke edges not covered.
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
- T18 Relighting a shot (normals, depth, 2.5D): THIN.
  playbooks/relight-a-shot.md; no depth-map or normal-pass method.
- T19 Light wrap and spill from environment: THIN. Named in matte-quality; no
  method.
**Camera**

- T20 Perspective, scale and lens match: HELD.
  frameworks/perspective-scale-and-lens.md.
- T21 Lens distortion, vignette, chromatic aberration: THIN.
  blender/lens-and-finish-effects.md; no undistort-comp-redistort method.
- T22 Depth of field, defocus, bokeh match: THIN.
  blender/lens-and-finish-effects.md; no match-to-plate method.
- T23 Motion blur and shutter match: THIN.
  motion-design/principles-as-numbers.md; no shutter-angle matching.
**Image**

- T24 Grain, noise and sharpness match: HELD.
  frameworks/grain-sharpness-and-colour-match.md.
- T25 Black-level, haze and atmosphere match: THIN.
  grain-sharpness-and-colour-match.md; haze and Gulf dust not treated.
- T26 Phone footage and rolling-shutter issues: THIN.
  frameworks/crop-arithmetic-phone-footage.md; no rolling-shutter fix method.
### Tracking

**Track**

- T27 2D point and planar tracking: HELD. playbooks/track-and-attach.md,
  blender/tracking-and-stabilisation.md.
- T28 3D camera solve and match-move: THIN.
  blender/tracking-and-stabilisation.md; no solve-quality or lens-calibration
  method.
- T29 Stabilise, smooth and re-apply motion: HELD.
  blender/tracking-and-stabilisation.md, motion-design/tracking-and-repair.md.
- T30 Attaching graphics and screens to surfaces: HELD.
  playbooks/track-and-attach.md, playbooks/graphics-over-film.md.
- T31 Screen replacement: THIN. track-and-attach.md; no reflection and bezel
  recipe.
- T32 Object and face tracking for beauty or masking: MISSING. No file.
### Repair

**Clean-up**

- T33 Removal: wires, rigs, logos, people: HELD.
  playbooks/clean-up-and-remove.md.
- T34 Clean plates and temporal fill: THIN. clean-up-and-remove.md; no
  clean-plate capture brief or temporal-fill method.
- T35 Inpainting and generative fill: THIN.
  playbooks/repair-generated-faults.md; no model comparison, no licence list.
- T36 Dust, scratches, flicker, banding repair: THIN.
  playbooks/repair-generated-faults.md; flicker only.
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
- T44 Product from photogrammetry or splats: THIN. blender pack names splats
  once; no capture-to-comp method.
- T45 Landmarks, likeness and the dead: HELD.
  frameworks/landmarks-and-the-dead.md.
- T46 Beauty work and face or body retouch on film: MISSING. No file.
### Effects

**Elements**

- T47 Action effects and the hit frame: HELD.
  playbooks/action-effects-and-the-hit-frame.md.
- T48 Smoke, fire, dust, water elements: THIN.
  action-effects-and-the-hit-frame.md; no element-library method or licence
  list.
- T49 Particles, sparks, ambient dust: THIN.
  motion-design/depth-and-richness.md; no particle-comp recipes.
- T50 Volumetrics, god rays, haze: THIN. blender/lens-and-finish-effects.md;
  thin.
- T51 Sky replacement and set extension: MISSING. No file.
- T52 Matte painting and 2.5D projection: MISSING. No file.
- T53 Digital crowds and duplication: THIN. media-generation people-and-crowds
  notes; no comp method.
- T54 Licensed element libraries and logs: HELD.
  frameworks/licensed-element-log.md.
- T55 Glow, bloom, lens flare and screen effects: THIN.
  blender/lens-and-finish-effects.md.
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

- T70 Nuke node graph, scripting, gizmos: MISSING. Hand-off only; no Nuke node
  reference or Python.
- T71 Fusion node tools in Resolve free: MISSING. Named; no tool reference.
- T72 Blender compositor (nodes, passes, Cryptomatte): HELD.
  blender/compositor-nodes-*.md (5 files), compositor-keying-masks.md.
- T73 After Effects layers, precomps, expressions: THIN.
  motion-design/tool-lottie-rive.md side; hand-off playbook only.
- T74 Natron and open node compositors: MISSING. No file.
**Open**

- T75 FFmpeg filters for matte and overlay (alphamerge, blend): THIN.
  compositor/tools.md "FFmpeg filters"; no option-level reference.
- T76 OpenCV and Python for tracking, inpainting, measures: MISSING. No file.
- T77 ComfyUI and open image models for repair: MISSING. Named in passing; no
  workflow.
- T78 Frame measures: matte edge, flicker, colour distance: HELD.
  compositor/tools.md "Measures from frames".
### Choosing the approach

**Fit to the brief**

- T79 Composite, regenerate or reshoot decision: HELD.
  playbooks/when-not-to-composite.md, who-does-the-work framework.
- T80 Matte method fit (key, roto, AI, regenerate): THIN.
  frameworks/matte-quality.md; no choice rule by subject.
- T81 Alternatives rejected recorded in the pass: THIN.
  templates/composite-pass.md.
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- Blender compositor, Motion Tracking and Cryptomatte: in LEDGER 4bv;
-  taught yes (five compositor node files, tracking, three-d handoffs).
- FFmpeg filters (alphamerge, overlay, blend, colorkey, chromakey,
-  minterpolate): open, in LEDGER; taught partly (one tools.md section
-  and the motion-design assembly file).
- DaVinci Resolve free (Fusion page): in LEDGER as reserve; not
-  taught.
- Natron (open, GPL) node compositor: open; not taught.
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
