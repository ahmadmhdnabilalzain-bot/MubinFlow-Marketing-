# Questions: colour-grading, unit M8 (tools and hand-off depth), part 1

Technical questions on `library/m8/`. Depth is in each heading: basic,
expert or selection (given a brief, which approach and why not the
others). The answer and the file that hold it follow each question.

### Q1 (basic)
Which OpenColorIO tool bakes a LUT file from a colour path, and which
two ways can it be driven?

Expected answer: `ociobakelut`. From a config (an input space, then an
output space or a display and view) or config-free (CDL numbers and
existing LUT files) [S10700][S10701]. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q2 (basic)
Why does a linear-light input need a shaper space in a baked LUT?

Expected answer: a LUT cube takes inputs from 0 to 1 and linear values
run far above 1, so a shaper (a 1D prelut) maps them to 0 to 1 first
[S10700]. File: `library/m8/ocio-tools-and-lut-baking.md`

### Q3 (expert)
`ociobakelut --help` lists `clf` as a format. What happens if you bake
to it in 2.6.0, and what do you do instead?

Expected answer: it stops with "File format clf does not support
baking". Bake a `.cube` and convert it with `ociomakeclf`. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q4 (expert)
A 17-point cube baked from ACEScg to "sRGB Encoded Rec.709 (sRGB)" has
2,998 of 4,913 rows outside 0 to 1. Why, and how is it caught?

Expected answer: a space-to-space bake is not a display transform, so
out-of-gamut colour gives negative or over-range values. Run
`lut-check.mjs`, which flags rows outside 0 to 1 and the grey axis
offset. Use a view transform for a display LUT. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q5 (basic)
What did `ociocheck` print for the built-in `ocio://default` config?

Expected answer: it listed the spaces, displays and views and ended
with "Tests complete" and one warning, an invalid InteropID
(`g24_rec709_scene`) on "Gamma 2.4 Encoded Rec.709". A warning is
reported, not hidden. File: `library/m8/ocio-tools-and-lut-baking.md`

### Q6 (expert)
A CDL (slope 1.1, 1.0, 0.9; offset 0.01, 0, -0.01; saturation 1.1) was
baked to a 17-point cube. What were the direct and cube results on the
pixel C08060?

Expected answer: direct 220.8, 126.5, 77.9; FFmpeg `lut3d` tetrahedral
220, 126, 77; `nearest` 219, 126, 77. Within one 8-bit code. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q7 (basic)
What is the default `interp` of FFmpeg `lut3d`, and what are the
others?

Expected answer: tetrahedral; also nearest, trilinear, pyramid and
prism [S10702]. File: `library/m8/ffmpeg-colour-filters.md`

### Q8 (expert)
What does `eq=brightness=0.1` do to a black (16) and a white (235)
patch, and what should you use if the ends must hold?

Expected answer: black goes to 41 and white to 255, past legal range.
Use `curves` or `colorlevels`; a curve through `0/0 0.5/0.6 1/1` kept
16 and 235. File: `library/m8/ffmpeg-colour-filters.md`

### Q9 (basic)
What range do the `colorbalance` zone options take, and what does
`pl` do?

Expected answer: each of rs gs bs rm gm bm rh gh bh runs from -1 to 1;
`pl` is preserve lightness [S10702]. File:
`library/m8/ffmpeg-colour-filters.md`

### Q10 (expert)
On a bar frame the RGB-weighted luma mean was 101 of 255 and
`signalstats` YAVG read 103. Is that an error?

Expected answer: no. `signalstats` reads coded luma, which carries the
limited-range offset. Compare coded values to coded limits and RGB to
RGB. File: `library/m8/ffmpeg-colour-filters.md` and
`library/m8/measure-in-code.md`

### Q11 (basic)
Is `huesaturation=saturation=0.5` a multiplier?

Expected answer: no, it is a shift in a range of -1 to 1; hue runs from
-180 to 180. File: `library/m8/ffmpeg-colour-filters.md`

### Q12 (expert)
`colortemperature` was run at 4000 K and 9000 K on mid grey. What else
moved besides the cast, and what follows?

Expected answer: luma moved by 15 to 17 codes (126 to 109 and to 111)
at the default `pl`. Match luma after it. File:
`library/m8/ffmpeg-colour-filters.md`

### Q13 (basic)
How do you print per-frame YMIN, YAVG, YMAX and SATAVG for a whole
file?

Expected answer: `ffprobe -f lavfi -i "movie=f.mp4,signalstats"
-show_entries frame_tags=lavfi.signalstats.YMIN,... -of json`. Values
come as strings; parse them. File: `library/m8/measure-in-code.md`

### Q14 (expert)
A proxy has the same start timecode as its original. How can it still
be the wrong clip, and how do you see it?

Expected answer: a 25 fps conversion kept the timecode but read 25/1
and 50 frames against 24/1 and 48. A relink passes only if rate, frame
count, duration and start timecode all match. File:
`library/m8/grade-round-trip.md`

### Q15 (basic)
What do green, blue and red mean in ColorTrace's automatic mode?

Expected answer: green a match found, blue several candidates (often
overlapping timecode), red no match [S10703]. File:
`library/m8/grade-round-trip.md`

### Q16 (expert)
After a re-cut trims a clip, which identifiers still match, and what
must you still do after ColorTrace?

Expected answer: reel and source timecode survive a trim; record
timecode does not [judgment]. Open every blue and red clip by hand and
confirm. File: `library/m8/grade-round-trip.md`

### Q17 (basic)
How does a Parallel Mixer combine overlapping adjustments?

Expected answer: equally, whichever node is highest, like optical
mixing [S10703]. File: `library/m8/resolve-node-tree.md`

### Q18 (expert)
In a Layer Mixer, which input wins where adjustments overlap, and how
do you halve one layer's strength?

Expected answer: the lowest input wins. Set that node's Key Output Gain
(default 1.00) to 0.50 [S10703]. File: `library/m8/resolve-node-tree.md`

### Q19 (basic)
What is an Outside node?

Expected answer: a corrector with Key Input Invert on, added after a
node limited by a window or qualifier, to grade the rest of the frame;
Option-O [S10703]. File: `library/m8/resolve-node-tree.md`

### Q20 (expert)
Why must a qualifier node come before a desaturating node in a serial
chain?

Expected answer: the qualifier samples the image its input gives it;
after desaturation it has less colour to key, and the key is worse
[S10703]. File: `library/m8/resolve-node-tree.md`

### Q21 (basic)
What does the free Resolve cap, and what is Studio's listed price?

Expected answer: UHD 3840 x 2160 at 60 fps, virtually all 8-bit
formats; Studio is listed at 295 US dollars [S10704]. Studio needs the
owner. File: `library/m8/resolve-studio-colour-tools.md`

### Q22 (expert)
Name five Resolve FX the manual marks Studio only.

Expected answer: any five of Magic Mask v2, Noise Reduction, Color
Stabilizer, Film Grain, Film Look Creator, Lens Blur, Lens Flare, Lens
Reflections, Lens Distortion, Depth Map, Face Refinement, Relight,
Object Removal, Surface Tracker [S10703]. File:
`library/m8/resolve-studio-colour-tools.md`
