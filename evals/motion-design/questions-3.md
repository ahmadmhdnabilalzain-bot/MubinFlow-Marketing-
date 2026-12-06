# Questions, continued

Questions for the toolbox files (additions 8 and later). The count in
`questions.md` is the one `org/packs.json` asks for.

### Q44
A client sells roasted coffee beans and wants a 6-second vertical piece
with Arabic and English lettering and a sound bed. Which route does the
pack require, and which tools do which part?

Expected answer: The piece is about a physical product, so it is built on
real or photoreal picture material (filmed footage or the client's own
photographs), not drawn wholly in code, which would only be a sketch.
Footage is cut, graded and the sound finished in FFmpeg; lettering and
graphics are rendered with alpha in HyperFrames or Remotion (WebM or
ProRes 4444); the two are composited last in FFmpeg with `-c:v libvpx-vp9`
placed before the WebM input, loudness set with `loudnorm` (measured
-16.1 LUFS in the test), then frames of the final file are checked.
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
The product's render service will let clients order videos. What does the
pack say about the licences of Remotion and GSAP for that use, and what
must a person decide?

Expected answer: Remotion is free for an individual, a for-profit of up to
3 people or a non-profit; any other company needs a Company licence,
and code that calls the render commands counts as an automation
($0.01 a render with a $100 monthly minimum, as read 2026-12-06). GSAP is
free including commercial use while end users are not charged to use or
reach the product; if they are, GSAP asks for a paid Business
membership. Neither is legal advice; the owner decides, and
HyperFrames (Apache-2.0) with its GSAP use still raises the GSAP
question for a paid service.
Files: `tool-remotion.md`, `tool-motion-libraries.md`
