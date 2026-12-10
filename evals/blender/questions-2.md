# Questions, part 2

More factual questions an agent must answer from the pack.

### Q33
What happens when a render needs a GPU context on a machine without the
graphics libraries, and how is it avoided?

Expected answer: The process aborts with exit code 134 and the message that
libEGL.so.1 cannot be opened (Vulkan 1.1 also fails). EEVEE and the GPU
compositor trigger it. Set render.compositor_device to CPU, turn compositing
off where unneeded, or use Cycles on the CPU.
File: `headless-troubleshooting.md`

### Q34
What is the default compositor device and what did setting it to CPU do in the
test?

Expected answer: The default is GPU. With no GPU context a compositing render
aborted; with compositor_device set to CPU the compositor ran and changed the
image.
File: `render-output-settings.md`

### Q35
Why does assigning the FFMPEG file format raise a TypeError, and what is the
fix?

Expected answer: image_settings.media_type is still IMAGE, which does not list
FFMPEG. Set media_type to VIDEO first, then file_format to FFMPEG.
File: `render-output-settings.md`

### Q36
Which silent failures does a 5.3.1 headless job have?

Expected answer: Adding a sound or movie strip with a missing file raises no
error; a reversed frame range returns FINISHED; a missing output folder is
created silently; a compositor that is not wired changes nothing. Check files
on disk and compare frames.
File: `headless-troubleshooting.md`

### Q37
What error does a container and codec mismatch give, and what remains on disk?

Expected answer: RuntimeError: Could not initialize streams, probably
unsupported codec combination (for example WEBM with H264). A partial output
file is left; delete it before retrying.
File: `headless-troubleshooting.md`

### Q38
What error does an odd frame size give?

Expected answer: RuntimeError: width not divisible by 2 (for 321 x 180). Round
width and height to even numbers.
File: `headless-troubleshooting.md`

### Q39
Which scene API names are marked for removal in Blender 6.0?

Expected answer: Scene.compositing_node_group and Scene.use_nodes, and
frame_final_start and frame_final_end on effect strips (a transition). They
still work in 5.3.1.
File: `headless-troubleshooting.md`

### Q40
Where are compositor node settings in 5.3?

Expected answer: Mostly in input sockets, for example
node.inputs['Threshold'].default_value; menu options are string sockets that
take the display name, and a wrong value's error lists the valid choices.
File: `compositor-nodes-color.md`

### Q41
Name the Glare node types in 5.3.1.

Expected answer: Bloom, Ghosts, Streaks, Fog Glow, Simple Star, Sun Beams and
Kernel; quality is High, Medium or Low.
File: `compositor-nodes-alpha-math-filters.md`

### Q42
What are the Cycles defaults read from a fresh 5.3.1 scene?

Expected answer: 4096 samples with adaptive sampling on at threshold 0.01,
Open Image Denoise with RGB, albedo and normal input, prefilter Accurate,
quality High, automatic tiles of size 2048, time limit 0 (none).
File: `cycles-settings.md`

### Q43
Which effect strip types can new_effect create, and which old one is gone?

Expected answer: CROSS, ADD, SUBTRACT, ALPHA_OVER, ALPHA_UNDER, GAMMA_CROSS,
COMPOSITOR, MULTIPLY, WIPE, GLOW, COLOR, SPEED, MULTICAM, ADJUSTMENT,
GAUSSIAN_BLUR, TEXT, COLORMIX. The Transform effect was removed in 5.0; use
the strip transform.
File: `strip-reference.md`

### Q44
Which strip modifier types exist, and which are for sound?

Expected answer: BRIGHT_CONTRAST, COLOR_BALANCE, COMPOSITOR, CURVES,
HUE_CORRECT, MASK, TONEMAP, WHITE_BALANCE for picture; SOUND_EQUALIZER, PITCH
and ECHO for sound. The compositor modifier always uses the CPU compositor.
File: `effect-and-modifier-reference.md`

### Q45
What are the wipe transition types?

Expected answer: SINGLE, DOUBLE, IRIS and CLOCK, with a blur width, an angle
and a direction of IN or OUT.
File: `effect-and-modifier-reference.md`

### Q46
What are the default and limits for GOP size, B-frames, audio rate and audio
bitrate?

Expected answer: GOP 25 (0 to 500); max B-frames 0 (0 to 16); audio sample
rate 48000 (8000 to 192000); audio bitrate 192 (32 to 2048).
File: `encoding-and-colour-settings.md`

### Q47
What are Blender's FFmpeg containers and audio codecs?

Expected answer: Containers: MPEG4, MKV, WEBM, AVI, DV, FLASH, MPEG1, MPEG2,
OGG, QUICKTIME. Audio: NONE, AAC, AC3, FLAC, MP2, MP3, OPUS, PCM, VORBIS.
File: `encoding-and-colour-settings.md`

### Q48
What did the test render of a 110-frame edit at 25 fps with a tone produce?

Expected answer: H.264 640 x 360 at 25 fps, 110 frames (4.400 s), AAC 48 kHz
stereo of 4.416 s; the 16 ms difference is encoder padding, inside one frame.
File: `python-recipes.md`

### Q49
What is the size and Python version of the bpy 5.3.1 wheel?

Expected answer: About 427.6 MB, CPython 3.13 (cp313), manylinux_2_28 x86-64;
it imports in about 0.4 s.
File: `python-recipes.md`

### Q50
What does Defocus f-stop 128 mean?

Expected answer: Perfect focus (infinity); half the value doubles the blur
radius. Defocus is a post-process simulation from a Z input.
File: `compositor-nodes-alpha-math-filters.md`

### Q51
Which Blender compositor and sequencer features need a GPU, and what does the
product engine do?

Expected answer: The default compositor device is GPU; EEVEE needs a GPU
context. The sequencer renders on the CPU; the engine runs the compositor on a
GPU only where nvidia- smi lists one and reports deviceUsed.
File: `engine-support.md`

### Q52
What does the Convert Colorspace node list include for cameras?

Expected answer: ARRI LogC3 and LogC4, Apple Log, BMDFilm WideGamut, CanonLog2
and 3, D-Log, DaVinci Intermediate, ACEScg, ACEScc and ACEScct, among others.
File: `compositor-nodes-color.md`
