# S3 research: 3D and physics for the studio

Since ruled: these were trials. Code draws lettering only (5bd), so no
object or app screen modelled by script here goes into a piece; website
3D uses real models and app screens are the client's own capture.

Unit s3-s2. Code: `packages/studio/three-d/`. Guide for agents:
`packages/studio/three-d/GUIDE.md`. Frames to look at:
`docs/research/s3-three-d-frames/` (JPEG, 540 by 960).

What the owner objected to (`LEDGER.md` 4ae): things that fall without
weight, flat shapes with no light or material, no motion blur, no
depth, stiff timing. This unit proves that code can make the opposite:
simulated motion, physically based materials, soft light and shadow,
depth of field and motion blur, with a shot written as data. Nothing
here claims a quality bar; what the frames show is described below.

## What was installed

| Part | Version | Licence | How |
| --- | --- | --- | --- |
| Blender, as the `bpy` Python module | 5.3.0 | GPL-3.0 | see below |
| Three.js | 0.187.0 | MIT | npm, pinned |
| Rapier (WASM physics) | 0.21.0 | Apache-2.0 | npm, pinned (read `LICENSE`) |
| cannon-es (compared, kept) | 0.20.0 | MIT | npm, pinned (read `LICENSE`) |
| pngjs | 7.0.0 | MIT | frame reading in tests |
| playwright-core | 1.63.0 | Apache-2.0 | drives the pre-installed Chromium |
| zod | 4.6.7 | MIT | the schema (already used in the repo) |

Blender: `scripts/install-blender.sh` makes a virtual environment and
runs `pip install bpy==5.3.0` (a 427 MB wheel; 10 s here).
Blender is not a dependency of the package. It is a separate program
that the service starts; nothing of it is committed or shipped.
Eevee needed `libegl1`, `libgl1-mesa-dri`, `libvulkan1` and
`mesa-vulkan-drivers` from apt; Cycles needs nothing.

Added to the repository: `pnpm-workspace.yaml` lists the subfolder
`packages/studio/three-d`, because the package folder `packages/studio`
did not exist on this tree. If the other worker's package lands, the
subfolder can stay a separate workspace package or move under theirs.

## The machine

4 vCPU (Intel Xeon 2.1 GHz), 15 GB, no GPU (`/dev/dri` absent; Cycles
lists only the CPU; CUDA, OptiX, HIP and oneAPI offer no device). Cycles
ran on the CPU with the OpenImageDenoise denoiser. Chromium's WebGL is
ANGLE over Vulkan over SwiftShader: software, with float colour buffers
and float blending, 8192 pixel limit. Everything below is therefore a
CPU-only number; a GPU would change it a great deal.

## Shot description and the two engines

One description (`src/schema.ts`, seeded) is compiled once
(`src/compile.ts`) into explicit instances (position, orientation,
size, colour per bean), a baked camera path and light path, and the
studio environment (soft panels). Both engines read that result, so the
same seed gives the same start in both. Models are generated procedurally
(`src/shapes.ts`) and handed to both as mesh data, so the bean is the
same bean in each. Light units are calibrated: `intensity` is the
linear value a white card facing the light reads, measured in both
engines (0.468 Blender, 0.451 Three.js for an intended 0.5 less the
tone-map offset; the environment alone read 0.672 and 0.658).

- **Blender** (`engines/blender/`): Python only, headless. Bullet rigid
  bodies (convex hulls, sub-stepped), the motion recorded and keyed
  linearly, then Cycles with motion blur (shutter), a real lens for
  depth of field, area light, emissive panels, Principled BSDF with
  clear coat, procedural bump, Khronos PBR Neutral view transform.
- **Three.js** (`engines/three/`): the page renders each frame as an
  average of many passes. Each pass takes its own moment in the shutter
  (motion blur), its own point on the lens (depth of field), its own
  sub-pixel offset (anti-aliasing) and its own point on the area light
  (soft shadow and real highlight). Passes are summed on the GPU in a
  float buffer; tone mapping (Khronos PBR Neutral) and sRGB encoding are
  done in code with seeded dither, so nothing depends on the machine.
  The pass count adapts to how far things move on screen. Physics:
  Rapier in Node.

## Physics: Rapier and cannon-es

`scripts/physics-compare.ts`, 150 beans, 4 s, 16 sub-steps a frame:

| | Rapier | cannon-es |
| --- | --- | --- |
| Bean shape | convex hull | three spheres |
| Time | 2.2 to 2.7 s | 2.0 to 2.2 s |
| Same result twice | yes (same hash) | yes |
| Speed at the last frame | 0.00 cm/s | 0.40 cm/s, not at rest |
| Lowest bean centre | 0.24 cm (resting) | 0.02 cm (sank in) |
| Nearest two centres | 0.61 cm | 0.53 cm |

Rapier is the choice. Blender's Bullet also gave 150 beans at rest by
frame 120 (no bean moving faster than 1 cm/s) but took about 30 s to
simulate.

## Timings

Per frame, this machine, 150 beans, denoising on for Cycles.

