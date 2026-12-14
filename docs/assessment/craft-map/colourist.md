# Craft map: Colourist

Unit M4, brief docs/briefs/u-craft-map.md. Role: grades every film and
still set for UAE brands, keeps brand colour true, delivers masters
per platform. The agency's engines are Blender's colour management and
FFmpeg, with Resolve free in reserve (LEDGER 4bv), and the agent works
from numbers and scopes rather than a calibrated eye. Packs read:
colourist plus the shared packs its agent.md lists (blender,
compliance, document-shapes, ecommerce, measurement, media-generation,
out-of-home, platform-specs, taste, uae-market, video-editing,
video-production). Held means a file teaches it, not that it meets the
bar of LEDGER 4gt.

## Counts

- Topics: 76. Held: 39. Thin: 31. Missing: 6.
- Held = a pack file teaches it to working depth. Thin = a file
  touches it but lacks the named depth. Missing = no file.

## Sources the map is built from

- Color Correction Handbook (Van Hurkman) and Color and Mastering for
-  Digital Cinema (Poynton and Kennel): vision, scopes, pipelines.
- Digital Video and HD (Poynton): transfer functions, chroma, range.
- Blackmagic DaVinci Resolve reference manual (colour, scopes, colour
-  management, HDR chapters) and Resolve certification training
-  outlines: contents as topic lists.
- ACES documentation (Academy), OpenColorIO documentation, ASC CDL
-  specification, ITU-R BT.709, BT.2020, BT.2100, SMPTE ST 2084.
- Dolby Vision and HDR10 mastering guides; Netflix colour and HDR
-  delivery requirements; DCI digital cinema specification.
- Blender manual: Color Management, View Transforms, Compositing.
- FFmpeg documentation: colour filters (colorspace, zscale, lut3d).
- Senior colourist job descriptions at post houses and agencies.
- Cannes Lions Film Craft and colour-grading award criteria.

## Craft tree and status

### Foundations

**Perception**

- T01 Adaptation, surround and simultaneous contrast: THIN.
  video-editing/colour-theory.md touches; no surround-and-adaptation rules for
  phone against cinema viewing.
- T02 Colour harmony from a brand palette: HELD.
  colourist/playbooks/build-a-look.md, video-editing/colour-theory.md.
- T03 Skin tone and the skin line on the vectorscope: HELD.
  colourist/frameworks/skin-tone-range.md, playbooks/skin-and-dress.md.
- T04 Memory colours (sky, foliage, sand, skin): MISSING. Not taught as a list
  with target ranges.
**Science**

- T05 Colour temperature, CRI and illuminants: THIN. video-production/light.md
  (mixed light); no illuminant, CRI or tint maths.
- T06 Transfer functions and gamma: HELD.
  colourist/frameworks/colour-pipeline.md, hdr-and-wide-gamut.md.
- T07 Gamuts and primaries (709, P3, 2020): HELD.
  colourist/frameworks/hdr-and-wide-gamut.md, blender/compositor-nodes-color.md.
- T08 Bit depth, banding, dither: HELD.
  video-editing/colour-scopes-and-transforms.md,
  colourist/frameworks/generated-footage-faults.md.
- T09 Chroma subsampling and codec effects: THIN.
  video-production/capture-fundamentals.md; no grading consequence rules (keys,
  text edges).
### Pipeline

**Management**

- T10 Scene-referred against display-referred: HELD.
  colourist/frameworks/colour-pipeline.md.
- T11 ACES: IDT, RRT/ODT, ACEScct, ACEScg: THIN. blender/colour-ocio-aces.md,
  compositor/frameworks/cinema-delivery-exr-acescg.md; no ACES
  transform-by-transform reference for grading.
- T12 Resolve colour-managed and Wide Gamut modes: THIN.
  colourist/playbooks/resolve-node-finishing.md; no mode-by-mode setting
  reference.
- T13 OpenColorIO configs, Filmic and AgX: HELD. blender/colour-ocio-aces.md,
  encoding-and-colour-settings.md.
- T14 Camera log curves and input transforms: THIN. Named in
  colourist/sources.md; no table of S-Log, LogC, V-Log, C-Log, Apple Log by
  curve and gamut.
- T15 Colour-space transforms and tagging: THIN.
  playbooks/deliver-hdr-or-not.md; no tag-to-flag map per container.
- T16 Phone HLG, Dolby Vision and Apple Log: THIN.
  frameworks/hdr-and-wide-gamut.md (HLG phone clips),
  video-editing/colour-scopes-and-transforms.md; Dolby Vision metadata
  unexplained.
- T17 LUTs: 1D, 3D, cube, creative against technical: HELD.
  frameworks/cdl-and-lut-discipline.md, tool-fluency.md.
- T18 ASC CDL and cross-tool grade exchange: HELD.
  frameworks/cdl-and-lut-discipline.md.
