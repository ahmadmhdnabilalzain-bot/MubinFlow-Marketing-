# Questions, continued

Questions for the toolbox files (additions 8 and later). The count in
`questions.md` is the one `org/packs.json` asks for.

### Q44
A client sells roasted coffee beans and wants a 6-second vertical piece
with Arabic and English lettering and a sound bed. Who chooses the route,
what is judged, and how are the parts built if footage is used?

Expected answer: The route is the agent's choice for the job (LEDGER 4ae):
filmed footage, photographs, generated shots or a piece made wholly by
code (type, data charts, flat repeats; code never draws pictures or
objects), which can be finished work; what is judged is the result beside
its references, and what reads as cheap is weightless movement, flat
shapes, no blur or depth, stiff timing. With footage: cut, grade and
finish the sound in FFmpeg; render lettering and graphics with alpha in
HyperFrames (WebM or ProRes 4444); composite last in FFmpeg with
`-c:v libvpx-vp9` before the WebM input and `loudnorm` (measured -16.1
LUFS), then check frames of the final file.
File: `toolbox.md`

### Q45
In Revideo, Motion Canvas or PixiJS an Arabic headline renders with its
lower part cut off flat and the last letter missing its dots, and only
while it fades in. What is the cause and the fix in each?

Expected answer: The text is drawn through an offscreen cache or texture
sized with the wrong metrics, so glyphs are clipped; the clip shows
during a fade (opacity below 1) and in a still taken after the fade it
does not. Fix: `cachePadding` (60 was used) on the Revideo or Motion
Canvas text node, `padding` (40 was used) in the PixiJS text style;
avoid `shadowBlur` on Arabic; set `textAlign` to centre. Test frames
during the fade, not after it.
File: `tool-canvas-frameworks.md`

### Q46
An FFmpeg piece darkens a photograph with `drawbox=...:color=black@0.25:
t=fill` and the picture comes out grey and green. Why, and what is the
fix?

Expected answer: `drawbox` blends the colour planes toward zero as well
as the luma, so saturation collapses (a water patch went from (45, 111,
142) to (53, 78, 84)). Darkening luma alone with `lutyuv` fixed blue and
green but pulled red too low (21 against about 36). Darken in RGB:
`format=rgb24,colorchannelmixer=rr=0.8:gg=0.8:bb=0.8,format=yuv420p`,
which gave (34, 86, 112) against an expected (36, 89, 114). Compare a
patch of the output with the source.
File: `tool-ffmpeg-assembly.md`

### Q47
The product's render service will let paying clients order videos. What
does the pack say about GSAP and Remotion for that use, and what is used
instead?

Expected answer: GSAP is free but not open source, and its owner can change
the terms (re-read 2026-12-14: commercial use covered; only no-code
animation builders that compete with Webflow are barred; its summary
still mentions end-user fees, so counsel confirms), but the owner keeps
it out of the product (LEDGER 4dx); use anime.js (MIT), which
HyperFrames drives through `window.__hfAnime` (three renders had the same
bytes). Remotion is free only for an individual, a
for-profit of up to 3 people or a non-profit; otherwise a company licence
($0.01 a render with a $100 monthly minimum for code that calls the render
commands, as read 2026-12-06), also for `@remotion/transitions`,
`@remotion/lottie` and `@remotion/media`: decided not to use it in the
product. Not legal advice.
Files: `toolbox.md`, `tool-motion-libraries.md`, `tool-remotion.md`

### Q48
What is Claude Motion, and what in the pack is verified and not verified
about it?

Expected answer: Anthropic's beta feature (8 October 2026) in the Claude
app on Team and Enterprise plans: an artifact made from the Motion
template in which Claude writes code that animates text, charts, shapes
and images, with no video-generation model, editable by word, number or
timing, exported as MP4, counted against plan usage. Not verified: the
code format underneath, whether an agent run through the API can produce
it (the Anthropic pages do not mention the API), resolution and length
limits, and terms beyond Anthropic's general terms. Nothing in the
product depends on it until these are checked.
File: `toolbox.md`

### Q49
A HyperFrames piece moves a 200 px square 720 px in 12 frames and looks
cheap. Name three settings that change how it looks, with the measured
effect of each.

Expected answer: Easing: linear moved a constant 60 px a frame, an
ease-out (quartic, anime.js `outQuart`) 212 px at the first step settling in 12
frames. Motion blur: `data-motion-blur="on"` with
`data-motion-blur-shutter="180"` took the fastest-frame edge from 3 px to 148 px
(360 gave 271); without built-in blur render at 8x the rate and average 4
sub-frames (172 px, nearly smooth) because 2 samples show two ghost edges.
Colour: only HyperFrames tags BT.709 limited range; untagged output decoded as
another matrix moved a patch by up to 7 levels. Pacing: render at the delivery
rate; a 24 fps render converted to 30 repeats every fifth frame. File:
`tool-hyperframes.md`, `tool-ffmpeg-assembly.md`

### Q50
Which route draws Arabic correctly in FFmpeg, and what must never be done
to Arabic in a page?

Expected answer: libass through the `ass` filter, with a `.ttf` in
`fontsdir` named by the style; ASS font size is the line height, so 160
matched a 104 px em. `drawtext` shaped one test line but the survey saw an
empty box for a letter with another font, so it is not used for Arabic.
In a page never use one box, texture or tween per letter: joining breaks
(0.859 similarity against 0.999 for per-word boxes); use words or lines.
Files: `tool-ffmpeg-assembly.md`, `toolbox.md`
