# Catalogue questions (2)

More technical questions on the motion catalogue; the first set is in
`catalogue-questions.md`. Questions marked [expert] ask for the reason
behind a number or a failure.

### Q31 [expert]
Why does the word stagger split with `Intl.Segmenter` and never into letters
in Arabic?

Expected answer: Arabic letters change shape by position and join; wrapping
each letter in its own inline-block breaks the joining and the reading. Word
granularity keeps each word's shaping intact and the segmenter handles
scripts written without spaces. Keep the full text in `aria-label`. The
entry order follows DOM order, so under `dir=rtl` the first word enters at
the right.
File: `catalogue/type-1.md`

### Q32
When is the Latin character stagger acceptable?

Expected answer: for short Latin display words of 3 to 12 letters (cap 24),
25 ms apart, 350 to 700 ms, out-expo. The code tests for Arabic script and
skips the split. Not for long lines or body text.
File: `catalogue/type-1.md`

### Q33 [expert]
Why is scramble decode not used for Arabic, and what fits there?

Expected answer: random glyph swaps break joined letters and the word's
meaning mid-effect. Use a blur-focus-in or word stagger. For Latin tech
labels, 600 to 1200 ms (default 900), linear, 1 to 3 words.
File: `catalogue/type-1.md`

### Q34
Why does the typewriter use `clip-path` and `steps()`, and what does it do
for Arabic?

Expected answer: clipping reveals the line from its start edge without
per-letter nodes, so joined Arabic text stays whole; `steps(n, end)` makes the
stepped feel. 1200 to 3200 ms, default 2000. In RTL the clip starts at the
right edge. Reduced motion shows the full line.
File: `catalogue/type-2.md`

### Q35
What are the kinetic type rows' speed and phone limits?

Expected answer: 12 to 30 s per loop (default 20 s), linear, rows moving in
opposite directions, 2 rows at most on a phone, not for messages people must
read. Reduced motion shows static rows.
File: `catalogue/type-2.md`

### Q36 [expert]
Why does the odometer build a strip of ten digits per column, and why the
delay order?

Expected answer: each column is a strip 0 to 9 translated by `digit x 1.2em`
inside an overflow-hidden cell, so only transform animates (compositor) and
the roll direction is real. The delay is `(length - k) x 80 ms` so the last
digit rolls first. It needs tabular figures and an `aria-label` with the
whole value. 500 to 1200 ms, out-expo.
File: `catalogue/type-2.md`

### Q37
What is the blur focus-in's cost warning?

Expected answer: `filter: blur` repaints, so use it on 1 or 2 lines only and
test on a mid phone. 12 px start, 500 to 900 ms, default 700, out-expo.
Reduced motion: opacity only, no blur.
File: `catalogue/type-2.md`

### Q38
What is the pointer tilt's maximum angle and guard?

Expected answer: 8 degrees (the code uses a 16 degree span of the pointer
position, so plus or minus 8), 200 to 450 ms, default 300, out-expo, bound
only on `(hover:hover)` with no reduced-motion preference. Not on touch.
File: `catalogue/canvas-and-3d-1.md`

### Q39 [expert]
Why does the 3D card flip hide the back with `backface-visibility`?

Expected answer: with both faces in one 3D context the reverse of the front
would show through; `backface-visibility: hidden` on each face and a 180
degree pre-rotation of the back show one face at a time. 450 to 800 ms,
default 600, in-out; reduced motion cross-fades in 100 ms.
File: `catalogue/canvas-and-3d-1.md`

### Q40 [expert]
Why is the shader hover warp limited to one canvas, and what keeps it
smooth after the pointer leaves?

Expected answer: each canvas takes a WebGL context, and browsers cap live
contexts and lose the oldest (general behaviour, not tested here), so
galleries should share one context or use CSS. The strength uniform eases
toward the target (`kk += (tk-kk)*.12`) per frame, so the bulge relaxes over
about 300 to 800 ms instead of snapping. Disable on touch; dpr 1; reduced
motion sets the target to zero.
File: `catalogue/canvas-and-3d-1.md`

### Q41
What does the particle field cost on a phone and when does it fit?

Expected answer: not used in client work (code draws no pictures). The
entry: cap about 50 dots, skip the link lines, devicePixelRatio 1;
the demo uses 80 dots with links under 60 px. It suits quiet tech or data
brands, not food or luxury. Under reduced motion draw one still frame.
File: `catalogue/canvas-and-3d-1.md`

### Q42 [expert]
Why does the turntable pause when off screen and cap the pixel ratio?

Expected answer: a running render loop costs battery and GPU even when
unseen, so pause it with an observer; `setPixelRatio(min(dpr, 2))` bounds the
fill cost on dense screens. Also one light, no shadows on phones. Dragging
sets an angular velocity that decays by 0.94 per frame. Reduced motion stops
the auto-spin; drag still works.
File: `catalogue/canvas-and-3d-2.md`

### Q43 [expert]
What does the SVG path morph require?

