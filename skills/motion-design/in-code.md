# In code: carrying the specification out in a code renderer

Read when the piece is rendered by a code renderer: a frame number or a
time goes in, a picture comes out, and FFmpeg encodes. The tool is
chosen in [toolbox.md](toolbox.md); this file carries the pack's ideas
out in Remotion's terms (Remotion is not used; the ideas carry over to
HyperFrames) and holds the determinism rules that every
tool shares. Each tool's proved skeleton, commands and failures are in
its own file ([HyperFrames](tool-hyperframes.md),
[Remotion](tool-remotion.md),
[Revideo and Motion Canvas](tool-canvas-frameworks.md),
[FFmpeg and editly](tool-ffmpeg-assembly.md)). The rest of the pack is
tool-neutral. Names and options change, so check the installed version
before relying on an option.

Verified: 2026-12-06

Fits: a piece a code renderer draws frame by frame: a frame number in, a
picture out, FFmpeg encodes.

Not for: choosing the tool (toolbox.md) or one tool's skeleton and commands,
which are in that tool's own file.

## The idea

A video is a function of the frame number: the renderer gives a
frame, a size, a rate and a length, and the component draws the
picture for that frame [S11]. Write the spec as that function.

## Determinism: five rules

A render runs on several browser tabs at once and does not render
frames in order, so a component must behave as a pure function of the
frame [S7]:

1. The same frame always draws the same picture.
2. Nothing depends on frames being drawn in order.
3. Nothing animates by itself when the preview is paused (no CSS
   animation, no timer, no `requestAnimationFrame` loop).
4. No `Math.random()` and no clock. A seeded `random(seed)` gives the
   same number for the same seed in every tab [S8]. Seed by element id
   and index.
5. No shared state between frames.

If a piece flickers or chops in the render, it is one of these, or
an asset that was not waited for [S7]. A render at concurrency 1 hides
the fault by coincidence of timing; it does not fix it [S7].

## The same rules in the other tools

- HyperFrames: one paused timeline per scene (anime.js; GSAP is never
  used), seeked to each frame;
  the value at time `t` depends on `t` alone; no clock, no unseeded
  random, no timers, no `repeat: -1`; a library that animates by itself
  breaks the rule [S52].
- Revideo and Motion Canvas: a generator advances the scene by awaited
  durations; values are set from the tween's progress, never from a
  signal read outside the scene [S55][S56].
- FFmpeg: the picture is an expression of `t` or `n` in a filter.
- Raw Canvas 2D, SVG and WebGL pages: the same function of `t`, seeded
  random only, fonts loaded before canvas text is drawn
  ([tool-canvas-svg-webgl.md](tool-canvas-svg-webgl.md)).
- Proof for all of them is the same: render twice, compare bytes. Ten of
  the eleven pipelines tried were identical across runs; Revideo's
  in-browser exporter was not [S65].

## What makes a render look expensive

A piece made wholly by code can be finished work (LEDGER 4ae); what the
owner called cheap was weightless movement, flat shapes, no blur, no
depth, stiff timing. Frame-pure code is where those are fixed: eased
curves from the numbers in [easing-and-springs.md](easing-and-springs.md),
light and shadow, sub-frame motion blur, clean edges, tagged colour and
exact frame pacing. Each tool file closes with the setting or code for
each and what was seen with it on and off ([toolbox.md](toolbox.md)).

## Waiting for what the picture needs

- Images, video and audio through the renderer's own components wait
  for loading; data fetched in code is held with a delay handle until
  it is ready (30 seconds before the render fails, adjustable) [S7][S12].
- Fonts: load the fonts and wait before drawing; a Google font through
  the font package, or a local file loaded through the font package or
  the `FontFace` API with a delay handle [S9]. Measure text only after
  the fonts have loaded [S7].
- Avoid the `background-image` and `mask-image` CSS properties: use an
  image element, or an SVG clip, which the renderer waits for [S7].

## Spec row to code

A row of the spec reads: frame in, frame out, property, from, to,
curve ([motion-specification.md](motion-specification.md)).

```
// y: 24 to 0 px, frames 12 to 21, standard decelerate
const y = interpolate(frame, [12, 21], [24, 0], {
  easing: Easing.bezier(0, 0, 0, 1),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
```

`interpolate` maps input range to output range and keeps going past the
range unless clamped; clamp both ends [S1]. `Easing.bezier(x1, y1, x2,
y2)` takes a curve from the library [S10]. A spring row:

```
// scale: spring 200/20, from frame 12, 14 frames to rest
const s = spring({
  frame: frame - 12,
  fps,
  config: {mass: 1, stiffness: 200, damping: 20},
  durationInFrames: 14,
});
```

