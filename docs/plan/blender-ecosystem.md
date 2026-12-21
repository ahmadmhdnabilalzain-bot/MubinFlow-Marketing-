# Blender ecosystem: gap map and adoption list

Survey of 2026-12-21 (W-BLENDER-SURVEY). Question: what exists in the Blender
world that skills/blender lacks, above all for the film editor, compositor,
colourist, sound designer and generation specialist finishing social videos, and
for the website and logo 3D work. Public pages only; nothing installed, run or
adopted.

Registers with URL, licence, versions, headless status, size and last update for
every item: [add-ons](blender-ecosystem-addons.md) (R01 to R30) and [everything
else](blender-ecosystem-other.md) (S01 to S18, plus noted-only items). Keys such
as R01 and S11 are used below.

## Result in five lines

- The pack is deep on the engine: all 90 named compositor nodes bar the custom
  group appear, strip types and the sequencer scene are covered, and the engine
  route (bpy pinned in engines/blender-image) is sound.
- The ecosystem gaps are in the work around the engine: timed captions, edit
  hand-off, reframing a scene for several ratios, audio-reactive and kinetic
  motion, and render speed on one machine.
- The largest knowledge hole is geometry nodes: 242 of the 291 node types in the
  5.3 API are not named in the pack (S17).
- Almost every add-on found is interactive (panels and menus). The ones worth
  keeping are those whose method a script can repeat; each needs a headless test
  on 5.3.1 before use.
- No paid call, install or purchase was made. Licences outside GPL, MIT, BSD,
  Apache, CC0 and CC-BY are noted only.

## How the survey was done and what it cannot say

- Read: the extensions platform index (1,799 entries) and about 60 extension
  pages; the 5.3 manual and API pages for the sequencer, interchange and node
  types; GitHub search listings and READMEs for about 25 repositories; PyPI
  records; Poly Haven and ambientCG licence and API pages.
- Not done: no add-on was downloaded or run (the sandbox refused bulk archive
  downloads and the brief says public pages only), so every "Headless" is the
  page's word or "not stated". No Blender is available to the survey.
- GitHub star counts, push dates and licence names come from the search listing;
  open the LICENSE file before adopting (repos-b4.md, "Install and pin").
- The Blender manual is CC-BY-SA 4.0, which is not adoptable: read it, write our
  own words, measure values on the installed build.

## Gap map against skills/blender

Each area: what the pack holds, what is missing, and which items fill it.

### Cutting
- Have: vse-cutting.md, strip-reference.md for every strip type, proxies and
  sync, retiming, sequencer scene, a Resolve comparison, and the engine's
  refused list.
- Missing: an edit hand-off format (the 5.3 .otio import and export); the silent
  sequencer traps a script meets (channel renumbering, colour and offset units,
  a blank editor, the default view transform); reframing a 16:9 scene into 9:16,
  4:5 and 1:1 with lens re-fit (ledger 4df asks for one piece for every
  platform).
- Fill with: S03, S12, R01. R18 and R29 are method only.

### Captions and type
- Have: arabic-and-uae.md and playbook-creator.md: captions are made outside
  Blender from a timed transcript and burned with ASS in FFmpeg;
  three-d-arabic-text.md; text strip fields in strip-reference.
- Missing: the source of that timed transcript (no transcription step is named
  in skills/blender; the repository holds none); caption file out of Blender
  (built-in SRT export); native caption layers a client can edit; a worked
  Arabic shaping method for libass.
- Fill with: S01, S02, S04, S11, R19, R20 (optional), R27 (test).

### Motion graphics
- Have: b4-abstract-loops.md, b4-playbook-loop.md (BPM arithmetic, three audio
  bands), b4-logo-and-type-3d.md, three-d-geometry-nodes.md with a scatter and a
  bars script.
- Missing: a geometry-node catalogue (242 of 291 types unnamed, including Sample
  Sound Frequencies for audio-reactive geometry), entrance, exit and loop
  presets with staggers, camera-move presets, a library of ready node groups.
- Fill with: S17, R02, R21, R22, S10, R07.

### Compositing
- Have: all compositor nodes with socket tables, keying and masks, passes and
  file output, three-d-compositor-handoffs.md, Cryptomatte.
