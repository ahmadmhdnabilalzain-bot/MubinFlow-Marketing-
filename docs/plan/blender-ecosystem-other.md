# Blender ecosystem register: packages, tools, assets, notes-only

Survey of 2026-12-21 by W-BLENDER-SURVEY. Companion to
[blender-ecosystem.md](blender-ecosystem.md). Part 1 lists items that
may be adopted (MIT, Apache-2.0, BSD, GPL, CC0). Part 2 lists items that
are noted only, with the reason. Licences were read from the page named,
the platform index, PyPI or the GitHub search listing (marked). A GitHub
licence file was not opened for the repositories marked "search listing":
open it before any adoption (repos-b4.md, "Install and pin").

## Part 1: adoptable

### S01 faster-whisper
- URL: https://pypi.org/project/faster-whisper/
- Licence: MIT (PyPI).
- Versions: Python 3.9+; no Blender needed. Size: 1092 KB wheel (model files are
  separate, not read). Updated: 2025-10-31 (1.2.1).
- Headless: Yes: pure Python, runs without Blender.
- Adds: Local speech-to-text with word and segment times. The pack names no
  transcription step: it says captions come from a timed transcript made
  outside. This is that step, with no upload. Arabic accuracy on UAE voice-overs
  is untested here and must be measured first.
- Gains: film editor, sound designer, arabic editor. Area: captions and type.

### S02 pysubs2
- URL: https://pypi.org/project/pysubs2/
- Licence: MIT (PyPI).
- Versions: Python 3.12+. Size: 1120 KB wheel. Updated: 2026-10-30 (1.9.1).
- Headless: Yes: pure Python.
- Adds: Library for editing subtitle files; turns segment times into SRT and
  styled files for the FFmpeg burn the pack already uses.
- Gains: film editor, arabic editor. Area: captions and type.

### S03 OpenTimelineIO (Python and Blender built-in)
- URL: https://github.com/AcademySoftwareFoundation/OpenTimelineIO
- Licence: Apache-2.0 (GitHub and PyPI).
- Versions: PyPI 0.18.1, Python 3.9+; Blender 5.3 imports and exports .otio
  (manual: video_editing/interchange/opentimelineio). Size: 2853 KB wheel.
  Updated: PyPI 2025-11-09; repo push 2026-12-18.
- Headless: Built-in operators bpy.ops.wm.otio_import and otio_export are listed
  in the 5.3 API; run them in a script and check.
- Adds: Edit hand-off in a standard format: clip timing, tracks, mute and lock
  states. Not named anywhere in skills/blender.
- Gains: film editor, project manager. Area: cutting.

### S04 Built-in SRT export (sequencer.export_subtitles)
- URL: https://docs.blender.org/api/current/bpy.ops.sequencer.html
- Licence: Part of Blender (GPL-3.0); API text not quoted.
- Versions: Listed in the Blender 5.3 API. Size: n/a. Updated: n/a.
- Headless: An operator with a file path; test that it runs without a window.
- Adds: "Export .srt file containing text strips": caption strips leave as a
  caption file with no add-on. Not in the pack.
- Gains: film editor, arabic editor. Area: captions and type.

### S05 bpy on PyPI (already in use)
- URL: https://pypi.org/project/bpy/
- Licence: GPL-3.0 (PyPI).
- Versions: 5.3.1 needs Python 3.13. Size: up to 417 MB per wheel. Updated:
  2026-12-08 (5.3.1).
- Headless: Yes: it is the headless route.
- Adds: Not a gap: engines/blender-image pins bpy 5.3.0. Note that 5.3.1 is out;
  bump after the scene kit passes.
- Gains: operations. Area: render and speed.

### S06 fake-bpy-module
- URL: https://github.com/nutti/fake-bpy-module
- Licence: MIT (GitHub).
- Versions: Python 3.8+; builds per Blender version. Size: 1106 KB (PyPI).
  Updated: PyPI 2026-12-20; repo push 2026-12-19.
