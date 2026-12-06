# Questions

Factual questions an agent must answer from the pack.

### Q1
How many frames is 200 ms at 30 fps, and 300 ms at 24 and at 60 fps?

Expected answer: 200 ms is 6 frames at 30 fps. 300 ms is 7 frames at 24 fps and
18 at 60. The formula is frames = round(ms x fps / 1000); work in frames, never
in half frames.
File: `principles-as-numbers.md`

### Q2
What is the largest single-frame step an unblurred move may have on a
1080-pixel-wide frame, and what is it with motion blur?

Expected answer: 4 per cent of the frame width, 43 px, without blur; 10 per
cent, about 108 px, with blur. Above 10 per cent even blurred motion reads as a
smear. Both are [judgment].
File: `principles-as-numbers.md`

### Q3
Give the duration ladder at 30 fps and the rule for exits.

Expected answer: Micro 3 to 4 frames, small 6, medium 9, large 12, hero 15 to
24. An exit is 70 to 80 per cent of the matching entrance. Material 3 has 16
duration tokens from 50 to 1000 ms.
File: `principles-as-numbers.md`

### Q4
What does the CSS definition of cubic-bezier allow for the control points, and
what does that make possible?

Expected answer: The x values must lie in 0 to 1; the y values may leave it. A y
above 1 gives overshoot, so clamp opacity and masks.
File: `easing-and-springs.md`

### Q5
Give the Material 3 standard curve, its output at progress 0.5, and the check on
its largest step.

Expected answer: cubic-bezier(0.2, 0, 0, 1); output about 0.88 at 0.5; over a
12-frame move it covers at most 0.31 of the distance in one frame, so the
largest step is distance times 0.31 and must stay within the 43 px limit.
File: `easing-and-springs.md`

### Q6
What are the Remotion spring defaults, and what does the default spring do?

Expected answer: Mass 1, damping 10, stiffness 100. Damping ratio 0.5: overshoot
16.3 per cent, peak at frame 11 (30 fps), within 1 per cent at frame 27. Too
bouncy for a serious brand.
File: `easing-and-springs.md`

### Q7
What is the house spring, and what does it do to a 300 px slide?

Expected answer: Stiffness 200, damping 20: overshoot 4.3 per cent, crosses 0.99
at frame 7 to 8, settled by frame 14. A 300 px slide overshoots by about 13 px
(the default spring: 49 px).
File: `easing-and-springs.md`

### Q8
Which properties never get a spring with overshoot?

Expected answer: Opacity, colour, blur and mask reveals: they cannot leave 0 to
1, so the value clamps and looks like a bug. Use a bezier.
File: `easing-and-springs.md`

### Q9
What is a group in choreography and what are the stagger numbers?

Expected answer: Elements that start within 4 frames of each other with one
direction, curve and duration; it counts as one moving thing. Stagger gap 2 to 4
frames, total spread at most 18; under 2 reads as a glitch.
File: `choreography.md`

### Q10
Name the three ranks of a frame and the motion budget band for an explainer.

Expected answer: Lead (one per beat), support (60 to 80 per cent of the lead's
amplitude, starts after it) and ground (still or under 1 per cent of width per
second). Motion budget 30 to 50 per cent of frames; over 60 busy; under 15 a
slide deck.
File: `choreography.md`

### Q11
What are the kinetic-type rules for Arabic?

Expected answer: Never animate by character and never animate letter-spacing:
letters join. Animate the word, the line or a mask, entering from the right; a
person who reads Arabic confirms.
File: `kinetic-type.md`

### Q12
What may a logo reveal do when the guidelines forbid distortion, and what checks
the end frame?

Expected answer: Position, opacity, uniform scale, a mask or matte, a light band
clipped to the mark's alpha, or supplied parts assembled. Not squash, stretch,
skew, recolour or glow that changes edge contrast. End frame: mean absolute
difference from artwork at most 1 per cent, brand hex within 2 levels, no blur
in the last 6 frames.
File: `logo-reveals.md`

### Q13
List the honesty rules for a bar chart that animates.