| Engine and setting | Size | Time per frame |
| --- | --- | --- |
| Cycles 16 samples | 1080 by 1920 | 44 to 47 s |
| Cycles 32 samples | 1080 by 1920 | 80 to 86 s |
| Cycles 16 samples | 540 by 960 | 11.5 s |
| Eevee 16 samples (software GL) | 540 by 960 | 117 s |
| Three.js 8 passes | 1080 by 1920 | 5.3 s |
| Three.js 32 passes | 1080 by 1920 | 16.2 s (about 0.45 s a pass) |
| Three.js 24 to 96 passes | 540 by 960 | 7.4 s mean (4.5 to 21 s) |

At 540 by 960 no one Cycles feature dominates: without bump 9.7 s,
without motion blur 10.4 s, without the lens 11.4 s.

Whole sequences, 540 by 960, 30 frames a second, 4 s, 120 frames:

- Three.js, coffee: 883 s (simulation 2.7 s). H.264 at CRF 16: 1.2 MB.
- Blender, coffee: 1387 s (simulation about 30 s). 1.2 MB.
- Three.js, pack: 292 s (2.4 s a frame). 1.1 MB.
- Blender, pack: frames 1 to 85 of 120 rendered, then I stopped the
  run to stay inside the time. It ran slowly (about a minute a frame)
  while I was using the same four cores for other work; a clean
  1080 by 1920 frame at 8 samples took 23.8 s, so the contention, not
  the scene, was the cause. The last 35 frames were not rendered.

Single 1080 by 1920 frames, run alone: Three.js coffee 17.2 s at 32
passes (page set-up and simulation 3 s more); Blender coffee 46.6 s at
16 samples (simulation 36 s more, each time, unless `--tracks` is
given); Three.js pack 12.1 s at 32 passes; Blender pack 23.8 s at 8
samples.

The PNG sequences are large (0.65 to 0.8 MB a frame at 540 by 960)
because the seeded dither is noise; encode before storing.

Settings I would use: Cycles 16 samples with denoising for a 1080 by
1920 frame, about 45 s a frame, so about 90 min for 4 s on this
machine. Eevee is not a way out here: with no GPU it was ten times
slower than Cycles. Three.js 32 passes, about 16 s a frame, about 32 min
for 4 s. I did not measure Cycles at 64 or 128 samples (the run was cut
for time); from the 16 and 32 points, 64 would be about 165 s.
Not tested: whether 8 samples is clean enough.

## What I saw, as a critic

### Coffee, Blender (Cycles), 540 by 960

- Weight: the beans fall in a column, hit, hop once or twice, roll and
  stop. Falling beans are streaked along their path; the streak is
  smooth, with no steps. Beans look heavy: they do not float or slide.
- Material: after the fix below they read as roasted beans: dark, a
  deep crease, a soft sheen with reflections of the soft box, a slight
  colour spread from bean to bean.
- Light: one visible soft shadow side, soft edges, contact shadows
  between touching beans (Cycles gives them from the geometry).
- Depth of field: the far beans go soft, the landing area is sharp.
- Edges: clean, no staircase at 16 samples with denoising.
- Weak: the invisible walls that keep the beans in frame show. The
  beans line up in a straight row along the far wall and the middle of
  the heap is thin; it is a one- or two-bean carpet rather than a
  mound. 150 beans at this speed splash outwards. The table is a flat
  colour. Some beans look a little like candy where the sheen is strong.
  It looks like a render, but a careful viewer will see the wall.

### Coffee, Three.js, 540 by 960

- Weight and settling are the same simulation quality (Rapier): they
  fall, bounce, roll, stop; all at rest by frame 70.
- Material: dark beans with a crease and highlight, shadow that is soft
  because the light is sampled over its area; the environment reflects.
- Weak: no occlusion between touching beans, so beans look as if set
  on the table rather than lying in each other's shadow; thinner
  shadows than Cycles; the fastest falls (frame 13) show a faint stack
  of copies inside the streak, because 96 passes do not quite cover a
  streak of 100 pixels. Highlights are less rich than Cycles. The wall
  line is also there. Closer to a good game render than to a still from
  a studio, but not drawn.

### Pack, both engines (Blender frames 1 to 85)

At full size the two agree closely on layout, colour and label. Blender
adds a reflection of the can in the glossy floor and softer metal rims;
Three.js has none of the reflection.

- Works: a real label texture wrapped right round, metal ends, a
  turning can, a light moving across it, a cool rim light, a glossy
  floor, clean edges.
- Weak: the label reads flat (the clear coat gives little visible
  sheen), the sweep of the light across the label is hard to see, the
  floor reflection is faint, the can sits a little dull in a dark frame.
  It looks like a clean product visual, not like an advertisement.

### Fixes that mattered, in order

1. Both engines drew the same wrong beans first: Three.js showed only
   dark crescents. Cause: instanced meshes were culled by a bound taken
   before the instances moved. `frustumCulled = false`.
2. The can's triangles faced inward (checked by signed volume); fixed
   and made a test.
3. Exposure: the first frames were clipped to a flat peach. Key light
   2.6 to 1.5, then 2.0 with the environment at 0.4 and a darker table.