- Headless: Yes: it is type stubs, not Blender.
- Adds: Stubs so a checker can read the pack scripts for bpy name and type
  errors without installing Blender. Fits tools/, not the product.
- Gains: build workers, reviewers. Area: render and speed.

### S07 Flamenco
- URL: https://flamenco.blender.org/
- Licence: GPL-3.0 (its site).
- Versions: v3; Go and SQLite; job types in JavaScript. Size: not read. Updated:
  "in active development" (site).
- Headless: Yes: workers run Blender in the background.
- Adds: Blender's own self-hosted render manager. The pack mentions it in
  render-engines-and-cost.md but gives no job-type or storage guidance. Running
  it is a spend decision for the owner.
- Gains: operations. Area: render and speed.

### S08 Poly Haven (site and API)
- URL: https://polyhaven.com/license
- Licence: CC0 (licence page); API terms at https://polyhaven.com/our-api.
- Versions: Any Blender; extension library "Poly Haven Lite" needs 5.3+. Size:
  1005 HDRIs, 877 textures, 522 models (API, 2026-12-21). Updated: API page
  dated 2026-07-18.
- Headless: Yes: plain HTTPS downloads from api.polyhaven.com.
- Adds: Already listed as a free library in repos-and-add-ons.md. New: the API
  terms (send a descriptive User-Agent, show the source if a live product builds
  on the API) and the list of photo-studio HDRIs for product films.
- Gains: 3D product, logo designer, generation specialist. Area: assets,
  environments.

### S09 ambientCG (site and API)
- URL: https://docs.ambientcg.com/license/
- Licence: CC0 (licence page).
- Versions: Any Blender; extension library "ambientCG Lite" needs 5.3+. Size:
  2072 materials, 440 HDRIs, 2970 3D models, 127 decals (API, 2026-12-21).
  Updated: n/a.
- Headless: Yes: plain HTTPS downloads and a JSON API.
- Adds: Already listed. New: the JSON API for scripted search and download,
  decals and atlases, and the credit line it offers.
- Gains: 3D product, compositor. Area: assets.

### S10 CC0 node and asset libraries (extensions)
- URL: https://extensions.blender.org/asset-libraries/charge/
- Licence: CC0-1.0 (extension index).
- Versions: Blender 5.3.0+ (remote asset libraries). Size: remote libraries.
  Updated: version 1.0.0 each.
- Headless: Not stated; libraries load in the asset browser. Fetch files by
  script instead.
- Adds: Charge Open Movie Library (hard-surface objects, materials, FX and
  geometry nodes); Bradley Node Presets (motion graphics and VFX node systems);
  Cartesian Caramel's Everyday Nodes (geometry node groups); rileyb3d Models
  (136 interiors and details); Cube Diorama. Index:
  https://extensions.blender.org/asset-libraries/
- Gains: compositor, 3D product. Area: assets, motion graphics.

### S11 mediaforge-mcp
- URL: https://github.com/ymorningstar/mediaforge-mcp
- Licence: MIT (search listing).
- Versions: no Blender needed; compiles a JSON scene to Three.js or a bpy
  script. Size: small, not read. Updated: push 2026-12-16 (1 star).
- Headless: Yes: a stdio tool, no Blender needed for captions and loudness.
- Adds: A worked method for Arabic captions that render correctly: SRT kept in
  logical order, ASS with Encoding=178 and \an2\q2, shaping left to libass,
  two-pass EBU R128 loudnorm with the measured numbers fed back. Young and
  unproven: take the method, not the code.
- Gains: arabic editor, sound designer, film editor. Area: captions and type,
  sound.

### S12 blender-editable-timeline
- URL: https://github.com/CatsMansion/blender-editable-timeline
- Licence: MIT (README and search listing).
- Versions: Blender 5.x. Size: small, not read. Updated: push 2026-10-24.
- Headless: Yes: relayout_channels.py runs with blender --background
  --factory-startup (README).