Expected answer: Baseline at zero; bar length ratio equals value ratio (pixel
ratio within 2 per cent); axis fixed to the final range for the whole animation;
no 3D or slant; source and date on screen; area, not radius, for circles; a
counter's start is real.
File: `animated-data.md`

### Q14
What did the study of animated chart transitions find, and what does the pack
take from it?

Expected answer: Animated transitions significantly improved accuracy over
static ones in tests of 1.25 s and 2 s; staging was not significantly better in
one experiment; too slow increased errors. The pack changes one variable at a
time and keeps a chart transition to 36 to 60 frames, never over 90.
File: `animated-data.md`

### Q15
What are the callout numbers?

Expected answer: One callout at a time; dwell at least 18 frames and the label's
reading time; spotlight scrim 40 to 60 per cent with 8 to 16 px feather; box
stroke 3 to 4 px with 8 to 12 px padding; pulse at most 2 times of 18 frames;
zoom 1.6 to 2.5 times within source resolution; anchor within 2 px on a moving
shot.
File: `callouts-and-highlights.md`

### Q16
What are the truth rules for screens in an animation, and how is a secret
removed?

Expected answer: Labels and figures exact; demo data only; nothing secret or
personal in any frame; the rebuilt screen true to the product (unreleased
features marked illustrative); do not cut out waiting when the piece claims
speed. Remove a secret at the source (rebuild or recapture), not with a blur
over live pixels.
File: `interface-animation.md`

### Q17
List the steps of a screen replacement and the luminance check.

Expected answer: Plate, track four corners (planar), corner pin, matte for
occluders, match light and glare, soften the edges, add grain. New screen
average luminance within 15 per cent of the old at first, middle and last
frames; corners within 2 px.
File: `device-frames.md`

### Q18
What are the perspective and legibility limits of a device frame?

Expected answer: Turn about the vertical axis 12 to 20 degrees and about the
horizontal 4 to 8; past 25 degrees text on a screen is decoration. Screen text
at least 32 px on the final 1080-pixel canvas. Frames are drawn generic;
imitating a maker's device follows that maker's marketing rules and is a person
to confirm.
File: `device-frames.md`

### Q19
What is the default between scenes, and what are the dissolve and overlap
numbers?

Expected answer: A cut. Dissolve 6 to 15 frames (9 to 12 typical; under 6 reads
as a glitch). A transition overlaps scenes and shortens the total (overlay does
not); a scene must be at least in plus out transition plus 12 frames; never text
over text.
File: `transitions.md`

### Q20
Straight or premultiplied alpha: formulas and fringe symptoms?

Expected answer: Straight: out = fg x a + bg x (1 - a). Premultiplied: out = fg
+ bg x (1 - a). Premultiplied read as straight gives dark fringes; the reverse
gives bright ones. The hand-off states the mode.
File: `compositing-basics.md`

### Q21
Why are green and blue used for keying, what is spill, and what are the key
measures?

Expected answer: They differ most in hue from skin tone; green has carried the
cleanest channel. Spill is screen colour scattered onto the subject. Despill: g
= min(g, (r + b) / 2). Core holes under 0.2 per cent, fringe green over max(r,
b) under 8 levels, matte area change under 2 per cent per frame.
File: `keying-and-roto.md`

### Q22
Define rotoscoping for visual effects and say what the agent and a person each
do.

Expected answer: Hand-making a matte for an element on live footage, frame by
frame. A person does hand roto and hard keys (key every 4 to 8 frames, about 2
to 4 hours for 5 seconds [judgment]). The agent plans the shots, parts and
effort and checks the measures.
File: `keying-and-roto.md`

### Q23
What is the stabilising crop cost and the order of work?

Expected answer: Output scale = 1 + 2 x max offset / width; 60 px at 1080 needs
11 per cent; over 12 per cent soften and reject. Stabilise before graphics,
correct rolling shutter before stabilising. Skew shows as a lean over 1 degree
in a vertical edge while panning.
File: `tracking-and-repair.md`

### Q24
Which formats carry alpha, and what are the Remotion settings for ProRes and
WebM?