- Missing: automatic pass and file-output set-up, naming and versioning of
  outputs, a way to turn a built node tree back into a version-pinned script,
  spline mask authoring (the engine refuses a local grade).
- Fill with: R23, R24, R07, R09. R25 study only.

### Colour
- Have: colour-ocio-aces.md, compositor-nodes-color.md, encoding settings, AgX
  and ACES handling, look tables.
- Missing: a .cube LUT round trip from a sequencer grade (the pack never names
  the format); chart-based calibration; a second look at the pack's space names
  against the reference ACES configs.
- Fill with: R05, R26, S16.

### Tracking
- Have: tracking-and-stabilisation.md; the engine refuses stabilising.
- Missing: automatic tracking and track checks that run from a script (clip
  operators normally need an editor area); lens-distortion maps out of a solve.
- Fill with: R10, R11, R12, R28. Each needs a temp-override test.

### Sound
- Have: sound-in-blender.md and the sound designer packs; graph.sound_to_samples
  in character-lipsync.md; BPM arithmetic.
- Missing: beat detection from an audio file into markers; a licence rule for
  free sound libraries (CC0 and CC-BY only); a Python loudness measure;
  audio-reactive nodes built in to 5.3.
- Fill with: R01, R06 (rule only), R22, S14, S17.

### 3D product and logo
- Have: b4-product-films.md, three-d-materials.md, lighting and camera, logo and
  type files, website-product-hero-scene.md.
- Missing: label and decal wrap on curved packaging; studio light presets and a
  list of studio HDRIs; handheld and shake presets for product moves; a command
  for compressing the web scene.
- Fill with: R08, R14, R15, R03, R04, S08, S15.

### Environments
- Have: city-*.md files, sky and atmosphere, flythrough camera.
- Missing: sky presets beyond the built-in node; light extraction from an HDRI.
- Fill with: R13, S08. The city add-ons found (for example TRZX Megacity,
  City_pro) are GPL but the pack already holds a method; leave them.

### Assets
- Have: repos-and-add-ons.md and repos-b4.md list Poly Haven and ambientCG.
- Missing: the Poly Haven API terms and the ambientCG JSON API for scripted
  fetches; the 5.3 remote asset libraries; CC0 node-group libraries; Blender
  Studio assets with cleared terms.
- Fill with: S08, S09, S10.

### Render and speed
- Have: render-engines-and-cost.md, cycles settings measured, frame-range
  splitting across machines, Flamenco named, bpy pinned at 5.3.0.
- Missing: several background instances on one GPU for EEVEE (1.3 to 2.4 times
  by one README); a queue and shared-folder farm; type stubs for offline script
  checks; bpy 5.3.1.
- Fill with: R16, R17, R30, S05, S06, S07.

## Ranked adoption list (top 25)

Ranked by value to a social-video finish, then by how cheaply it can be proved.
"Step" is the exact route. Types: pip package; pinned tool (install a pinned
release in a job profile, record tag, date and licence, run its smoke test,
never copy GPL code into our files); vendor (copy MIT or Apache files with their
header); asset download; knowledge only (a pack file written in our words).

1. Timed captions: local transcription plus subtitle writer [S01, S02]
   Step: pip: add faster-whisper and pysubs2 to the media job image, not the
   Blender image. Knowledge: a captions-in-blender file for the film editor that
   chains transcript, SRT, caption layers and the ASS burn. First proof:
   transcribe three UAE Arabic voice-overs and have the reader panel judge the
   words; do not claim accuracy before that.
   Linux pod: HEADLESS, CPU or GPU (faster-whisper uses CUDA if present; pysubs2
   CPU).

2. Built-in SRT export and .otio import and export [S04, S03]
   Step: Knowledge only: document bpy.ops.sequencer.export_subtitles and
   bpy.ops.wm.otio_import and otio_export in vse-cutting.md after a scripted run
   on 5.3.1 shows both work with no window. Add the pip opentimelineio
   (Apache-2.0) only if a timeline must be written outside Blender.
   Linux pod: HEADLESS (built-in operators; script test pending), CPU.

3. Social video kit: reframe, beat markers, loop doctor [R01]
   Step: Pinned tool: install 1.1.0 in a throwaway profile, run its reframe and
   render-all-formats on the turntable scene, check lens re-fit on a vertical
   frame. Knowledge: write the lens-shift and zoom method into
   three-d-lighting-camera.md in our own words. Serves ledger 4df.
   Linux pod: UI-ONLY until a script test proves otherwise; reframed renders
   then use the scene's GPU or CPU.

