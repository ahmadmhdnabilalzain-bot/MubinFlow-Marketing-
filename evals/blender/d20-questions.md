# Questions: depth wave D20, part one

Expert and selection questions on the 2026-12-14 additions to the
Blender pack (`bpy` 5.3.1 on Python 3.13; Blender 4.0.2 where named).
Types: expert (E), selection (S), factual (F).

### E1
(E) On a four-sphere test scene, which was better: 16 samples denoised
or 256 samples undenoised?

Expected answer: 16 denoised (1.2 s, error 0.0097) beat 256 undenoised
(15.6 s, error 0.0145); denoised error flattened near 0.006 to 0.007.
File: `cycles-settings-measured.md`

### E2
(E) What did the adaptive noise threshold cost and buy at max 1,024
samples?

Expected answer: 0.1: 4.0 s, error 0.0235; 0.03: 13.9 s, 0.0112; 0.01:
29.0 s, 0.0086. A film's 0.02 to 0.03 sits on the knee.
File: `cycles-settings-measured.md`

### E3
(S) A film shot and a locked hero still: which settings each?

Expected answer: Film: threshold 0.02 to 0.03, max 256, denoise with albedo
and normal. Hero still: 0.01 and 1,024 or more, for that frame only; not
the 4,096 default on every frame.
File: `cycles-settings-measured.md`

### E4
(E) What did the light tree do with 200 point lights at 64 samples?

Expected answer: On: 12.5 s, error 0.0349; off: 10.6 s, error 0.0390 (18%
more time, 11% less error).
File: `cycles-settings-measured.md`

### E5
(E) Did denoiser quality FAST, BALANCED and HIGH differ in time?

Expected answer: No: 12.6, 13.0 and 13.0 s with errors 0.0126, 0.0125,
0.0120: leave HIGH on.
File: `cycles-settings-measured.md`

### E6
(E) What did the albedo and normal passes cost and buy?

Expected answer: 12.9 s and 0.0131 (RGB) to 14.1 s and 0.0120 (both): 9%
time for 8% less error, and they keep edges.
File: `cycles-settings-measured.md`

### E7
(E) What does clamp indirect cost?

Expected answer: Mean brightness 0.5558 (off), 0.5533 (10), 0.5482 (3),
0.5406 (1): every step removes energy.
File: `cycles-settings-measured.md`

### E8
(S) Fireflies in a night city: first lever?

Expected answer: Clamp indirect, then lamp strengths and rough road layers;
not more samples.
File: `cycles-settings-measured.md`

### E9
(E) Total bounces 2 to 12 in the simple scene?

Expected answer: Time 3.7 to 3.9 s; mean brightness stopped changing after 4:
deep paths pay only in interiors, glass stacks and volumes.
File: `cycles-settings-measured.md`

### E10
(E) How was `cycles-settings.md` checked today?

Expected answer: All 110 listed settings matched `bpy` 5.3.1 (names, types,
defaults) and none of the Cycles properties was missing.
File: `cycles-settings.md`

### E11
(S) Glass and a skyline, a light scene and a scene over 48 GB?

Expected answer: Cycles on a 48 GB card; the RTX 4090 for a light scene in
24 GB; the A100 80 GB for a heavier one.
File: `render-engines-and-cost.md`

### E12
(E) Which prices were re-read and what was new?

Expected answer: 4090 USD 0.89, L40S 1.09, A100 PCIe 2.09 an hour, unchanged;
an RTX 5090 with 32 GB at USD 1.39 appeared.
File: `render-engines-and-cost.md`

### E13
(S) More than one rented machine?

Expected answer: Flamenco (GPL-3.0 manager and workers); not hand-split ranges.
File: `render-engines-and-cost.md`

### E14
(E) Name three API changes between 4.0.2 and 5.3.1 found by the probe.

Expected answer: `sequences_all` became `strips_all`; `scene.node_tree` gave
way to `compositing_node_group`; `use_nodes` reads True by default in 5.3.1.
File: `python-headless.md`

### E15
(S) Scripted renders on the rented machine: which build?

Expected answer: The official tarball or `bpy` pinned to the job's version; not
the distro package (4.0.2, two majors behind).
File: `python-headless.md`

### E16
(E) What should a job's first line do?

Expected answer: Print `bpy.app.version_string` and branch or refuse.
File: `python-headless.md`

### E17
(S) A cut with a dissolve and sound, and a plain join?

Expected answer: Recipe 1 on the sequencer; FFmpeg concat or xfade for a plain
join with no grade or layering.
File: `python-recipes.md`

### E18
(E) Which check after a render?

Expected answer: Probe the file, count frames, view one frame; the exit code
stays 0 on some failures.
File: `python-recipes.md`

### E19
(E) What did the licence re-read find?

Expected answer: None of 44 repositories' licences or last-push dates differed
from the verdicts; OpenScatter is archived; `NOASSERTION` means custom text.
File: `repos-and-add-ons.md`

### E20
(S) A real place and an invented Gulf city?

Expected answer: BlenderGIS with the ODbL credit; the agency's own
geometry-nodes layout with generators studied for method.
File: `repos-and-add-ons.md`

### E21
(E) Which repositories have no licence on their record?

Expected answer: Blosm, Smashing, InAIte, freemocap_tools and the Rhubarb
Blender wrapper: nothing may be copied.
File: `repos-and-add-ons.md`

### E22
(E) What is Rhubarb's licence and who owns its output?

Expected answer: MIT, read from LICENSE.md; the lip-sync data belongs to the
user.
File: `repos-b3.md`

### E23
(S) Mocap from video, and bodies?

Expected answer: A permissive pose model (MediaPipe, Apache-2.0) with own
retarget; MPFB2 with licences read per asset; not an AGPL stack inside a
client product.
File: `repos-b3.md`

### E24
(S) A car rig and fluid bursts?

Expected answer: Rigacar (GPL, used as a tool) or the agency's path rig;
FLIP Fluids or Mantaflow; not an unlicensed rig.
File: `repos-vehicles-action.md`

### E25
(E) Camera shake data and code licences?

Expected answer: Shake data CC0 and code GPL.
File: `repos-vehicles-action.md`

### E26
(E) Blender's built-in H.264 against FFmpeg on 50 frames?

Expected answer: 43.8 KB, SSIM 0.9862, GOP 15, index at the end; FFmpeg CRF 18:
57.5 KB, 0.9887. Blender's tags were correct (bt709, tv).
File: `delivery-and-export.md`

### E27
(S) A social file and a quick review file?

Expected answer: Frames then FFmpeg with faststart and tags; the built-in
encoder is fine for a review file only.
File: `delivery-and-export.md`

### E28
(E) Why not trust `use_nodes` in 5.3?

Expected answer: It reads True without a tree; the group is
`compositing_node_group`, both marked for removal in 6.0.
File: `compositor-nodes-io.md`

### E29
(S) Rendered passes into a grade?

Expected answer: Group input or Render Layers as the build provides; File
Output with named slots for several outputs; FFmpeg for plain frame work.
File: `compositor-nodes-io.md`

### E30
(S) A key and a subject that is not on a screen?

Expected answer: Keying node on a clean evenly lit plate; a mask or
rotoscoping otherwise.
File: `compositor-nodes-matte-transform.md`