4. Beans first looked like glazed almonds (orange, glossy). Darker
   base, less clear coat, deeper crease: roasted-bean look.
5. Beans first flew 100 cm away and kept moving. Invisible walls,
   higher rolling damping, sleeping, lower drop height.
6. Cycles motion blur needs motion between frames: the simulation is
   recorded per frame and keyed linearly; Blender 5 keeps its curves in
   layered actions, which the script handles.
7. Three.js motion blur showed ghosts with 24 passes; the pass count
   now rises with on-screen movement (up to four times).

## Invariants measured (tests)

In `tests/`: the schema refuses with reasons; the same seed gives the
same start and a different seed a different one; no bean below the
surface, none outside the walls, all at rest at the end, none
interpenetrating by more than a skin; the same frame twice is pixel for
pixel identical in both engines; brightest and darkest regions in range
and not clipped; edge softness against a one-sample render is at least
1.25 times higher; a falling bean's blurred streak is at least 1.4 times
taller than the same bean at rest; a transparent render has alpha 0 in
the corners and 255 on the object; the two engines agree on mean
brightness of the same shot within 0.12. Render tests run when the
engine is found and print a reason when it is not. PNG bytes are not
used for the identity test (the files differ in metadata) but decoded
pixels are.

## Licence reading (not legal advice)

I could not read Blender's licence page: `blender.org/about/license/`
returned an access error from here (403 / a browser check), so what
follows is my understanding, not a quotation from that page. Blender is
released under the GNU General Public Licence (the `bpy` wheel states
GPL-3.0). As I understand it, the images and videos made with Blender
are the maker's own and carry no licence obligation; a service that
starts Blender as a separate program and ships none of it, so that its
own code is not combined with Blender, has nothing to publish. Handing
out Blender itself (in an image, an installer, or a download) is what
brings the GPL's duty to offer the source. Importing `bpy` into the
product's own process and distributing that would be a combination:
this package starts it as a separate process from a separate virtual
environment for that reason. Someone should confirm this against the
page itself before the render service ships.

## What the render service will need

- CPU: Cycles and SwiftShader both use every core; 4 vCPU gives the
  figures above, so a 4 s 1080 by 1920 shot is a job of 30 to 90
  minutes. A GPU (Cycles on CUDA/OptiX, Eevee, or hardware WebGL) is
  the single biggest lever and was not available to measure.
- Memory: Blender held 0.7 to 2 GB at 1080 by 1920 with 150 beans;
  Chromium with the float buffers about 1 to 2 GB. 4 GB per job is safe.
- Disk: PNG frames 0.7 to 3 MB each; encode and delete.
- Software: Python 3.13 and the `bpy` wheel (427 MB); Node 22;
  Chromium (pre-installed); FFmpeg for encoding.
- Jobs are one process each and deterministic, so they can be queued
  and retried.

## Recommendation

- **Blender (Cycles)** for the final frame of a hero shot where light,
  contact shadows, reflections and bean-to-bean shading must be right,
  where the render may take an hour and a person looks at a close
  frame. Weak: slow, heavy to install, GPL.
- **Three.js** for everything that has to be fast, repeatable, small,
  previewed, or lives in a page (the studio's other components use
  the same browser): product turns, logo or object reveals, many-object
  scenes, social cuts. It gets true depth of field, motion blur and soft
  shadow by accumulation at 3 to 8 times the speed of Cycles here. Weak:
  no light between touching objects, so heaps look less real.
- Physics: Rapier in Node for both when a shot must match across
  engines (`--tracks` feeds the same motion to either).
- Liquids: not attempted. Blender's fluid solver is the only candidate
  here and would run for hours on this machine; Three.js has no fluid
  solver of this kind. I would treat a pour as Blender-only and a
  separate unit.

## What the studio's renderer must accept

A 3D shot is footage with a known size and rate. Either:

1. a folder of `frame_0001.png`, `frame_0002.png`, ... (8-bit RGBA
   PNG, straight alpha, sRGB, the canvas size, numbered from 1, the
   canvas frame rate), or
2. a video file: H.264 MP4 (opaque) or VP9 WebM with alpha. `encode()`
   in `src/encode.ts` makes either.

The caller needs the path, the frame rate and the number of frames (the
CLI writes `report.json` next to the frames). The studio's component
should treat it like any footage source: place, trim, speed, grade.

## Not done, and risks

- Cycles at 64 and 128 samples; Eevee quality; a liquid pour; Blender
  pack sequence beyond frame 85; the full 1080 by 1920 sequences
  (only single frames, timed above); frames every 6 across every full
  sequence; ambient occlusion in Three.js; the wall line in the heap.
- A shot built on one machine's CPU may not match to the pixel on
  another (the same machine type gives identical pixels in the tests;
  different CPUs can change floating-point order).
- Software GL is slow and a GPU change in the service would need the
  Chromium flags revisited.
- Adding the package as a workspace entry changes `pnpm-workspace.yaml`
  and the lockfile; it may conflict with the other worker's package.