- Adds: Six silent sequencer traps stated with fixes: channel reassignment
  shifts ranges; TextStrip.color takes four floats and ColorStrip.color three;
  transform offsets are pixels with a negative y factor; the sequencer scene
  must be set or the editor shows blank; the default view transform can
  double-grade graded footage; save_version tops out at 32. Each must be
  re-proved on 5.3.1 before use.
- Gains: film editor. Area: cutting.

### S13 armature
- URL: https://github.com/mcp-tool-shop-org/armature
- Licence: MIT (README and search listing).
- Versions: headless Blender, Python. Size: not read. Updated: push 2026-12-21.
- Headless: Yes: it stages and renders a control sequence headless.
- Adds: Stages a character mesh in Blender and renders per-frame control footage
  a video model must follow. Only useful if one of the two video models of
  ledger 4pa accepts control input; unproven.
- Gains: generation specialist. Area: 3D product, generation.

### S14 pyloudnorm
- URL: https://github.com/csteinmetz1/pyloudnorm
- Licence: MIT (search listing).
- Versions: Python. Size: 13 KB (PyPI). Updated: push 2026-01-04.
- Headless: Yes: pure Python.
- Adds: ITU-R BS.1770 loudness meter in Python, a measurement route that needs
  no ffmpeg filter graph.
- Gains: sound designer. Area: sound.

### S15 glTF-Transform
- URL: https://github.com/donmccurdy/glTF-Transform
- Licence: MIT (search listing).
- Versions: Node.js CLI and SDK. Size: not read. Updated: push 2026-12-18.
- Headless: Yes: command line.
- Adds: Compress and optimise a glTF for the website hero scene.
  website-product-hero-scene.md already names Draco and meshopt; this is the
  tool to run them.
- Gains: web developer. Area: 3D product and logo.

### S16 OpenColorIO-Config-ACES
- URL: https://github.com/AcademySoftwareFoundation/OpenColorIO-Config-ACES
- Licence: BSD-3-Clause (search listing).
- Versions: OCIO configs. Size: not read. Updated: push 2026-10-27.
- Headless: Yes: config files.
- Adds: Reference ACES configs to check colour-ocio-aces.md against when naming
  spaces; the product keeps Blender's own config.
- Gains: colourist. Area: colour.

### S17 Blender geometry-node catalogue (built in)
- URL: https://docs.blender.org/api/current/bpy.types.GeometryNode.html
- Licence: Part of Blender (GPL-3.0); manual text is CC-BY-SA, not adoptable.
- Versions: Blender 5.3 API lists 291 GeometryNode types. Size: n/a. Updated:
  n/a.
- Headless: Yes: nodes are added by script.
- Adds: 242 of 291 node types are not named in skills/blender, among them Sample
  Sound Frequencies (audio-reactive geometry with no add-on), Menu Switch,
  Foreach Geometry Element, Mesh Boolean, String Join and the grid and volume
  nodes. Name list from bpy.types; sockets must be measured on the installed
  version.
- Gains: compositor, 3D product, logo designer. Area: motion graphics.

### S18 rust-blender-mcp
- URL: https://github.com/EL4CTEO/rust-blender-mcp
- Licence: Apache-2.0 (search listing).
- Versions: Blender 4.2+. Size: not read. Updated: push 2026-12-18.
- Headless: Works with a Blender session; headless use not stated.
- Adds: 21 typed tools, batches of up to 200, background renders with progress.
  Our agents run job scripts, not a live session: study.
- Gains: build workers. Area: render and speed.

## Part 2: noted only

### LILDOUBLE/blender-ai-cut
- URL: https://github.com/LILDOUBLE/blender-ai-cut
- Licence: no licence.
- Why not adopted: Whisper and local models in the Blender 5.0+ sequencer. No
  licence means all rights reserved: study the idea only.

### lugasrmdhn/blender-video-editing and blender-pipeline-automation
- URL: https://github.com/lugasrmdhn/blender-video-editing
- Licence: no licence.
- Why not adopted: Sequencer edits from Python and headless CLI flags for 5.3,
  both without a licence file. Idea only.