- T19 Round-trip, conform, relink for grading: THIN.
  video-editing/conform-and-interchange.md; no grade-specific round-trip rules.
- T20 Grade-pass versioning and hand-off: HELD.
  playbooks/version-and-hand-off.md, templates/grade-pass.md.
### Technique

**Primary**

- T21 Lift, gamma, gain, offset, printer lights: THIN. Taught inside
  resolve-node-finishing.md and blender strip-reference; no operator-by-operator
  reference.
- T22 Contrast shaping, pivot, curves: THIN. blender/compositor-nodes-color.md;
  no tone-shaping method.
- T23 White balance, tint, mixed light: HELD.
  video-editing/colour-correction.md, playbooks/brief-the-shooter.md.
- T24 Saturation, vibrance, hue curves: THIN. video-editing/colour-theory.md; no
  hue-against-hue method by sector.
**Secondary**

- T25 Qualifiers, windows, tracking: HELD. playbooks/secondary-grading.md
  (engine limits stated).
- T26 Skin work without plastic: HELD. frameworks/skin-tone-range.md,
  playbooks/skin-and-dress.md.
- T27 Sky, foliage, desert sand control: THIN.
  playbooks/grade-to-the-real-place.md; no sky and sand recipes.
- T28 Product colour accuracy, brand colour match: HELD.
  playbooks/keep-the-product-true.md, brand-across-media.md.
- T29 Vignette, relight, dodge and burn: THIN.
  blender/lens-and-finish-effects.md; no relight method for grade.
- T30 Glow, halation, grain, film emulation: THIN.
  blender/lens-and-finish-effects.md, playbooks/build-a-look.md; no film-stock
  emulation reference.
**Matching**

- T31 Shot-to-shot balance: HELD. playbooks/match-shots.md.
- T32 Matching to a reference frame: HELD. playbooks/build-a-look.md,
  grade-to-the-real-place.md.
- T33 Day-for-night and time-of-day shifts: MISSING. No file.
- T34 Matching live action to CG and generated: HELD.
  playbooks/grade-generated-footage.md, frameworks/generated-footage-faults.md.
- T35 Consistency proof across a series: HELD. playbooks/prove-consistency.md.
### Look

**Design**

- T36 Building a look from brief and brand: HELD. playbooks/build-a-look.md.
- T37 Looks by sector: HELD. frameworks/looks-by-sector.md.
- T38 Film-stock and genre looks (bleach bypass, teal-orange): THIN.
  build-a-look.md; no catalogue of named looks with numbers.
- T39 Colour scripts and arcs across a film: MISSING. No file.
- T40 Grading to the real place (Gulf light, haze): HELD.
  playbooks/grade-to-the-real-place.md.
- T41 Arabic and bilingual on-screen colour: HELD.
  frameworks/arabic-and-bilingual.md.
- T42 Hook frame and cover-frame colour: HELD.
  playbooks/hook-and-cover-frame.md.
### Delivery

**HDR**

- T43 HDR10, HLG, Dolby Vision grading and trims: THIN.
  frameworks/hdr-and-wide-gamut.md, playbooks/deliver-hdr-or-not.md; no
  trim-pass method.
- T44 HDR to SDR conversion, tone mapping: THIN. hdr-and-wide-gamut.md, tools.md
  (tonemap, zscale); no operator comparison.
- T45 Peak nits and HDR on phones: THIN. hdr-and-wide-gamut.md; no per-device
  peak table.
**Masters**

- T46 Master files, spec and naming: HELD. frameworks/masters-and-spec.md.
- T47 Platform re-encoding and pre-compensation: HELD.
  frameworks/platform-re-encoding.md, playbooks/deliver-for-platforms.md.
- T48 Cinema: P3, DCP, projection: HELD. frameworks/cinema-and-hdr-finishing.md.
- T49 Broadcast legal range and gamut: THIN. colour-pipeline.md,
  blender/compositor-nodes-color.md; no broadcaster-specific limits table.
- T50 Out-of-home and LED wall colour: THIN. out-of-home/led-wall-test-card.md,
  film-delivery-playbook.md; no panel-gamut grading rules.
- T51 Print against screen colour: THIN. out-of-home/static-and-print-files.md;
  no CMYK proofing for stills.
### Tools

**Resolve**

- T52 Colour page nodes and trees: THIN. playbooks/resolve-node-finishing.md
  (139 lines); no manual-depth reference.
- T53 Fusion and Fairlight touchpoints: MISSING. No file.
- T54 Scopes: waveform, parade, vectorscope, CIE: HELD.
  frameworks/reading-scopes.md.
- T55 Resolve Studio tools (Magic Mask, noise reduction): THIN.
  resolve-node-finishing.md; Studio is deferred (LEDGER 4bv).
**Open**

- T56 FFmpeg colour filters: THIN. colourist/tools.md names zscale, lut3d,
  signalstats; no filter-option reference.