Expected answer: ProRes 4444 and 4444 XQ (alpha up to 16 bits); WebM VP8 or VP9
with yuva420p; HEVC with alpha; PNG sequences; Hap alpha. ProRes: codec prores,
profile 4444 or 4444-xq, pixel format yuva444p10le, PNG frames. WebM: PNG
frames, vp8 or vp9, yuva420p. H.264 has no alpha [unverified].
File: `transparency-and-delivery.md`

### Q25
State the five determinism rules for a code renderer.

Expected answer: Same frame, same picture; no dependence on frame order; no
animation when paused; no Math.random or clock (use random(seed)); no shared
state between frames. Also wait for fonts and assets; delayRender times out at
30 seconds by default.
File: `in-code.md`

### Q26
What fields does a motion specification row carry, and what does the lint check?

Expected answer: id, in-out (whole frames), layer, property, from>to with units,
curve; plus a reason keyed by id. Lint: whole frames, curves from tokens, one
lead moving per frame, steps within limits, holds at least reading time, springs
checked against the safe zone, totals equal duration, guardrails respected.
File: `motion-specification.md`

### Q27
Which measures show judder and a curve that was not carried out?

Expected answer: Judder: repeated frames (difference near 0) outside holds, or a
coefficient of variation over 0.35 in a constant-speed segment. Curve: burst of
event length plus 6 frames, progress curve within 0.05 of spec, start and end
within 1 frame.
File: `measuring-a-render.md`

### Q28
What are the motion levels and the ceilings of each?

Expected answer: Level 1: cuts, 9 to 12-frame fades and dissolves, no overshoot,
motion up to 25 per cent of frames. Level 2: slides up to 32 px, mask reveals,
25 to 40 per cent. Level 3: emphasized curves, pops of 5 per cent, springs under
5 per cent overshoot, 40 to 55. Level 4: springs under 17 per cent, squash,
character, kinetic type, up to 60.
File: `restraint.md`

### Q29
What is a general flash, and what are the thresholds?

Expected answer: A pair of opposing changes in relative luminance of 10 per cent
or more of the maximum where the darker image is below 0.80. Three flashes in
any one second is the limit, or below the thresholds; the area limit is 25 per
cent of a 10 degree field (341 by 256 px reference).
File: `faults-and-diagnosis.md`

### Q30
When may code be replaced by generation, and what may never be asked of
generation?

Expected answer: Only after the ladder fails: code, photo with motion, client or
licensed footage, a shoot. Never text, logos, Arabic lettering, real software
screens, charts or a real person's likeness without consent. The choice is
written 'code: <why>'.
File: `code-or-generation.md`

### Q31
Give the field of view for a 50 mm lens on a 36 mm sensor, the product lens
range and a turntable speed.

Expected answer: 39.6 degrees (2 x atan(36 / 100)). Product shots 50 to 85 mm
equivalent; a 360-degree turn in 120 to 180 frames at 30 fps, 2 to 3 degrees a
frame; under 35 mm near edges stretch.
File: `three-d-literacy.md`

### Q32
What are the units and naming rules of a motion template?

Expected answer: Tokens in milliseconds (frames derived), named fields in lower
camel case with types and limits (props must be serialisable values with a
schema), a direction value of 1 or minus 1 multiplying horizontal moves, mirror
false for images that must not mirror, a semantic version, and a matrix of ratio
x language x longest string.
File: `templates-and-systems.md`

### Q33
Apply the reading time rule: how long must a 7-word English hook hold after
rest, and how is it scored?

Expected answer: 0.3 s + 7 x 0.25 s = 2.05 s, 62 frames at 30 fps, counted from
the rest frame. A hold below it is a fail on scoring line 4 and a hard gate if
unreadable.
File: `faults-and-diagnosis.md`

### Q34
What does a 2D rig need, and what are the limits of Lottie and Rive?

Expected answer: Separate parts with pivots at the joints, parenting, range
limits, and child motion delayed 2 to 4 frames at 60 per cent of the parent's
amplitude. Lottie in a code renderer is seeked by frame and expressions may
flicker; Rive features vary by runtime and the Canvas renderer lacks layer
masks and bitmap cache.
File: `character-and-rigs.md`
