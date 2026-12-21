# Blender extensions: a shortlist for the render machine

Surveyed: 2026-12-21, from the official catalogue at
https://extensions.blender.org/add-ons/ (its public listing, 1,483 add-ons
and 316 themes and other types; every add-on there is GPL-3.0-or-later,
GPL-2.0-or-later or a licence compatible with it, as the platform requires).
Nothing here is installed into the product. This is a plan for the lead.

## How it was done

1. The catalogue listing was read (name, tagline, licence, supported Blender
   versions, size, permissions, tags). Add-ons that ask for network access or
   weigh more than 40 MB were dropped.
2. About 60 candidates in the tags Lighting, Camera, Compositing, Render,
   Material, Geometry Nodes, Physics, Sequencer, Bake and Scene were read by
   name and tagline. Twenty-five were downloaded, each archive checked
   against the SHA-256 the catalogue publishes, and read as source. Nothing
   was run, and no archive is kept in the repository.
3. Per candidate, the source was searched for what stops a job on the render
   machine: operators that need a window or an area (`invoke`, `modal`,
   `context.area`, `bpy.ops.screen`, `bpy.ops.view3d`), overlay drawing,
   network and subprocess calls. None of the 25 imports a network module or
   starts a program.
4. Download counts and review counts are from each add-on's page on the same
   day. They show use, not quality.

"Headless" below means: the work is done by an operator or a function that
takes its settings as arguments and does not need a window. It is a reading of
the source, marked **read**, until a Blender run shows it, marked **run**.
No entry is marked **run**: see "What is not yet shown".

Our own pack (`skills/blender`) already covers the craft of every area below
as text. The adopted EL4CTEO tools (`skills/external/blender-*`) cover a
three-light turntable, camera fitting, one render batch tool, a grade, export
and checks, a node-tree builder, a simulation setup and a sequencer edit. The
column "adds" says what neither has.

## The shortlist, best first

1. **Web3D Asset Compiler** (`web3d_asset_compiler` 1.1.0)
   - URL: https://extensions.blender.org/add-ons/web3d-asset-compiler/
   - Licence GPL-3.0-or-later. Blender 5.1 and newer. 88 KB. 1,329 downloads.
   - Headless: **read**, probable. Operators `ahb.bake_all`, `ahb.quick_bake`,
     `ahb.apply_baked`, `tjs.export_character_glb` and `tjs.export_animations`
     take properties; the one window call redraws an area.
   - Adds: texture and lightmap baking into atlases, mesh clean-up and a GLB
     export written for Three.js, with a generated TypeScript loader. Our
     adopted `export_asset` has a plain `web` preset and no bake step.
   - Serves: website 3D. Risk: two months old, 9,600 lines, one maintainer.

2. **ZG Social Video Kit** (`zerogeometry_kit` 1.1.0)
   - URL: https://extensions.blender.org/add-ons/zerogeometry-kit/
   - Licence GPL-3.0-or-later. Blender 4.2 and newer. 228 KB. 916 downloads.
   - Headless: **read**, partly. Beat detection, loop check and fix, wedge
     renders and render formats are data operators. `svk.reframe` switches
     the window's scene, so it needs a small wrapper that sets the scene.
   - Adds: beat-grid cut points from a music track, one-click vertical
     reframing with a follow target, loop repair, and test renders across a
     range of one setting. `blender-camera-framing` checks a crop but does not
     reframe or follow, and our pack has no beat tool.
   - Serves: social video.

3. **Dynamic Sky** (`dynamic_sky` 1.1.0)
   - URL: https://extensions.blender.org/add-ons/dynamic-sky/
   - Licence GPL-3.0-or-later. Blender 5.0 and newer. 188 KB. 150,860
     downloads, 8 reviews.
   - Headless: **read**, probable. `dynsky.preset_apply`, `dynsky.sun_add`,
     `dynsky.bake_world` and `dynsky.export_hdri` are operators with plain
     properties; only the file import and export dialogs use a window.
   - Adds: a procedural sky for Cycles and EEVEE with day, dusk and night
     presets, a sun that follows the sky, and a bake of the world to an HDRI.
     `city-sky-light-atmosphere.md` is text only; the adopted lookdev tool
     builds studio and HDRI rigs but no sky.
   - Serves: website 3D and social video exteriors, city shots.