- T57 Blender compositor and colour management: HELD.
  blender/compositor-nodes-color.md, colour-ocio-aces.md.
- T58 OpenColorIO tools and LUT authoring: THIN. blender/colour-ocio-aces.md; no
  ociobakelut or config-authoring steps.
- T59 Python, OpenImageIO, numpy for colour QC: MISSING. No file.
- T60 Natron, Krita, other open colour tools: MISSING. No file.
- T61 Measurement in code (signalstats, vectorscope filter): THIN.
  colourist/tools.md; no measured-tolerance script.
### Calibration

**Viewing**

- T62 Monitor calibration and viewing room: HELD.
  playbooks/calibration-and-viewing.md.
- T63 Display probes and profiling: THIN. calibration-and-viewing.md; a model
  has no probe, so mostly rules.
- T64 Judging on phone screens: THIN. playbooks/calibration-and-viewing.md; no
  brightness-mode rules.
- T65 Blind judgement by numbers and scopes: HELD.
  frameworks/measures-and-tolerances.md, reading-scopes.md.
### Process

**Client**

- T66 Client review sessions and notes: HELD.
  playbooks/client-review-session.md.
- T67 Rework after refusal: HELD. playbooks/rework-after-refusal.md.
- T68 Briefing the shooter for gradeable footage: HELD.
  playbooks/brief-the-shooter.md.
- T69 Variants and same-day turnaround: HELD.
  playbooks/variants-and-same-day.md.
**Quality**

- T70 Technical QC of the grade: HELD. checklists/pre-handoff.md,
  review-check.md.
- T71 Contrast of text over colour: THIN. video-editing/colour-theory.md,
  out-of-home/type-and-contrast.md; no contrast-ratio test for film.
- T72 Grading AI footage faults: HELD. frameworks/generated-footage-faults.md,
  playbooks/grade-generated-footage.md.
- T73 Look sheets and LUT records: HELD. templates/grade-pass.md,
  frameworks/cdl-and-lut-discipline.md.
### Choosing the approach

**Fit to the brief**

- T74 Look fit to the brief and sector: HELD. playbooks/build-a-look.md,
  frameworks/looks-by-sector.md.
- T75 Engine route and HDR-or-not choice: HELD. frameworks/two-engines.md,
  playbooks/deliver-hdr-or-not.md.
- T76 Alternatives rejected recorded in the grade pass: THIN.
  templates/grade-pass.md; look rationale only.
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- DaVinci Resolve free edition: in LEDGER 4bv as a reserve; Studio
-  deferred, needs the owner; taught partly (one 139-line playbook; the
-  colour page, nodes, Resolve colour management and HDR tool pages are
-  not at manual depth).
- Blender colour management and compositor: in LEDGER 4bv; taught yes
-  (blender/colour-ocio-aces.md and compositor node references).
- FFmpeg colour filters and signalstats: open, in LEDGER; taught
-  partly (named in tools.md, no option-level reference).
- OpenColorIO command-line tools (ociobakelut, ociocheck): open; not
-  taught.
- OpenImageIO (oiiotool, iinfo) and numpy for frame measures: open;
-  not taught.
- ACES reference config and transforms: open; taught partly.
- Natron, Krita, GIMP for stills: open; not taught.
- Calibration probes and reference monitors (Calman, LightSpace,
-  display probes): paid hardware or software; needs the owner; the
-  pack treats viewing by numbers instead.
- Baselight, Resolve Studio panels, Dolby Vision tools: paid; needs
-  the owner.

## Gaps ranked by UAE demand

1. Colour-pipeline reference: camera curve table, ACES by transform, Resolve
   colour-management modes, tag and flag map, Dolby Vision and trims, tone-map
   operators (T11, T12, T14, T15, T16, T43, T44): about 12 topics, files
   frameworks/camera-curves.md, aces-transforms.md, hdr-trims-and-tonemap.md,
   container-tags.md.
2. Open-tool depth: FFmpeg colour filters, OCIO tools, OpenImageIO and Python
   measures, Natron, measurement in code (T56, T58, T59, T60, T61):
   playbooks/measure-in-code.md and a colour part of a skills/ffmpeg pack.
3. Technique recipes: memory colours, sky and sand, day-for-night, colour
   scripts, film-look catalogue, glow and grain, relight, primaries and curves
   (T04, T27, T33, T39, T38, T30, T29, T21, T22, T24): frameworks/
   memory-colours.md, playbooks/day-for-night.md, looks-catalogue.md.
4. Delivery edges: broadcaster limits, LED and print colour, phone peak table,
   text contrast, chroma and illuminant maths (T49, T50, T51, T45, T71, T09,
   T05): frameworks/delivery-limits.md.
5. Resolve manual depth: colour page, Fusion, Fairlight (T52, T53, T55).
