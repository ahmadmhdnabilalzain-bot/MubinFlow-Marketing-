# Questions

Factual questions an agent must answer from the pack.

### Q1
Which Blender version does this pack target, and when was it released?

Expected answer: Blender 5.3, released on 10 November 2026.
File: `python-headless.md`

### Q2
In what order must command-line arguments be given when rendering headless,
and why?

Expected answer: They run in the order given. Load the file first, then set
the output path, then give the render command; a frame render before the
output path is set, or an output path set before the file loads, is lost.
File: `python-headless.md`

### Q3
Which flag makes a failed script return a non-zero exit code?

Expected answer: `--python-exit-code N` (0 to 255) sets the exit code when a
Python exception is raised in a command-line script.
File: `python-headless.md`

### Q4
What happens to the audio device in background mode and how is it re-enabled?

Expected answer: It is disabled by default; pass `-setaudio Default`. A
render's mixdown does not need the device.
File: `python-headless.md`

### Q5
What did the sequencer Python API rename in 4.4, and what time properties
changed in 5.1?

Expected answer: `sequences` and `sequences_all` became `strips` and
`strips_all`. In 5.1, `frame_duration` became `content_duration` and
`animation_offset_start` became `content_trim_start`; old names go in 6.0.
File: `python-headless.md`

### Q6
What is different about the default compositor tree in 5.3?

Expected answer: It is a Group Input connected to a Group Output with no
Render Layers node, because the compositor uses an effects stack of node
groups. A script that expects a Render Layers node breaks.
File: `python-headless.md`

### Q7
Which transitions (joins) does the finishing engine build, and what happens
to any other?

Expected answer: dissolve, dip, push, slide, wipe, zoom, whip, light-leak and
luma. Any other kind is refused by name.
File: `engine-support.md`

### Q8
Name four things the engine refuses today.

Expected answer: A grade inside a mask (local); stabilising and denoising
(fix); the studio finish steps (finish); skin protection in a look; and the
audio of ramped, held, reversed or not-100% clips. Any four.
File: `engine-support.md`

### Q9
Where does the sequencer render and where does the compositor run in the
engine?

Expected answer: The sequencer renders on the CPU; the compositor runs on the
GPU only where nvidia-smi lists one, else CPU. The report names the device
(deviceUsed).
File: `engine-support.md`

### Q10
What is the rule for cutting a noisy clip when the engine cannot denoise?

Expected answer: Denoise in a separate pass (compositor Denoise node) and feed
the clean file as the source; do not cover noise with grain.
File: `engine-support.md`

### Q11
Which view transform is recommended when a brand colour must survive a
product render, and why?

Expected answer: Khronos PBR Neutral, designed to keep sRGB base colours
faithful under grey-scale light, aimed at product photography.
File: `colour-ocio-aces.md`

### Q12
What are the requirements for saving an HDR video, and the default choice?

Expected answer: Display set to Rec.2100 PQ or HLG; codec H.265 or AV1; bit
depth 10 or 12. 10-bit with PQ is the safest default. HDR video uses 100 nits
diffuse white.
File: `colour-ocio-aces.md`

### Q13
In what order does Blender look for an OpenColorIO configuration?

Expected answer: BLENDER_OCIO, then OCIO, then the active project
configuration, then Blender's bundled configuration, then the fallback.
File: `colour-ocio-aces.md`

### Q14
What does 5.3 add for colour spaces in Python and why does it matter?

Expected answer: `interop_id` on colour spaces (for example
srgb_rec709_display). Compare interop IDs, not names, so scripts work with any
modern OCIO config.
File: `colour-ocio-aces.md`

### Q15
What is the view transform for footage whose look is already baked in?

Expected answer: Standard, which does no extra conversion beyond the display.
File: `colour-ocio-aces.md`

### Q16
Why can Arabic not be set in Blender text objects, and what is the pipeline?

Expected answer: Blender's text engine is left to right with no complex shaping,
so Arabic is drawn as isolated letters in the wrong order in 3D text, text nodes
and sequencer text strips. Shape the text in a tool that does, export as alpha
picture or film, import as a layer, and have automated readers check it (OCR
read-back, shaping check, reader panel, Arabic gate). File: `arabic-and-uae.md`

### Q17
What are the minimum tracks for a camera solve, and what error is accepted?

Expected answer: At least eight common tracks on both keyframes; accept under
0.5 pixel average error, repair between 0.5 and 1, redo above 1 (judgment).
File: `tracking-and-stabilisation.md`