4. **Camera Shakify** (`camera_shakify` 0.5.1)
   - URL: https://extensions.blender.org/add-ons/camera-shakify/
   - Licence GPL-3.0-or-later. Blender 4.4 and newer. 76 KB. 194,105
     downloads, 58 reviews. No permissions asked.
   - Headless: **read**, probable. `object.camera_shake_add` and
     `object.camera_shake_remove` act on a camera object. Its
     `wm.camera_shakify_prep_file_for_farm` is made for a render machine.
   - Adds: captured handheld camera shake as animation data on the camera,
     with a strength control. Ours gives a few hundredths of a degree of noise
     for a handheld feel (`city-flythrough-camera.md`); neither pack has
     captured shake.
   - Serves: social video, UGC-style product shots.

5. **Light It Up** (`light_it_up` 4.0.0)
   - URL: https://extensions.blender.org/add-ons/light-it-up/
   - Licence GPL-3.0-or-later. Blender 4.2 and newer. 125 KB. 12,111
     downloads, 5 reviews.
   - Headless: **read**, probable. About 20 preset operators (Rembrandt,
     butterfly, clamshell, high key, low key and others) with execute only.
   - Adds: named, adjustable portrait and product light rigs. The adopted
     `turntable` tool builds one fixed three-light rig.
   - Serves: website 3D, logo 3D and product stills.

6. **Bake To Single Material** (`bake_to_single_material` 1.0.2)
   - URL: https://extensions.blender.org/add-ons/bake-to-single-material/
   - Licence GPL-3.0-or-later. Blender 5.1 and newer. 19 KB. 2 reviews.
   - Headless: **read**, probable. One operator,
     `object.bake_to_single_material`, using Cycles baking, which runs in
     the background.
   - Adds: several materials on one model baked into one material, which
     cuts draw calls for a model on a page. The web build compresses a model
     inside its own weight budget (`website-product-hero-scene.md`); nothing
     in our packs merges materials.
   - Serves: website 3D.

7. **Render Unique Frames** (`render_unique_frames` 0.2.2)
   - URL: https://extensions.blender.org/add-ons/render-unique-frames/
   - Licence GPL-3.0-or-later. Blender 5.2 and newer. 12 KB. 478 downloads.
   - Headless: **read**, probable. `render.render_unique_frames` has an
     execute path. Its dialog is only the setup.
   - Adds: skips frames that are identical to the last one and copies the
     picture. On a held logo or a title card that is a direct cut in rented
     GPU hours, which `render-engines-and-cost.md` prices per frame.
   - Serves: social video and logo 3D.

8. **Procedural Tiles** (`proceduraltiles` 0.0.4)
   - URL: https://extensions.blender.org/add-ons/proceduraltiles/
   - Licence GPL-3.0-or-later. Blender 4.2 and newer. 4.1 MB. 21 reviews.
   - Headless: **read**, yes in principle. It is a library of shader node
     groups that a script appends with `bpy.data.libraries.load`; there is
     no window in the work.
   - Adds: over 100 tile and pattern nodes, for floors, walls and screens.
     `three-d-materials.md` covers PBR, glass, metal and labels but ships no
     pattern library.
   - Serves: website 3D, interiors.

9. **T3D GN Presets** (`t3d_gn_presets` 1.6.0)
   - URL: https://extensions.blender.org/add-ons/t3d-gn-presets/
   - Licence GPL-3.0-or-later. Blender 4.3 and newer. 816 KB. 25,590
     downloads, 16 reviews. Last version May 2025: test on 5.3 first.
   - Headless: **read**, yes in principle. Geometry Nodes groups appended
     from a library file.
   - Adds: ready node groups (arrays, deformers, scatter helpers) that the
     adopted `gn_builder` would otherwise have to write as JSON.
   - Serves: logo 3D and abstract loops.

