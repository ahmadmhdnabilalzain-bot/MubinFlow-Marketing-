# Blender ecosystem register: add-ons from the extensions platform

Survey of 2026-12-21 by W-BLENDER-SURVEY. Read with
[blender-ecosystem.md](blender-ecosystem.md), which holds the gap map and
the ranked list. Every entry here is licence-cleared (GPL family, read from
the platform's own index). Nothing was installed or run: no Blender is
available to the survey, so "Headless" says what the page states and
otherwise "not stated" means test first. Dates are the latest version date
on the extension page.

The platform index held 1,799 entries (1,483 add-ons, 308 themes, 8 asset
libraries); 1,602 carry GPL-3.0-or-later, 184 GPL-2.0-or-later, 18 CC0, 14
MIT. About 60 were read; the rest were screened by title and tags.

### R01 ZG Social Video Kit
- URL: https://extensions.blender.org/add-ons/zerogeometry-kit/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.1.0; size 228 KB; updated 2026-10-06.
- Headless: Not stated; a sidebar panel. Test the operators in a script.
- Adds: Real 9:16, 4:5 and 1:1 copies of a 16:9 scene with every lens re-fitted,
  animated zooms included; an auto-follow that keys lens shift and zoom to hold
  a product in frame; safe areas for the three short-video platforms; a
  render-all-formats export to H.264 with audio; beat markers from an audio
  file; a loop doctor for curves that do not close; a wedge batch. The pack has
  BPM arithmetic (b4-playbook-loop.md) but no beat detection from audio and no
  3D-scene reframe.
- Gains: film editor, generation specialist, compositor. Area: cutting, motion,
  render.

### R02 Kinetic Studio
- URL: https://extensions.blender.org/add-ons/erik-kinetic-studio/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 2.0.0; size 27 KB; updated 2026-12-08.
- Headless: Not stated; a sidebar panel. Writes delta transforms only.
- Adds: 37 one-click recipes, 35 entrance presets that double as exits, 25
  seamless loops, 14 easings, stagger in 13 orders, beat-driven punch and jump,
  text split into letters, 10 camera moves. Cleanly removable because it
  animates delta transforms.
- Gains: compositor, film editor (kinetic type, product reveals). Area: motion
  graphics, captions and type.

### R03 Handheld Loop
- URL: https://extensions.blender.org/add-ons/handheld-loop/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.9.0; size 124 KB; updated 2026-09-06.
- Headless: Not stated; test.
- Adds: Loop-perfect procedural handheld camera motion with five presets
  (standing, documentary, shoulder rig, walking, tense close-up) and loop length
  matched to the scene range.
- Gains: compositor, generation specialist (looping product films). Area: 3D
  product, motion graphics.

### R04 Camera Shakify
- URL: https://extensions.blender.org/add-ons/camera-shakify/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.4+; version 0.5.1; size 76 KB; updated 2026-02-07.
- Headless: Not stated; shakes are drivers, so a script can add them.
- Adds: Captured real camera shake layered on a camera with animated influence.
  0.5.1 fixes a driver change in Blender 5.0.
- Gains: compositor, generation specialist. Area: 3D product, motion graphics.

### R05 LUT Exporter and Importer
- URL: https://extensions.blender.org/add-ons/blender-lut-exporter/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 2.0.1; size 5 KB; updated latest-version date not read.
- Headless: Not stated; File menu operators. Test.
- Adds: Turns a sequencer adjustment layer into a .cube LUT and back, so a grade
  made in Blender can leave as a look table and a table can enter as a layer.
  The pack never names the .cube format.
- Gains: colourist, film editor. Area: colour.

### R06 Freesound (add-on)
- URL: https://extensions.blender.org/add-ons/freesound/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 3.0.2; size 27 KB; updated 2026-11-12.
- Headless: No: search and preview panel; needs the service online.
- Adds: Search and place Freesound sounds in the sequencer. The add-on is not
  needed for the rule that matters: only CC0 and CC-BY results may be used;
  every other Freesound licence is refused.
- Gains: sound designer. Area: sound, assets.

### R07 Node To Python
- URL: https://extensions.blender.org/add-ons/node-to-python/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 4.3.0; size 81 KB; updated 2026-11-16.
- Headless: Not stated; an export operator. Test in a script.
- Adds: Turns a node group (geometry, shader, compositor) into Python that
  rebuilds it. Lets an author keep a version-pinned script for any downloaded
  node group instead of a .blend nobody can diff.
- Gains: compositor, 3D builder, web developer (hero scene). Area: compositing,
  motion graphics.

### R08 JB3D Labeler
- URL: https://extensions.blender.org/add-ons/jb3d-labeler/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.3+; version 2.4.0; size 99 KB; updated latest-version date not read.
- Headless: Not stated; test.
- Adds: Layered material decals and 360-degree product labels on curved bottles
  and jars. Fills the label-wrap step of three-d-materials.md.
- Gains: 3D product, logo designer. Area: 3D product and logo.

### R09 Maskwright Lite
- URL: https://extensions.blender.org/add-ons/maskwright-lite/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.2.0; size 30 KB; updated 2026-12-07.
- Headless: Not stated; drawing is interactive, the result is a mask.
- Adds: Bezier spline masks with softening in the compositor. Our engine refuses
  a local grade; a mask pass is the stated workaround.
- Gains: compositor, colourist. Area: compositing, colour.

### R10 CV Auto Track
- URL: https://extensions.blender.org/add-ons/cv-autotrack/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.0.5; size 39212 KB; updated 2026-10-30.
- Headless: Not stated; clip operators usually need an editor area, so test with
  a temp override.
- Adds: Fast OpenCV auto tracking with solve refinement. Ships large platform
  builds (31 to 54 MB), so it is a heavy install.
- Gains: compositor. Area: tracking.

### R11 Find Bad Tracks
- URL: https://extensions.blender.org/add-ons/find-bad-tracks/
- Licence: GPL-2.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.0.2; size 24 KB; updated latest-version date not read.
- Headless: Not stated.
- Adds: Flags motion tracks that move in suspicious directions before a solve; a
  check our tracking file does by eye.
- Gains: compositor. Area: tracking.

### R12 Refine tracking solution
- URL: https://extensions.blender.org/add-ons/refine-tracking-solution/
- Licence: GPL-2.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.1.6; size 2 KB; updated latest-version date not read.
- Headless: Not stated.
- Adds: Refines a motion solution by adjusting track weights.
- Gains: compositor. Area: tracking.

### R13 Dynamic Sky
- URL: https://extensions.blender.org/add-ons/dynamic-sky/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 1.1.0; size 188 KB; updated 2026-08-06.
- Headless: Not stated; a world node setup, so a script can build it.
- Adds: Procedural sky for Cycles and EEVEE with presets, HDRI and a night mode.
  Built-in Sky Texture stays the default; this adds presets for product and city
  backdrops.
- Gains: 3D product, city and environment. Area: environments.

### R14 Real Studio Free
- URL: https://extensions.blender.org/add-ons/real-studio/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.5+; version 1.0.3; size 16482 KB; updated 2026-12-16.
- Headless: Not stated; test.
- Adds: A product studio: one light preset and two materials. Large download (16
  MB).
- Gains: 3D product. Area: 3D product and logo.

### R15 Light It Up
- URL: https://extensions.blender.org/add-ons/light-it-up/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 4.0.0; size 125 KB; updated 2026-09-19.
- Headless: Not stated; test.
- Adds: Studio lighting presets that stay adjustable afterwards.
- Gains: 3D product, logo designer. Area: 3D product and logo.

### R16 Pseudo Rendering Farm
- URL: https://extensions.blender.org/add-ons/pseudo-rendering-farm/
- Source: https://github.com/MKlimenko/PseudoRenderingFarm
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.3.0; size 7 KB; updated 2026-11-25.
- Headless: Its method is background instances, which is headless. The add-on
  panel is not needed.
- Adds: Renders EEVEE animation 1.3 to 2.4 times faster on one GPU, up to 2.9
  times with two (its README, 810-frame episode), by running several background
  instances on one file. Our pack splits frame ranges across machines only.
- Gains: all film roles (render time). Area: render and speed.

### R17 QueueKit (BHiMAX Render Farm)
- URL: https://extensions.blender.org/add-ons/bhimax-render-farm/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.1+; version 1.1.0; size 53 KB; updated 2026-11-17.
- Headless: Workers run Blender in the background; queue panel is UI.
- Adds: Render queue and a shared-folder farm with chunking, retries and a
  browser monitor; no server needed.
- Gains: operations, all film roles. Area: render and speed.

### R18 Power Sequencer
- URL: https://extensions.blender.org/add-ons/power-sequencer/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.4+; version 2.0.4; size 95 KB; updated 2025-12-25.
- Headless: No: keyboard-driven editing operators.
- Adds: Editing shortcuts (trim, ripple, speed). Method only; our jobs are built
  by script. Offered as is, limited support.
- Gains: film editor (study). Area: cutting.

### R19 SRT Subtitle Importer/Exporter
- URL: extensions.blender.org/add-ons/vse-srt-subtitle-importer-4-2-extension/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 2.0.0; size 7 KB; updated 2025-12-21.
- Headless: Not stated; menu operators. A script can build text strips directly,
  so the add-on is optional.
- Adds: Import and export SRT as text strips (the pack has no SRT step).
- Gains: film editor, arabic editor. Area: captions and type.

### R20 B SubEditor
- URL: https://extensions.blender.org/add-ons/b-subeditor/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 1.0.1; size 6 KB; updated 2026-01-17.
- Headless: No: Text Editor and sequencer menus.
- Adds: SRT, VTT and SBV import and export, and sync from a text block into
  strips.
- Gains: film editor. Area: captions and type.

### R21 Commotion
- URL: https://extensions.blender.org/add-ons/commotion/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.4+; version 2.5.0; size 27 KB; updated 2025-03-18.
- Headless: Not stated.
- Adds: Animation offset tools for motion graphics (stagger by offset).
- Gains: compositor. Area: motion graphics.

### R22 Audio Trigger Lite
- URL: https://extensions.blender.org/add-ons/audio-trigger-lite/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.0.0; size 26 KB; updated 2026-07-25.
- Headless: Not stated; drivers are scriptable.
- Adds: Drives any property from a BPM beat grid.
- Gains: sound designer, compositor. Area: sound, motion graphics.

### R23 B-PASS
- URL: https://extensions.blender.org/add-ons/bpass/
- Source: https://github.com/danilodelucio/B-PASS
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 0.1.2; size 31 KB; updated 2026-12-03.
- Headless: Not stated; an auto-setup panel.
- Adds: Builds File Output nodes, names and denoise for render passes.
- Gains: compositor. Area: compositing.

### R24 Industrial AOV Connector
- URL: https://extensions.blender.org/add-ons/industrial-aov-connector/
- Source: https://github.com/RolandVyens/industrial-cg-platform
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 5.3.0; size 214 KB; updated 2026-11-17.
- Headless: Not stated; test.
- Adds: Auto-generates outputs for advanced compositing from passes.
- Gains: compositor. Area: compositing.

### R25 LayerComp
- URL: https://extensions.blender.org/add-ons/layer-comp/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 1.1.9; size 541 KB; updated 2026-07-07.
- Headless: No: a layer-based compositing interface.
- Adds: After Effects-style layers on compositor nodes. Study for node layout
  only.
- Gains: compositor (study). Area: compositing.

### R26 MacBlend
- URL: https://extensions.blender.org/add-ons/macblend/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 3.3.0; size 53 KB; updated 2026-09-22.
- Headless: Not stated.
- Adds: Calibrates scene colour against a Macbeth chart in the compositor.
- Gains: colourist. Area: colour.

### R27 Persian Type
- URL: https://extensions.blender.org/add-ons/persiantype/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.3+; version 3.5.0; size 3807 KB; updated latest-version date not
  read.
- Headless: Not stated.
- Adds: Arabic-script type typed directly in Blender. Test against the shaping
  faults listed in three-d-arabic-text.md; use Arabic only.
- Gains: logo designer, arabic editor. Area: captions and type.

### R28 STMap Exporter
- URL: https://extensions.blender.org/add-ons/stmap-exporter/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 4.2+; version 1.2.2; size 11 KB; updated 2026-09-07.
- Headless: Not stated.
- Adds: Exports lens-distortion STMaps for any distortion model, so a solve can
  be undistorted outside Blender.
- Gains: compositor. Area: tracking.

### R29 BL Perspective Transform
- URL: https://extensions.blender.org/add-ons/bl-perspectivetransform/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.0+; version 2.2.3; size 45 KB; updated 2026-09-05.
- Headless: No: it acts on the sequencer preview.
- Adds: Corner-pin distortion in the preview. Study only.
- Gains: film editor (study). Area: cutting.

### R30 Render Commander
- URL: https://extensions.blender.org/add-ons/render-commander/
- Licence: GPL-3.0-or-later (extension index). Adoptable.
- Blender 5.2+; version 1.4.0; size 97 KB; updated 2026-11-18.
- Headless: Exports render scripts; the scripts run in background mode.
- Adds: Writes render scripts with advanced settings for terminal runs.
- Gains: operations. Area: render and speed.
