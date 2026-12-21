# Python and headless Blender

Verified: 2026-12-10 (Blender 5.3).

Read for: writing and debugging a job script run without a screen,
and version notes. The product's engine builds jobs from a job file
with `engines/blender/finish.py`, using the `bpy` module in its own
Python (engine-support.md).

Fits: writing and debugging a job script run without a screen, and version
notes.

Not for: building the product's own jobs, which the engine does from a job
file (engine-support.md).

## Two ways to run

- **Application in background**: `blender -b file.blend -P script.py
  -- args`. `-b` runs without a UI [S2]. Arguments after `--` reach
  `sys.argv` untouched [S2].
- **`bpy` module**: Blender as a Python module, installed from PIP;
  for most purposes the same as a script in background mode, and
  several instances can run, each with its own state [S36]. This is
  how the engine runs.

## Argument order matters

Arguments run in the order given. This renders nothing useful:
`blender -b file.blend --render-frame 1 --render-output /tmp`, and
this works: `blender -b file.blend --render-output /tmp
--render-frame 1` [S2]. Loading a file after setting the output path
overwrites it [S2]. In a script set everything after loading.

Useful flags [S2]:
- `-o` output path (`//` relative to the blend file; `#` pads the
  frame number; if there is no `#`, `####` is added);
- `-a` animation; `-f` frames (list `1,5,9` or range `1..20`);
- `-s` and `-e` start and end; `-j` frame step;
- `-E` engine; `-t` threads (0 is all cores);
- `-- --cycles-device OPTIX` (after a double dash) for Cycles;
- `--python-exit-code N` returns code N when a script raises, so a
  job runner can tell failure from success [S2];
- `--log-file`, `--log-level` for a record; `-q` quiet.

## What works headless, and what does not

- Works: sequencer building and rendering, compositor, Cycles on CPU
  or GPU, EEVEE where a GPU backend exists, file output, scripts.
- The audio device is disabled in background mode; re-enable with
  `-setaudio Default` [S2]. A render's mixdown needs no device; playback does.
  [judgment]
- The interactive compositor and viewport (playback caching, effects
  preview) are UI features; a script runs the render path [S5].
- Hardware video decoding is off by default and only affects
  playback [S4].
- Operators that need a window or area (`bpy.ops.sequencer.*` many
  of them) fail without context [judgment]; override with
  `context.temp_override` [S37], or, better, edit data directly
  (strips, nodes, properties).
- Python drivers and startup scripts do not run unless autoexec is
  enabled (`-y`); keep it off for client files [S2].

## Version notes

- 5.3 (released 2026-11-10) [S3]: Python API gains built-in
  `OpenEXR` and `opentimelineio` modules; colour spaces carry an
  `interop_id`; `bpy.data.all_ids` order changed, so never depend
  on it [S6].
- Sequencer API: `sequences` and `sequences_all` became `strips` and
  `strips_all` (4.4 deprecated the old names) [S13]; strip time
  properties were renamed in 5.1 (`frame_duration` to
  `content_duration`, `animation_offset_start` to
  `content_trim_start`), old names to be removed in 6.0 [S14]. Write
  scripts with the new names and test the version at start.
- 5.0: the sequencer has a Sequencer Scene per workspace; set
  resolution on it; a Compositor strip modifier exists and always
  uses the CPU compositor [S12].
- 5.3: the compositor uses an effects stack of node groups; the
  default tree is just Group Input to Group Output with no Render
  Layers node [S5]. A script that expects a Render Layers node in a
  new scene breaks. In 5.3.1 `scene.node_tree` does not exist; the
  group is `scene.compositing_node_group`, and that name and
  `use_nodes` are marked for removal in 6.0 [S40].
- The latest manual can describe nodes newer than the release you run:
  the Film Grain node is in the manual but `nodes.new` of it fails in
  5.3.1 [S30][S40]. Test every node, property and enum on the installed
  version at the start of a job.
- Node settings are input sockets in 5.3 (`node.inputs['Size']`), with
  menu sockets taking string names [S40].
- Compositor strip effects take node group inputs from 5.3 [S4].

## Script patterns that survive

1. **Log the environment first**: Blender version, Python version,
   GPUs seen, OCIO source and path, device used.
2. **Idempotent**: start from a clean file; do not rely on startup
   state.
3. **Set, then verify**: after setting a property, read it back and
   assert; fail loudly with a code.
4. **Frame range test**: render frames 1, middle, last as stills
   before the full range.
5. **Write to image sequences, then encode**: a failed movie file
   may be unplayable; frames restart cleanly [S11].
6. **Timeouts and stop**: a job has a wall-clock limit; the rented
   machine is stopped when it ends (render-engines-and-cost.md).
7. **No network** unless needed (`--offline-mode`) [S2].

## Failure modes

- Black render: the Sequencer Scene is not the one rendered, or the
  output is disabled in the panel [S11]. Check which scene rendered.
- `AttributeError: sequences`: old name on new Blender.
- Operator poll failed: no context; edit data.
- Wrong colours: OCIO source differs between machines (check
  colour-ocio-aces.md).
- Hang with no output: a GPU backend that cannot open; force the
  device (`--cycles-device`) or `--gpu-backend`; log it [S2].

## Quality gate

The run log names version, devices, scene rendered, frame range and
exit code; a failed script returns non-zero; no secret or client
path leaks into the log.

## Two builds compared (re-read 2026-12-14)

Run on both builds available here: `bpy` 5.3.1 (pip, Python 3.13)
and the distribution's Blender 4.0.2 (`blender -b --python`). Same
probe script, differences measured [S13920]:

- `scene.sequence_editor.sequences_all`: 4.0.2 yes, 5.3.1 `no
  attribute`; `strips_all`: the reverse.
- `scene.node_tree`: 4.0.2 yes (after `use_nodes = True`); 5.3.1
  `no attribute`. `scene.compositing_node_group`: the reverse.
- `scene.use_nodes` read `False` on a new 4.0.2 scene and `True` on
  5.3.1, where it no longer means what it did.
- `cycles.denoiser` read `OPENIMAGEDENOISE` on 5.3.1 and an empty
  string on 4.0.2 in a factory scene: do not trust a read-back
  of a setting you did not set.
- FFmpeg output codec lists differ (5.3.1 lists AV1 and H265; the
  first six of 4.0.2 were NONE, DNXHD, DV, FFV1, FLASH, H264):
  read the enum on the installed build before writing a codec.
- Rule: a job's first line prints `bpy.app.version_string` into the
  log, and the script branches on it or refuses to run.

Trap: an agent that tests a script on the distribution's older
Blender and ships it to a render machine with 5.x: it fails on
the first sequencer or compositor line, after boot time is paid.
Test on the version the job will run.

## Choosing

- Scripted renders on the rented machine: the official Blender
  tarball or `bpy` pinned to the job's version; not the distro
  package, which here was 4.0.2, two majors behind.
- A quick check of a setting's name: `bpy` in Python 3.13 (this
  machine) against the manual; not memory.
- A job that needs an add-on UI or a viewport: a machine with a
  screen; not headless (the section above).
- Near alternative: `blender -b file.blend -a` for a prepared file;
  right when no script logic is needed, wrong when settings differ
  per frame.