The spring starts at frame 0 of what it is given, so subtract the start
frame, or pass `delay`; `durationInFrames` stretches the curve to an
exact length; `overshootClamping` holds it at the target [S2]. Spring
defaults are mass 1, damping 10, stiffness 100 [S2].

For a scale that grows from zero, the visible area is the square of the
number; the perceptual-scale output makes the area change evenly [S1].
CSS transform strings (scale, translate, rotate, origin) can be
interpolated directly [S1].

## Time structure

- A sequence places content on the timeline with a start frame and a
  length; children that ask for the frame see it shifted to their own
  zero, and they are removed outside their range [S3]. The
  documentation now describes direct use of the sequence component as
  legacy and prefers components that carry the same timing props
  directly [S3]; the spec's `frame in` and `length` map to those props
  either way.
- A series plays scenes one after another with an optional offset
  [S4].
- A transition series overlaps scenes with a transition (fade, slide,
  wipe) timed by a linear or spring timing; the overlap shortens the
  total, whereas an overlay changes no timing [S5]
  ([transitions.md](transitions.md)).
- A composition has an id (letters, numbers and hyphens), size, rate
  and length, and default props [S11]. The size and length can be set
  from the props [S18].

## Props and variants

Props are serialisable values; give them a schema so errors show
before rendering [S11][S13]. Ratio, language and direction are props
([templates-and-systems.md](templates-and-systems.md)).

## Motion blur and cost

A motion blur component samples the frame at several points inside the
shutter and blends them; it is expensive, so the sample count is a
cost decision. The documented example uses 8 samples and a 180-degree
shutter; blur can also be added on a transition [S15]. Blur is
off for holds (difference score zero in the last 6 frames of a logo).

## Other formats inside a render

- A Lottie file plays inside a composition through the Lottie package;
  expressions may not render the same every time and can flicker [S14].
- A video clip is extracted frame by frame; the transparent option
  extracts PNG frames and slows the render [S16].

## Rendering with alpha, and other settings

The frame rate of a piece drawn in code and the keyframe interval are
chosen by the reasons in platform-specs `encoding-settings.md`, not
here.

Codec, pixel format, image format and ProRes profile are in
[transparency-and-delivery.md](transparency-and-delivery.md) [S6].
After the render: probe the file data and check the frame count
equals `durationInFrames`, the size and rate equal the spec, the
pixel format is as planned. Loudness and delivery presets:
video-editing.

## Presence of every element, on the final file

Stills are not proof. In one build an HTML element (animated by opacity
and transform, rendered with software graphics) vanished in about a fifth
of the frames of the finished video while every still of it was fine;
drawing it as SVG fixed it. The cause was not traced further, and the
rule does not depend on it: test presence on consecutive frames of the
exported file, not on stills from the preview.

1. List every element that must be visible with its spec frames and
   three anchor points inside it (centre and two edges), each with its
   expected colour.
2. Decode every frame of the final file (small frames are enough for
   presence; full size for edges) and sample the anchor points.
3. Presence is 100 per cent of the frames the spec says it is visible;
   one miss fails the element, with its frame numbers.
4. A missing or half-drawn element is rebuilt as SVG (or canvas), not
   retried: re-rendering a dropped frame hides the fault until the next
   run.

## Checking the determinism of a build

Render a sample frame twice, in separate runs and at different
concurrency, and compare bytes: they must be equal. A difference
means a clock, a random value or an unloaded asset. Run it on the
frames just after each entrance starts and on a frame holding a
spring's peak.

## Failure modes

- An HTML element that drops out of some frames of the final file though
  stills are fine: test presence on consecutive frames, redraw as SVG.
- `Math.random()` for particles: different in every tab.
- Fonts not loaded: the first frames show a fallback face and
  measurements are wrong.
- A spring called with the whole composition frame instead of the
  frame minus its start: it has already settled.
- An interpolation not clamped: a value keeps growing after its
  range.
- A CSS transition for a hover-like effect: it runs on the page's
  clock, not the frame's.
- A transparent WebM from a distributed render with chunk flicker [S6].

## Choosing

- Frame function or timeline: write the piece as a pure function of
  the frame when it will be rendered, tested and versioned; use a
  timeline library only inside a page host that seeks it.
- Props and variants or copies: one composition with typed props for
  any piece that will be made in more than two versions; separate
  copies only for one-offs.
- Motion blur on or off: on for fast moves and wipes, with a sample
  count that matches the cost (8 is the example in the vendor's
  docs); off for slow moves, type and interface pieces, where it
  softens text for nothing.
- Fonts: wait for them before frame 0 in every tool; a render started
  before the font loads falls back silently.
- Alpha: render with alpha only when a compositor needs it; a plain MP4
  is smaller and plays everywhere.

Traps: a clock read inside a component; a random value not seeded from
the frame; an asset fetched at render time over the network; comparing
two renders by eye and not by checksum.
