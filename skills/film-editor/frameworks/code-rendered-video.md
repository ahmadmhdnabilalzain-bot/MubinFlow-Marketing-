# Framework: code-rendered video (Remotion and HyperFrames)

Verified: 2026-12-14

## When to use

Use when a film is a layout that repeats with new data: a price card in
twenty versions, a captioned clip per speaker, a data chart, a branded
lower third on fifty clips, a daily offer. Here a page of code is the
timeline and a renderer turns it into frames. It does not replace an
edit of shot footage. The routes it competes with are in
[NLE seats and routes](nle-seats-and-routes.md) and
[batch from a template](../playbooks/batch-from-a-template.md).

## The two tools

- **Remotion**: a video is React components; a frame number drives every
  animation; rendering is server side, client side or on Lambda
  [S14907]. The licence is separate and commercial terms apply by company
  size: read the licence page for the client before the build, because the
  terms were not read here [unverified].
- **HyperFrames** (HeyGen): a video is HTML, CSS and seekable animation;
  the renderer seeks each frame in headless Chrome and encodes with
  FFmpeg, so the same input gives the same video; Apache 2.0 with no
  per-render fee; needs Node.js 22.19 or later and FFmpeg [S14906]. Its
  animation adapters include CSS, WAAPI, Lottie, Three.js and others; pick
  CSS or WAAPI first, because the agency's web motion rule is Motion and
  Lenis, never GSAP (the framework allows GSAP; this agency does not
  choose it). It lists a skill to port a Remotion project [S14906].

## A decision rule: code or timeline

Pick code when all of these hold: the layout is fixed, the data changes,
the count of versions is above about ten, and every version must be the
same to the pixel. Pick a timeline when any of these hold: the shots are
footage chosen by eye, the rhythm is cut by feel, the client changes order
and timing by hand, or there are fewer than about ten versions. The line
is a judgment, not a measured figure [judgment].

## Settings that decide the result

- **Frame rate, size, duration in frames**: set in the composition, never
  by the render command; match the platform spec from
  [pace by platform](pace-by-platform.md).
- **Determinism**: an animation driven by wall-clock time (a timer, a
  `Date`) drifts between renders; drive everything from the frame number
  [S14906][S14907].
- **Fonts and Arabic shaping**: load fonts as files before the first
  frame; a late-loading font renders the wrong face in early frames. Check
  Arabic joining and right-to-left order on a proof frame.
- **Media**: video inside a composition must be seekable; a variable
  frame rate clip is converted first (see [ffprobe
  reports](../library/h9/ffprobe-reports.md)).
- **Audio**: set the voice and music as tracks with start frames; render
  the mix check against the timeline, not by ear alone.
- **Output**: H.264 in MP4 for review, the mastering codec of the
  delivery spec for the final; never deliver the review file.

## Hand-over to the timeline

A code-rendered clip enters an NLE as a file with burnt-in timecode off,
a frame list and the props file that made it. Remotion lists an
OpenTimelineIO section for moving a timeline out [S14907]; what it keeps
was not run here [unverified]; treat the render, not an export, as the
hand-over.

## Traps

- Judging the preview in a browser: the render may differ by a frame at
  the end; always play the rendered file.
- A data row with a longer name that wraps: add a longest-name test row.
- Arabic digits or separators changing by locale between machines.
- A licence or a hosted-render cost found after the quote.
- Treating a code video as cheaper for a one-off: the build is the cost.

## Choosing

- **Remotion** fits a team that already writes React and needs an
  ecosystem of players and Lambda rendering; its near alternative,
  HyperFrames, fits plain HTML authors and agents, with no licence step.
- **HyperFrames** fits batch captions, data cards and agent-written
  layouts under an open licence; not a fit for a React app that must share
  components with a product.
- **A timeline edit** fits footage, rhythm and a hand-changed client
  review.
- **A template in the NLE** fits fewer than about ten versions with
  footage; code fits more with fixed layout.