### Q18
What is the zoom budget for 2D stabilisation?

Expected answer: 5 to 8% is invisible; above about 12% resolution loss shows
on 1080p from a 1080p source (judgment). Autoscale finds the least zoom but
over-zooms on very jumpy shots.
File: `tracking-and-stabilisation.md`

### Q19
What is the multicam workflow in the sequencer?

Expected answer: Add the camera strips, sync by waveform or a movement, add a
Multicam Selector strip above the camera channels, cut with keys 1 to 9 during
playback, then fine-tune handles of neighbouring selector strips; use proxies
for playback.
File: `vse-cutting.md`

### Q20
Which Blender 5.3 sequencer features are new?

Expected answer: A ripple editing framework (Ripple Delete Shift+X, Ripple
Trim Shift+Q/W), rewritten Blade tool, initial OpenTimelineIO import and
export, strips not clamped to content by default, optional hardware decoding
off by default.
File: `vse-cutting.md`

### Q21
What are the proxy defaults?

Expected answer: Proxies are stored by default in `<footage
path>/BL_proxy/<clip name>`; a proxy render size in the View tab enables them
for all strips; quality is a percentage. Final renders must not use proxies.
File: `vse-proxies-sync-framerates.md`

### Q22
What is the ceiling of free DaVinci Resolve compared with Studio?

Expected answer: Free: virtually all 8-bit formats up to 60 fps and UHD.
Studio ($295): 10-bit up to 120 fps, beyond 4K, temporal and AI noise
reduction, magic mask, text-based editing.
File: `vse-versus-resolve-premiere.md`

### Q23
Which GPU prices does the pack use for cost estimates?

Expected answer: Runpod Secure Cloud, billed per second: RTX 4090 USD 0.89 an
hour (24 GB), L40S 1.09 (48 GB), A100 PCIe 2.09 (80 GB), read 2026-12-10.
File: `render-engines-and-cost.md`

### Q24
How is a render cost estimated?

Expected answer: Time three frames (first, hardest, last) on the target
machine, then slowest frame time x frame count / 3,600 x price per hour, plus
20% (judgment).
File: `render-engines-and-cost.md`

### Q25
When should a film use Cycles rather than EEVEE?

Expected answer: Glass, liquid, gloss and chrome; bounce-lit interiors;
dispersion; frames that must match photography. EEVEE is a rasteriser with
screen-space limits and suits graphics, flat-lit and stylised work.
File: `render-engines-and-cost.md`

### Q26
Is the DLSS denoiser usable for final renders?

Expected answer: No. In 5.3 it is a viewport denoiser on NVIDIA GPUs and needs
driver 620 or newer; final renders use Open Image Denoise or OptiX.
File: `render-engines-and-cost.md`

### Q27
What does the Denoise node need to keep detail?

Expected answer: The Denoising Albedo and Denoising Normal passes (enable
Denoising Data in the view layer); without them the result is softer.
File: `lens-and-finish-effects.md`

### Q28
Is the Film Grain node usable in a Blender 5.3 job?

Expected answer: No. The latest manual documents it, but it is absent from the
5.3.1 module (adding it fails). Build grain from a noise texture or add grain
in the delivery encode. Bloom is a Glare type and a one-click effect in the
effects stack.
File: `lens-and-finish-effects.md`

### Q29
Where does loudness work happen and what is the rule if only sound changes?

Expected answer: On the exported audio outside Blender with a BS.1770 meter,
to the destination's target; if only sound changes, swap the audio and do not
repeat the picture render.
File: `sound-in-blender.md`

### Q30
What are the allowed bit depths and the CRF range in Blender's output?

Expected answer: 8 for all, 10 for H.264, H.265 and AV1, 12 for H.265 and AV1;
CRF 0 to 51 for H.264, H.265 and AV1 (0 is lossless).
File: `delivery-and-export.md`

### Q31
Why render to an image sequence first?

Expected answer: A movie file that fails midway can be unplayable; frames
restart from the failure, and re-encoding is far faster than re-rendering.
File: `delivery-and-export.md`

### Q32
Who scores a Blender finish and what holds a piece?

Expected answer: The Quality Reviewer agent, not the maker; the agent reports
measures only. Any 'below' from the five-leaders questions refuses the piece and
any 'not judged' holds it. File: `judging-a-finish.md`

