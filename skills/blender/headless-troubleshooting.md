# Headless errors and how to recover

Verified: 2026-12-10 (bpy 5.3.1, Linux container, no GPU).

Read for: a job that failed, returned the wrong file, or returned
success with nothing to show. Each row below was reproduced with the
`bpy` 5.3.1 module [S40]; the exact wording is Blender's.

Fits: a job that failed, returned the wrong file, or returned success with
nothing to show.

Not for: writing a job script from scratch, which is python-headless.md and
python-recipes.md.

## Failures that stop the job

- **Process dies, exit code 134, message `Couldn't open
  libEGL.so.1`**. Cause: a render path asked for a GPU context
  (EEVEE, or the GPU compositor, which is the default) on a machine
  without the graphics libraries; the log also said a Vulkan 1.1
  instance could not be created [S40]. Recovery: set
  `scene.render.compositor_device = 'CPU'` and turn the compositor off
  where it is not needed; use Cycles on the CPU; or run on a machine
  with the GPU libraries. Part 2 tested the last route: installing
  the Ubuntu packages `libegl1`, `libgl1-mesa-dri`, `libvulkan1` and
  `mesa-vulkan-drivers` made EEVEE render with no card, in software
  (see Part 2 below); the GPU compositor was not retested. A
  sequencer-only render and a Cycles CPU render both worked in the same
  container [S40].
- **`RuntimeError: Could not initialize streams, probably unsupported
  codec combination`**: container and codec disagree (WEBM with H264).
  A partial file named like the output was left on disk [S40][S11].
  Recovery: choose a pair that fits (MPEG4 with H264, H265, AV1;
  QUICKTIME with PRORES); delete the stray file before the retry.
- **`RuntimeError: width not divisible by 2 (321x180)`**: codecs need
  even sizes [S40][S11]. Recovery: round width and height up to even.
- **`TypeError ... enum "FFMPEG" not found`** on `file_format`:
  `media_type` is still IMAGE; set VIDEO first [S40][S11].
- **`AttributeError ... no attribute 'sequences'`**: the pre-4.4 name;
  use `strips` and `strips_all` [S13][S40].
- **`Calling operator "bpy.ops.sequencer.cut" error, could not be
  found`**: in the module, sequencer operators were not available
  (tested for `cut`) [S40]. Recovery: use the data API (create strips
  with the frames you want; set handles by property).

## Failures that return success

- **A strip with a missing file**: `new_sound` and `new_movie` with a
  path that does not exist both return a strip with no error [S40].
  Recovery: test `os.path.exists` before adding; after adding, scan
  strips for missing media and fail the job.
- **Reversed frame range** (end before start): the render returned
  `FINISHED` and wrote nothing useful [S40]. Recovery: assert
  `frame_end >= frame_start` before every render and compare the
  frame count of the output with the plan.
- **Output folder that does not exist**: Blender created it
  silently [S40]; a typo in the path therefore writes to a wrong
  folder without an error. Recovery: build the path from the job id and
  check the expected file exists afterwards.
- **Compositor on but not wired**: the render completes with the
  uncomposited image. Recovery: compare a composited and an
  uncomposited frame; they must differ if the pass is meant to change
  the picture [S40].
- **Audio 16 ms longer than picture** on a 4.4 s film: normal encoder
  padding, not a drift [S40][judgment].

## Part 2: aborts met testing 3D and motion (bpy 5.3.1)

Each was reproduced with the `bpy` 5.3.1 module on Linux, 4 cores, no
graphics card [S40]. Scripts are in the three-d files.

- **Exit 134 on any EEVEE or grease-pencil render**: no `libEGL.so.1`.
  Recovery: install the Mesa packages above; EEVEE then ran in
  software. A first 400 x 400 EEVEE frame took 12 s and a second with a
  new shader 28 s, against 0.7 s for Cycles on the CPU: the software
  rasteriser is far slower than a card, so these timings say nothing
  about the rented machine [S40].
- **`WARNING CUEW initialization failed`** on every Cycles start: no
  CUDA library present; harmless on the CPU [S40].
- **`TypeError: enum "RECT" not found in ('SQUARE', 'RECTANGLE',
  'DISK', 'ELLIPSE')`**: area light shapes are spelled in full.
- **`NodeSocketInt.default_value expected an int type`** on a Random
  Value input: inputs change with `data_type`; look them up by name
  among the enabled ones (three-d-geometry-nodes.md).
- **`TypeError: id properties not supported for this type`** on
  `modifier['Socket_2']`; a plain float on `properties.inputs[...]` is
  accepted and ignored. Set `inputs[id]['value']` and call
  `object.update_tag()`.
- **`AttributeError: 'Action' object has no attribute 'fcurves'`**:
  the legacy action API was removed in 5.0; use the channelbag
  (three-d-animation-rigging.md) [S55].
- **`ReferenceError: StructRNA of type Mesh has been removed`**: a
  mesh read after `to_mesh_clear()`; read counts first.
- **`Node type CompositorNodeMixRGB undefined`**: the mix node is
  `ShaderNodeMix` on 5.3.1 [S55].
- **`TypeError ... enum "OPEN_EXR_MULTILAYER" not found`**: set
  `image_settings.media_type = 'MULTI_LAYER_IMAGE'` first.
- **`ModuleNotFoundError: No module named 'OpenEXR'`**: the module named
  in the 5.3 notes is not in the pip wheel; `pip install OpenEXR`
  to list a file's parts [S6][S59].
- **Fluid bake returns `FINISHED` with no files, then exit 134**:
  Mantaflow's embedded scripts fail (`setConst`, `create` missing,
  `bake_mesh_N` not defined) in the pip module. Count the cache files
  after every bake (three-d-simulations.md).

Failures that return success, added: a grease pencil Build modifier at
its defaults renders an empty first frame (three-d-grease-pencil.md);
a modifier input set as a plain float keeps the old value; the fluid
bake above.

## Deprecation warnings you will see on 5.3.1

These printed as `DeprecationWarning` and say they are expected to be
removed in Blender 6.0 [S40]:
- `Scene.compositing_node_group` and `Scene.use_nodes`;
- `frame_final_start` and `frame_final_end` on effect strips (a
  transition).
Scripts still work; plan the change before a 6.0 move and keep every
use behind one helper function so the change is a single edit.

## Order of diagnosis

1. Exit code and last 20 log lines.
2. Version, devices and colour config line (python-recipes.md recipe 3).
3. Did the output file exist, open and match the plan (ffprobe)?
4. Reproduce on three frames, not the whole film.
5. Change one thing at a time; record it in the job note.

## What to measure when the documentation is silent

- Time per frame on the rented GPU for each shot type.
- Which of the product engine's refusals appear on a real job.
- Whether EEVEE runs on the rented image (graphics libraries present);
  here it ran only in software, so its speed is still unmeasured.
- Peak memory of the scene against the card's memory.

## Quality gate

Every failure is logged with the exit code, the first error line and the
recovery tried; no job is called done on a `FINISHED` return alone.

## Choosing

Deepened 2026-12-14 on `bpy` 5.3.1 and Blender 4.0.2 (version
differences are in python-headless.md).

- A job that exits with an error: the "stop the job" part; a job
  that exits 0 with a wrong file: the "return success" part, and
  check the output, never the exit code.
- A crash in an EEVEE or GPU-context step: set the compositor
  device to CPU or move to a machine with a GPU context; not retries.
- A name that fails on the installed version: probe the enum or
  attribute on that build; not a search for old forum fixes.
