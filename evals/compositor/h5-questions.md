# Questions: compositor, unit H5 (part 1)

Technical questions on the H5 files: matte, camera match, depth, set,
elements and tools. Depth is in each heading; selection questions give a
brief and ask which approach and why not the others.

### Q1 (basic)
Which green-screen despill limit moved a lime-coloured tone least in the run
here, and by how much?

Expected answer: The max limit g = min(g, max(r, b)) moved (0.60, 0.62, 0.20) by
0.02; the average limit moved it by 0.22. Start with max. [S7213] [S7208] File:
`library/h5/matte-craft-2.md`

### Q2 (expert)
A despill removes the excess green but the edge looks grey on the new warm
background. What was missed and what fixes it?

Expected answer: The removed green was replaced by nothing. Add the spill amount
times the new background tone back, so the edge takes the new scene's colour;
then edge extend and light wrap. File: `library/h5/matte-craft-2.md`

### Q3 (basic)
What does a core matte fix and what does it not fix?

Expected answer: The inside: holes where the subject is near the screen colour.
Run here: interior error 0.0128 became 0.0000; the edge band stayed at 0.0342
against 0.0341. The rim needs its own edge work. File: `library/h5/matte-
craft-2.md`

### Q4 (expert)
A core matte is eroded by 31 px and a dark ring appears. Why, and how do you
find it?

Expected answer: The core ends before the soft edge starts, leaving a gap the
max does not fill. View the matte alone, then the comp on a mid-grey; erode by
about the soft edge's width. File: `library/h5/matte-craft-2.md`

### Q5 (basic)
Why must hair never be cut by a sharp roto line?

Expected answer: A sharp line cuts the strands and leaves a hard rim. Use an
edge key on a blurred screen, a luma key of the hair and add the hair back over
the despilled edge. File: `library/h5/matte-craft-2.md`

### Q6 (expert)
A roto of a moving person chatters at the edge though the subject is still. What
do you check?

Expected answer: Too few shapes keyed too rarely, or one big shape for a whole
body. Split into limbs, key every 4 to 8 frames, check halfway between, play at
half speed and run the flicker measure. File: `library/h5/matte-craft-2.md`

### Q7 (selection)
A talking-head shot, no screen, HD, hair in soft light, a paid job. Which matte
route and what licence step?

Expected answer: A matting model for people first (Robust Video Matting runs 104
FPS at HD on a GTX 1080 Ti [S7201]) then check the rim, holding what fails;
read the licence
today (GPL-3.0 code) and log it. Not MatAnyone (non-commercial) and not roto
from scratch. File: `library/h5/ai-matting.md`

### Q8 (selection)
A moving product with no screen, one object, a first-frame click is easy. Which
model route and why not Robust Video Matting?

Expected answer: SAM 2 with click prompts and a trimap step; RVM is built for
human subjects [S7200] [S7201]. File: `library/h5/ai-matting.md`

### Q9 (expert)
Why is a SAM 2 mask not yet a matte, and what turns it into one?

Expected answer: A mask is binary or nearly so; hair and motion blur need
partial alpha. Build a trimap band round the edge and run a matting or refine
step, then edge extend and soften by the blur length. File: `library/h5/ai-
matting.md`

### Q10 (basic)
Which two models in the pack carry a non-commercial licence, and what does that
mean for a paid job?

Expected answer: MatAnyone and ProPainter (S-Lab licence 1.0) [S7205] [S7204].
Not used on a paid job without written permission; Depth Anything V2 Base and
Large are CC-BY-NC-4.0 too [S7202]. File: `library/h5/ai-matting.md`

### Q11 (expert)
Why was no model run in this unit, and how does the file say a model result is
accepted?

Expected answer: No GPU and no weights; weights are binaries the brief forbids
downloading. Results are held for machine check with frame ranges and pass the
flicker and edge measures first. File: `library/h5/ai-matting.md`

### Q12 (selection)
A glass bottle on a still, white background, client wants it on a new
background. Which method and which fails?