Expected answer: the same number and type of path commands in both shapes,
set through the CSS `d: path()` property with a transition of 240 to 500 ms,
default 360, in-out. Chromium animates it; elsewhere cross-fade as a
fallback.
File: `catalogue/canvas-and-3d-2.md`

### Q44 [expert]
Why does the cursor follower use a lerp in a single `requestAnimationFrame`
instead of a CSS transition on every pointer event?

Expected answer: pointer events fire faster than frames and a transition
restarts on each one; a per-frame lerp (`x += (tx - x) * .18`) gives
consistent trailing and one write per frame. The ring grows over links in
250 ms. It is not created on touch or under reduced motion, so the system
cursor stays.
File: `catalogue/canvas-and-3d-2.md`

### Q45
What are the lower third's timings and the exit rule it follows?

Expected answer: in over 400 ms (300 to 500) with out-quart, out in 300 ms,
which is 75 per cent of the entrance and inside the 70 to 80 per cent rule;
keep it 250 px above the bottom and 60 px from the sides. Reduced variant: cut
in and out.
File: `catalogue/video-1.md`

### Q46 [expert]
Why does the end card pulse use explicit keyframes and not an endless loop in
HyperFrames?

Expected answer: the renderer seeks one paused timeline to each frame, so
the picture at time t must depend only on t. Endless loops (`repeat: -1`),
`Date.now()` and unseeded random values break that. Two 4 per cent pulses are
written as `scale: [1, 1.04, 1, 1.04, 1]` over 1200 ms, in-out.
File: `catalogue/video-1.md`

### Q47
How is a kinetic headline timed in Remotion (not used in client work)
and why not faster?

Expected answer: one word per 12-frame beat at 30 fps, each scaling in over 6
frames with `Easing.bezier(.16,1,.3,1)` through `interpolate` with clamped
extrapolation. Under 9 frames a word is unreadable. Words 120 px or larger,
two lines at most.
File: `catalogue/video-1.md`

### Q48 [expert]
What are the price pop's spring settings and why only one overshoot?

Expected answer: `spring({frame, fps, config: {damping: 12, mass: .6}})`
peaks at 1.021 on frame 12 at 30 fps and stays within 1 per cent of 1 from
frame 16 (computed here); more overshoots read as a game and delay the
reading of the price. One price per frame; show it at rest as the poster.
File: `catalogue/video-2.md`

### Q49 [expert]
Why upscale before `zoompan` in the Ken Burns push, and what are its numbers?

Expected answer: `zoompan` crops at whole-pixel positions on the source,
so a slow push on a same-size image steps visibly; scaling the input to 2x
first gives sub-pixel smoothness after the downscale. A 12 per cent push over
5 s (150 frames at 30 fps), `d=150`, centred with `iw/2-(iw/zoom/2)`.
File: `catalogue/video-2.md`

### Q50 [expert]
How is the `xfade` offset computed, and how long was the result here?

Expected answer: offset = length of the first clip minus the transition
length. Two 3 s clips with a 0.4 s `slideleft` at offset 2.6 give 5.6 s, or
168 frames at 30 fps, not 180. One transition style per piece.
File: `catalogue/video-2.md`

### Q51 [expert]
How does the looping gradient close its loop and how was that proved?

Expected answer: every term uses `T/4` inside `sin(2*PI*(...))` with a 4 s
duration, so the phase at 4 s equals the phase at 0 whole cycles later. The
check renders 4.05 s and compares frame 0 with frame 96 byte for byte; they
were identical. Add `noise=alls=4` to dither banding on phones.
File: `catalogue/video-2.md`

### Q52 [expert]
Why is the FLIP list reorder written as read, change, invert, play?

Expected answer: reading all first rects before the DOM change avoids layout
thrash; after the change each element's delta is applied as an inverse
transform and animated to none, so only transform animates, 240 to 420 ms,
default 320, out-quart. Doing reads between writes forces layout per item.
File: `catalogue/routes-and-lists-1.md`

### Q53
What does the reduced-motion check in the harness count as "still"?

Expected answer: under `prefers-reduced-motion: reduce`, no running animation
may have a property other than opacity, and two screenshots 500 ms apart
after settling must be byte-identical. Opacity fades of about 100 ms are
allowed.
File: `catalogue/index.md`

### Q54
What does the spec checker flag and how is it run?

Expected answer: `node skills/motion-design/scripts/check-motion-spec.mjs
spec.json` flags a technique not in the catalogue, a duration outside its
range, an easing outside its family, a duration on a scroll-linked move, an
exit over 80 per cent of the entrance and a missing reduced variant.
File: `catalogue/index.md`

### Q55
State the GSAP and Remotion licence conditions to check before shipping.

Expected answer: GSAP and its plugins are free in commercial projects as long
as no tool lets users build animations without code in competition with
Webflow; the summary still mentions end-user fees, so confirm with counsel
[S907][S8800]. GSAP is not used here anyway. Remotion is free for
individuals, organisations of up to three employees and non-profits, a
company licence otherwise [S910]; it is not used in the product either.
File: `catalogue/index.md`