4. Sequencer traps and the channel re-layout script [S12]
   Step: Knowledge only first: re-prove each of the six traps on 5.3.1 and file
   the results in vse-cutting.md. Then vendor scripts/relayout_channels.py (MIT,
   keep its header) if the proof passes, with a test beside it.
   Linux pod: HEADLESS (script runs with blender --background), CPU.

5. Geometry-node catalogue from the API [S17]
   Step: Knowledge only: generate a node and socket reference for the nodes a
   film uses (audio sampling, menu switch, foreach element, string join, mesh
   boolean, curve primitives, grids) from bpy on the installed build, as
   compositor-nodes-*.md were made. Start with Sample Sound Frequencies for
   audio-reactive type and loops.
   Linux pod: HEADLESS (nodes added by script), CPU to build, GPU only if
   rendered.

6. Arabic caption and loudness method [S11]
   Step: Knowledge only: add the method (SRT in logical order, ASS style with
   Encoding=178, shaping left to libass, two-pass loudnorm) to arabic-and-uae.md
   after a free render proves a burned frame. The repository is young (one
   star): take no code.
   Linux pod: HEADLESS (ffmpeg and libass), CPU; transcription as item 1.

7. Poly Haven assets and API [S08]
   Step: Asset download: CC0. Fetch with a descriptive User-Agent; record asset
   ids in the job note; start with the studio HDRIs (89 ids on the list hold
   "studio", for example brown_photostudio_01 to 07, blue_photo_studio,
   white_studio_01 to 06) for product films.
   Linux pod: HEADLESS (HTTPS fetch), CPU.

8. ambientCG materials, HDRIs, decals [S09]
   Step: Asset download: CC0 through its JSON API; record asset ids; credit line
   optional.
   Linux pod: HEADLESS (HTTPS fetch), CPU.

9. Kinetic recipes, entrances, staggers, loops [R02]
   Step: Pinned tool for trial; knowledge: list the 13 stagger orders, 14
   easings and 25 loop kinds as a preset table for motion-design hand-offs,
   rewritten and measured. Needs Blender 5.0 or later.
   Linux pod: UI-ONLY panel until tested; recipes write data, so a script port
   may work. CPU to build.

10. Several background instances on one GPU [R16]
   Step: Knowledge only: describe the method in render-engines-and-cost.md and
   benchmark on the rented machine with one EEVEE film before any claim of
   speed. The GPL add-on itself is not needed.
   Linux pod: HEADLESS (background instances), GPU for EEVEE: needs a GL-capable
   GPU pod; CPU-only pods suit Cycles CPU only.

11. Node tree to Python [R07]
   Step: Pinned tool at authoring time: convert any node group we keep into a
   pinned script, then the script, not the .blend, enters the pack.
   Linux pod: AUTHORING TIME, not on the pod; operator, CPU.

12. Type stubs for pack scripts [S06]
   Step: pip dev dependency of tools/ (MIT): add a checker that imports the pack
   scripts against stubs for 5.3. Do not ship it in the product.
   Linux pod: DEV MACHINE only, not on the pod.

13. Flamenco job types and shared storage [S07]
   Step: Knowledge only now (render-engines-and-cost.md). Standing up a farm
   costs money: an owner decision, with a recommendation from the lead.
   Linux pod: HEADLESS workers on Linux; GPU for rendering; the farm is an owner
   decision.

14. Loop-perfect handheld [R03]
   Step: Pinned tool; trial on the product loop; keep our own turntable-loop
   script as the default.
   Linux pod: UI-ONLY until tested; CPU to set up, GPU to render.

15. Captured camera shake [R04]
   Step: Pinned tool at 0.5.1 (fixes the 5.0 driver change); trial on one
   product shot; judge by a viewer, not by the agent.
   Linux pod: UI-ONLY until tested (shakes are drivers, so scriptable); GPU to
   render.

16. LUT round trip [R05]
   Step: Pinned tool; run a scripted export of a known grade to .cube and back;
   compare against the engine's own look-table maths (the pack quotes PSNR
   figures).
   Linux pod: UI-ONLY operator until a script run passes; CPU.