Expected answer: Glass is not keyed: refraction is the problem, so ask for the
client's photograph of the bottle in a setup that matches the new background. A
still cut-out model such as BiRefNet (MIT) fails on glass by giving an opaque
result [S7206]. File: `library/h5/ai-matting.md`

### Q13 (basic)
State the order for an undistorted comp and why overscan is needed.

Expected answer: Undistort the plate, comp straight, redistort with the same
numbers. Undistorting pushes corners out: k1 -0.10 moved them 42 px (2.2% of
width) at 1920; render extra on each side. File: `library/h5/camera-match.md`

### Q14 (expert)
A strong barrel distortion (k1 -0.25) does not round-trip exactly. What was
measured and what is the rule?

Expected answer: OpenCV's default inverse returned corners within 0.31 px
(0.00005 px at k1 -0.10) because the inverse is iterative. Redistort with the
same tool that undistorted, and check a grid. File: `library/h5/camera-match.md`

### Q15 (basic)
Give the thin-lens blur disc formula and its value for 50 mm f/2.8 focused at 3
m with a background at 20 m on a 24.89 mm sensor at 4096 px.

Expected answer: c = f squared x |S2 - S1| / (N x S2 x (S1 - f)); 0.257 mm, 42
px [S7223]. File: `library/h5/camera-match.md`

### Q16 (selection)
A product on a table at 1 m in a 35 mm f/2 shot, and a skyline plate at 5 km.
Which match gets the effort in each?

Expected answer: The table shot: defocus and bokeh from the formula; haze is
negligible at 1 m. The skyline: haze and black lift, distortion; defocus barely
matters. File: `library/h5/camera-match.md`

### Q17 (expert)
Why is a gaussian blur wrong for a lit out-of-focus background?

Expected answer: A real defocused highlight is a disc with the aperture's shape;
a gaussian removes it. Use a disc or polygon blur. File: `library/h5/camera-
match.md`

### Q18 (basic)
How long is the blur of a 60 px per frame move at 180 degrees?

Expected answer: 30 px: speed x angle / 360 [S7222]; exposure at 25 fps is 1/50
s. File: `library/h5/camera-match.md`

### Q19 (expert)
The frame rate is doubled by added frames and the shutter was 180 degrees. What
is the look and what do you do?

Expected answer: Each new frame keeps the old exposure, so the effective
shutter is 360 degrees: softer. Say it in the pass, add blur if the look must
match, or accept it. File: `library/h5/camera-match.md`

### Q20 (expert)
A phone shot has a fast pan. Which order of fixes and why?

Expected answer: Rolling shutter first, then stabilise, then track and solve;
stabilising first changes the skew, and a solve on skewed frames fails [S7221].
File: `library/h5/camera-match.md`

### Q21 (basic)
A bar moves 40 px per frame, readout half the frame time, 1080 rows. How far
does it lean and what fixes it?

Expected answer: 20 px across 1080 rows (1.06 degrees); shift each row back by
speed x readout share x row / height; it came back within 1 px. File:
`library/h5/camera-match.md`

### Q22 (expert)
At 8 km visibility, how much contrast does a building 5 km away keep and from
what model?

Expected answer: About 9%: t = exp(-3.912 x d / visibility), a convention; at
500 m it keeps 0.78 [S7224]. File: `library/h5/camera-match.md`

### Q23 (basic)
Why does the file warn against taking haze colour from the sky?

Expected answer: In a UAE dust haze the distant haze is warmer than the sky
overhead [judgment; dust storms are frequent, S7226]. File: `library/h5/camera-
match.md`

### Q24 (expert)
Depth from a model is smoothed before normals. What numbers support this?

Expected answer: On a sphere with 0.5 px depth noise the raw normals had a
median error of 8.7 degrees and 0.7 after a 3 px gaussian; at 2 px noise: 31.5
and 2.0 degrees. File: `library/h5/relight-with-depth.md`

### Q25 (basic)
Which licence terms apply to the Depth Anything V2 sizes?

Expected answer: Small: Apache 2.0; Base, Large and Giant: CC-BY-NC-4.0 [S7202].
File: `library/h5/relight-with-depth.md`