10. **Kinetic Studio** (`erik_kinetic_studio` 2.0.0)
    - URL: https://extensions.blender.org/add-ons/erik-kinetic-studio/
    - Licence GPL-3.0-or-later. Blender 5.0 and newer. 27 KB. 280 downloads.
    - Headless: **read**, probable. `kinetic.split_text`, `kinetic.animate`,
      `kinetic.recipe` and `kinetic.camera` are data operators; only
      `kinetic.play` touches the screen.
    - Adds: per-letter text animation recipes, camera moves and beat-timed
      animation. `b4-logo-and-type-3d.md` describes the method; no tool.
    - Serves: logo 3D and social motion. Risk: young, few users.

11. **Add Camera Rigs** (`add_camera_rigs` 1.9.2)
    - URL: https://extensions.blender.org/add-ons/add-camera-rigs/
    - Licence GPL-3.0-or-later. Blender 4.2 and newer. 14 KB. 179,450
      downloads, 20 reviews. No permissions asked.
    - Headless: **read**, probable. It builds the rig with execute operators.
    - Adds: dolly, crane and two-bone rigs a camera path can follow, for the
      fly-through shots in `city-flythrough-camera.md`.
    - Serves: social video, city shots.

12. **Real Studio Free** (`real_studio` 1.0.3)
    - URL: https://extensions.blender.org/add-ons/real-studio/
    - Licence GPL-3.0-or-later. Blender 4.5 and newer. 16.1 MB. 116 downloads.
    - Headless: **read**, probable. `real_studio.build`, `hero_camera` and
      `material` are operators with no window use.
    - Adds: a finished product studio (backdrop, hero camera, one light
      preset, two materials). Close to the adopted `turntable` backdrop, so
      the gain is small. Large and new.
    - Serves: website 3D product stills.

13. **LUT Exporter and Importer** (`blender_lut_exporter` 2.0.1)
    - URL: https://extensions.blender.org/add-ons/blender-lut-exporter/
    - Licence GPL-3.0-or-later. Blender 5.0 and newer. 5 KB. 6,054 downloads.
    - Headless: **read**, uncertain. `sequencer.lut_export` renders
      frames and reports progress through the window manager.
    - Adds: the grade of a sequencer adjustment layer written as a `.cube`
      file, so the colourist's look can be reused outside Blender.
    - Serves: social video, one look across cuts.

14. **BL Fast Start (MP4/MOV)** (`BL_FastStart` 1.9.6)
    - URL: https://extensions.blender.org/add-ons/bl-faststart/
    - Licence GPL-3.0-or-later. Blender 4.4 and newer. 23 KB. 4,368 downloads.
    - Headless: **read**, probable. It has no operator; a render handler
      rewrites the file when a render finishes.
    - Adds: a fast-start MP4, which plays before it has downloaded. The
      FFmpeg pack already gives the same flag, so this is a convenience.
    - Serves: website and social video delivery.

## Looked at and left out

- **Colorista** (grading, 46,715 downloads) and **LayerComp** (an After
  Effects style layer stack): panels and drawing handlers throughout; they
  need a window. The compositor groups and the adopted `composite` tool
  give the same grade headless.
- **B-PASS**, **Industrial AOV Connector**, **Output Setup Helper**: pass and
  File Output set-up. `render_batch --format EXR_MULTI` and the engine's own
  passes cover it.
- **The Better Baker**, **Mat-Baker**: modal operators with timers; they need
  a window. Use Bake To Single Material or Web3D Asset Compiler.
- **Camera Aspect Ratio Guides**, **B Guides**: overlay drawing in the
  viewport. `camera_frame --safe` does the check.
- **City_pro** (5.1 and newer): our city method (`city-*.md`) goes further.
- **Chunk Render**, **Render Commander**, **Pseudo Rendering Farm**: they
  split or queue renders; the product's own job runner does that.
- Any add-on that asks for network access (71 of them): not for a client job.

## What is not yet shown

Blender was not run for this survey, so no add-on above is proven headless,
and none is proven on 5.3.1. The next step, if the lead wants one, is a
single job on the render machine that installs the three leaders from their
verified archives, runs each on a small scene, and files the output. The
archives' SHA-256 values are published at the catalogue's API
(`https://extensions.blender.org/api/v1/extensions/`) and match what was
downloaded for this reading.

A GPL add-on is used by a job, not copied into our code and not shipped
(the rule of `skills/blender/repos-and-add-ons.md`). The rendered picture is
the client's work whatever the add-on's licence.