### anomalyco/baku
- URL: https://github.com/anomalyco/baku
- Licence: NOASSERTION (listing).
- Why not adopted: Warm headless Blender daemon with its own confined language
  and rollback. Licence unclear: do not adopt.

### flou-ainan/Legendaria
- URL: https://github.com/flou-ainan/Legendaria
- Licence: MIT; its Blender add-on GPL-3.0.
- Why not adopted: README says early development, nothing to install yet.
  Revisit for word-by-word captions.

### ieasybooks/tafrigh
- URL: https://github.com/ieasybooks/tafrigh
- Licence: MIT (listing).
- Why not adopted: Arabic transcripts to SRT and VTT. The README marks this
  repository archived and points to its maintained successor: read that one
  before any use.

### ahujasid/mcp-for-blender
- URL: https://github.com/ahujasid/mcp-for-blender
- Licence: GPL-3.0 (listing).
- Why not adopted: Already study-only in repos-b4.md [S834]. Not repeated.

### sixtysevenlf/dsh-blender-plugin
- URL: https://github.com/sixtysevenlf/dsh-blender-plugin
- Licence: BSD-3-Clause.
- Why not adopted: Bound to another vendor's agent harness and a live GUI
  session. Reject.

### scenario-labs/blender-plugin
- URL: https://github.com/scenario-labs/blender-plugin
- Licence: GPL-3.0 (listing).
- Why not adopted: Calls an outside paid generation service. Reject: no paid
  calls and pictures only from the model of ledger 4pc.

### LogicReinc/BlendFarm
- URL: https://github.com/LogicReinc/BlendFarm
- Licence: GPL-3.0 (listing).
- Why not adopted: Network renderer, last push 2025-02-02. Stale: Flamenco is
  the maintained route.

### nytimes/rd-blender-docker
- URL: https://github.com/nytimes/rd-blender-docker
- Licence: Apache-2.0 (listing).
- Why not adopted: Headless Docker images, last push 2022-12-29. Stale: our
  engines/blender-image already builds from bpy.

### ffmpeg-normalize
- URL: https://github.com/slhck/ffmpeg-normalize
- Licence: NOASSERTION (listing).
- Why not adopted: Loudness normalisation wrapper. Licence unclear; ffmpeg
  loudnorm is already in the ffmpeg pack.

### Arabic fonts (Noto, IBM Plex, Cairo families)
- URL: https://fonts.google.com/
- Licence: SIL Open Font Licence (not read here).
- Why not adopted: OFL is outside the adoptable list. Font choice belongs to the
  arabic editor and the owner, not this survey.

### Blender manual text
- URL: https://docs.blender.org/manual/en/latest/copyright.html
- Licence: CC-BY-SA 4.0 (read).
- Why not adopted: Share-alike: do not copy passages into the pack. Read it,
  rewrite in our words, measure values on the installed build.

### Freesound sounds
- URL: https://freesound.org/
- Licence: mixed per sound (not read).
- Why not adopted: Use only sounds marked CC0 or CC-BY; refuse every other tag.

### BlenderKit
- URL: https://www.blenderkit.com/
- Licence: free and paid, mixed (page read).
- Why not adopted: Marketplace of 150,000+ models and materials. Per-asset
  licence needed: not adoptable by default.

### Blender Studio films, characters and demo files
- URL: https://studio.blender.org/films/
- Licence: not read.
- Why not adopted: Open-movie production files are offered; the licence page and
  the demo-files page (403, sign-in wall) were not seen. Only the Charge library
  (CC0, S10) is cleared.

### Paid add-ons (what they do, from general knowledge, not read)
- URL: https://superhivemarket.com/ (403 here, not seen)
- Licence: paid, not read.
- Why not adopted: Scatter and Graswald (scattering and plants), Auto-Rig Pro
  (rigging), Hard Ops and Boxcutter (hard-surface modelling), Photographer
  (camera and light exposure units), Blosm Pro (map import,
  repos-and-add-ons.md). No purchase in this unit.