17. Licence rule for free sound [R06]
   Step: Knowledge only: sound designer uses a Freesound result only when tagged
   CC0 or CC-BY, records name and author, refuses the rest. The add-on is not
   adopted.
   Linux pod: RULE only, nothing runs.

18. CC0 asset libraries for nodes and props [S10]
   Step: Asset download: Charge, Bradley Node Presets, Cartesian Caramel's
   Everyday Nodes (CC0, Blender 5.3 remote libraries); fetch files by script,
   not through the asset browser.
   Linux pod: HEADLESS (file fetch by script), CPU.

19. Label and decal wrap [R08]
   Step: Pinned tool; test on a curved bottle in three-d-materials.md terms.
   Linux pod: UI-ONLY until tested; CPU.

20. Spline masks for a local grade [R09]
   Step: Pinned tool; the engine refuses local grades, so this feeds the
   documented workaround pass. Prove a mask can be created by script.
   Linux pod: UI-ONLY for drawing; the mask result is data. CPU.

21. Tracking helpers [R10, R11, R12]
   Step: Pinned tools; each needs a temp-override test for background mode.
   cv_autotrack is a 31 to 54 MB install: weigh against the job.
   Linux pod: UI-ONLY clip operators until a temp-override test passes; CPU
   (OpenCV).

22. Sky presets [R13]
   Step: Pinned tool; built-in Sky Texture stays the default.
   Linux pod: HEADLESS likely (world nodes by script); test; CPU to build.

23. Studio light presets [R14, R15]
   Step: Pinned tools for trial; extract the light layouts as numbers into
   three-d-lighting-camera-choosing.md rather than depend on the UI.
   Linux pod: UI-ONLY until tested; take the light numbers instead. CPU.

24. Move bpy from 5.3.0 to 5.3.1 [S05]
   Step: Engine change by the lead: bump engines/blender-image after the scene
   kit and the free proofs pass; wheel is up to 417 MB.
   Linux pod: HEADLESS (the engine route), GPU for Cycles and EEVEE.

25. Control footage for video models [S13]
   Step: Study only, gated: adopt nothing until one of the two models of ledger
   4pa is shown to accept control input.
   Linux pod: GATED, not on the pod.

## Pod and licence check (RunPod, headless Linux)

- Owner confirmed Blender runs headless on the RunPod machine through
  packages/edit-remote/src/runpod.ts. Each pick above carries a "Linux pod"
  line: HEADLESS means no UI needed, UI-ONLY means a panel or menu add-on that
  must pass a script test first. Nothing was run, so HEADLESS is by design of
  the tool, not by proof.
- Picks that must not go on the pod as UI add-ons: 3, 9, 14, 15, 16, 19, 20, 21,
  23. Use their method as data or scripts, or drop them.
- GPU needed: EEVEE renders (item 10) and all Cycles or EEVEE final renders
  (24). Everything else is CPU or optional GPU.
- Licence: none of the 25 forbids commercial use. GPL items are copyleft (use as
  a tool, copy no code); MIT, Apache and CC0 items may be vendored. The only
  commercial-use blockers are noted-only: Freesound sounds not tagged CC0 or
  CC-BY (including non-commercial tags), unread BlenderKit and Blender Studio
  terms, no-licence repos.

## Biggest gaps

- Geometry nodes: no catalogue; 242 of 291 types unnamed (S17).
- Captions: no transcript source and no caption layer inside the film file (S01,
  S02, S04).
- Scene reframing and beat detection for the one-piece-many-ratios rule (R01).
- Edit hand-off: .otio is built in and unmentioned (S03).
- Render speed on one GPU, and the silent sequencer traps (R16, S12).

## Cautions

- Interactive operators fail in background mode when they need an editor area.
  Tracking, clip and sequencer operators are the usual cases; python-headless.md
  already names temp_override.
- GPL add-ons are used as tools; their code is not copied into our files
  (repos-b4.md rule). A rendered film is ours either way.
- Platform safe-area numbers belong to platform-specs, not to any add-on.
- No market claim is made. Arabic items are for Arabic as used in the UAE;
  Persian type (R27) is tested only for its Arabic shaping.
- Every adoption passes: licence file read, pinned release, smoke test on 5.3.1,
  a free proof filed with the work, a line in repos-b4.md.
