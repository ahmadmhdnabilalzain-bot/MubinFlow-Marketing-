# Questions: colourist, unit M8 (tools and hand-off depth), part 2

Continues `m8-questions.md`. Q31 to Q40 and Q42 are selection questions.

### Q23 (basic)
What are the Temporal NR controls' range for Frames Either Side, and
the default Motion threshold?

Expected answer: 0 to 5 frames either side (0 applies none); the
Motion threshold runs 0 to 100 with a default of 50 [S10703]. File:
`library/m8/resolve-studio-colour-tools.md`

### Q24 (expert)
What is the order rule for the Color Stabilizer, and the highlight
rule?

Expected answer: use it before grading; grading first gives
unpredictable results. In the colour page grade highlights to 1023 or
under, then put it on a node after that [S10703]. File:
`library/m8/resolve-studio-colour-tools.md`

### Q25 (basic)
How does Magic Mask take guidance, and what is the paint tool for?

Expected answer: blue clicks add, red clicks remove, tracked forward
and backward; the paint tool patches a few frames, and longer faults
are fixed by editing clicks [S10703]. File:
`library/m8/resolve-studio-colour-tools.md`

### Q26 (expert)
Four denoisers were scored by `psnr` against the clean test clip. Give
the order and the trap in reading it.

Expected answer: noisy 32.95 dB; `atadenoise` 33.04; `hqdn3d` 34.01
(37.17 at the stronger setting); `nlmeans` 41.62 but slowest (0.27 s
against 0.08 s). The synthetic clip has flat areas that flatter
`nlmeans`; judge on real footage at 100 per cent. File:
`library/m8/resolve-studio-colour-tools.md`

### Q27 (basic)
Under what licence are ArgyllCMS's tools, and what is its current
version?

Expected answer: AGPL; 3.5.0 (4 Feb 2026) on its home page [S10705].
The Ubuntu package ran here was 3.1.0. File:
`library/m8/probes-and-profiling.md`

### Q28 (expert)
An ICC file was written by `ociobakelut --format icc`. Is it a profile
of the client's screen?

Expected answer: no. It is a display-class profile of a computed path
(394,088 bytes, "mntr", RGB, Lab connection), not a measurement of any
screen. Never present it as one. File:
`library/m8/probes-and-profiling.md`

### Q29 (basic)
What does the colourist do on the Fairlight page?

Expected answer: nothing to the sound; the page is the audio workspace
[S10704]. The colourist checks the audio survives the render and tells
the film editor if a grade changes length or speed. File:
`library/m8/fusion-and-fairlight-touchpoints.md`

### Q30 (expert)
What does Reverse on the OCIO CDL Transform node do, and what is its
limit?

Expected answer: it attempts to remove the CDL change from baked footage;
not all colour correction can be undone [S10703]. File:
`library/m8/fusion-and-fairlight-touchpoints.md`

### Q31 (selection)
A client wants a monitor preview of an ACEScg render for the editor, and
the editor's tool takes a cube. Which route, and why not the others?

Expected answer: a view LUT baked with `ociobakelut` from the config,
with an ACEScct shaper, 33 points. Not a hand-built curve (drifts from
the config), not a space-to-space bake (no view transform, rows outside
0 to 1), not a 65-point cube unless a ramp bands. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q32 (selection)
A post house in another tool takes a grade with a window on the hand
and a curve. CDL, cube or render?

Expected answer: a rendered master and the node spec, with CDL per shot
for the primaries. Not a CDL alone (it drops the window and curve), not
a cube alone (it cannot carry masks), not a project file (it will not
open). File: `library/m8/grade-round-trip.md`

### Q33 (selection)
A noisy low-light clip for a social cut; the client will not buy
Studio. What do you do and what do you not?

Expected answer: `hqdn3d` or `nlmeans` in the draft engine, a crop
checked at 100 per cent, and the Studio noise reduction named "needs the
owner". Not Studio NR assumed, not heavy spatial smoothing that removes
detail. File: `library/m8/resolve-studio-colour-tools.md`

### Q34 (selection)
A stylised cool look must not tint the speaker's skin. Parallel or layer
mixer?

Expected answer: a layer mixer with the skin node on the lower input,
so it overrides. Not a parallel mixer: it averages and the skin stays
tinted. File: `library/m8/resolve-node-tree.md`

### Q35 (selection)
A client says "calibrate to our screen" and sends a photograph of it.
What is the answer?

Expected answer: say the grade is judged on numbers and the screen's
response is unknown; ask for make, model and a probe report from a
person; do not claim calibrated or matched. Not a guess from a photo,
and no purchase assumed (needs the owner). File:
`library/m8/probes-and-profiling.md`

### Q36 (selection)
The founder cuts shots 3 and 5 after the grade. Regrade or copy?

Expected answer: relink check every clip, copy the approved grade by
reel and source timecode, then open each blue and red clip by hand and
grade only what changed. Not a fresh regrade (loses the approved look),
not grading on proxies. File: `library/m8/grade-round-trip.md`

### Q37 (selection)
A brand swatch on a product still must match within a stated delta E.
Eye in an editor, or numbers?

Expected answer: numbers: decode the still to float, take the mean Lab
of a region and compute the distance, naming the formula. Not an eye
check in an unprofiled editor, and not `signalstats` hue (coarse).
File: `library/m8/measure-in-code.md`

### Q38 (selection)
A glow on bright highlights in an edition of Resolve that is free.
Which tool?

Expected answer: a layer mixer in Add with a blurred high-contrast
copy, strength set by Key Output Gain. Not a Studio-only plug-in such
as Film Look Creator unless Studio is bought (needs the owner). File:
`library/m8/resolve-node-tree.md`

### Q39 (selection)
A user reports a still looks darker in a tool than in a viewer. First
question?

Expected answer: ask for the tool, display and view. Ran here: a grey of
190 stayed 190 on the Un-tone-mapped view and became 146 on the ACES 2.0
SDR view. Not a grade change before the view is known. File:
`library/m8/open-colour-tools-stills.md`

### Q40 (selection)
A grade pass lists a refused noise tool with the reason "not used". Is
that enough?

Expected answer: no. An entry needs Chosen, Rejected, Why, Evidence and
Reopen if, with at most five entries per pass. "Not used" has no
reason. File: `library/m8/alternatives-rejected.md`

### Q41 (expert)
After a CDL with slope above 1 is baked to a cube, 1,779 of 4,913 rows
are over 1. What are the options?

Expected answer: lower the slope, keep the working space float, or send
CDL numbers, since a cube clips what the CDL carries. File:
`library/m8/ocio-tools-and-lut-baking.md`

### Q42 (selection)
A single colour-critical print job where the client owns a probe. What
route?

Expected answer: the client runs ArgyllCMS or its own suite and sends a
report with the instrument, correction file and date; the agent reads
it (white point as xy, peak and black, gamma by steps, which Delta E).
Not a probe purchase, not a guess. File:
`library/m8/probes-and-profiling.md`
