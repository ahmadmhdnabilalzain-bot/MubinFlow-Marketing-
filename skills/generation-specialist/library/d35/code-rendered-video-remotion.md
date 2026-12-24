# Code-rendered video: Remotion

**Study only. Remotion is not used in the product** (settled 5az): no
Remotion code or licence enters a job. Code-rendered video is
HyperFrames ([note](
../../../film-editor/frameworks/code-rendered-video.md)). Read this
for the ideas; "Remotion" under Choosing means HyperFrames.

Verified: 2026-12-14. Read from Remotion's licence, FAQ, pricing,
render, transparent-video and troubleshooting pages [S15413]
[S15414] [S15415] [S15416] [S15417]. Not installed or rendered here:
no run is claimed.

When you need X, read from the line of Y:
- What it is and what it costs: "What it is" and "Licence".
- How to render and what breaks: "Rules of the code" and "Rendering".
- Code or generated pixels: "Choosing" and "Decision rule".

## What it is

Video written as React components. A component turns a frame number
into an image; the renderer opens browser tabs, captures each frame
and encodes the film. The same input gives the same output, so one
template makes many variants, in many languages, with exact type
[S15416].

Use it for what a model cannot hold exactly: Arabic and English text
that must be correct and live, prices, counters, charts, data-driven
variants, brand-locked end cards, subtitles, layouts that repeat
across 30 sizes and languages.

## Licence

Read 2026-12-14 [S15413, S15414]:

- Free licence: an individual (commercial use allowed), a for-profit
  team of up to 3, a non-profit, or evaluation. No difference in
  features [S15413, S15414].
- Company licence for other for-profit organisations. Listed prices:
  "Creators" $25 a month a seat for low-volume manual work; "Automators"
  $0.01 a render, $100 a month minimum, for batch and automated
  products [S15414]. Prices change: re-read before a quote.
- You may not copy or sell a derivative of Remotion itself [S15413].
- A licence is a spend. Whether the agency needs one depends on its
  size; the Creative Director takes it to the managing-director agent,
  which settles it before any render for a client. Nothing is bought in
  this pack.

## Rules of the code

From the troubleshooting page [S15416]:

1. Every animation is a function of `useCurrentFrame()` alone.
2. A component shows the same image every time it is called, does not
   rely on frame order, does not animate when paused, and uses no
   randomness except Remotion's own `random()`.
3. Reason: tabs render in parallel and share no state; CSS animations,
   timers and unseeded randomness break.
4. Wait for data and assets before the frame is captured; a renderer
   that does not wait gives flicker.
5. The workaround `--concurrency=1` fixes many cases and is slower,
   and does not guarantee timing [S15416].
6. Lottie in Remotion: use `@remotion/lottie`; expressions may flicker
   because the file is seeked with `goToAndStop` [S15412].

## Rendering

From the render and transparency pages [S15415, S15417]:

- CLI: `npx remotion render <CompositionId>`; server-side API;
  AWS Lambda; GitHub Actions. Also image sequence (`--sequence`),
  stills, GIF and audio-only.
- Transparent film: PNG frames, VP8 or VP9, pixel format `yuva420p`
  for WebM. On Lambda, transparent WebM can flicker at chunk
  boundaries because chunks are encoded apart; prefer ProRes with
  alpha, or render WebM in one pass locally [S15417].
- Delivery: render to the platform spec from `platform-specs`, then
  test the file after a preview encode (`playbooks/match-reencoded-
  delivery.md`).
- Subtitles and Arabic: put the text in the code as live text with a
  font that has the glyphs; check joined letters and the right-to-left
  order on frame 1 and the last frame (`frameworks/gulf-method.md`).

## Choosing

Pick by what the frames hold:

- Text, numbers, charts, product cards, end slates, many sizes or
  languages from one design: Remotion. The text is exact and a change
  re-renders in minutes.
- A photographic scene, a person, camera movement through space:
  generated or shot film; code cannot make that.
- A mix: generate the plate, then lay Remotion's text and graphics over
  it, or hand the plate to the compositor
  (`playbooks/composite-or-generate.md`).
- One poster or one short title: do not set up a project; a designer
  tool or the edit bench is faster.
- A timeline edit of shot footage with titles: a timeline editor; code
  adds no value.
- Interactive web animation: Lottie (`vector-animation-lottie.md`).
- Near alternative: a motion template in a desk tool. Right when a
  designer owns it and volume is low; wrong for 200 variants.

## Traps

- Time-based CSS and libraries that animate on their own clock.
- Fonts that load late: the first frames fall back to another face.
- A free licence assumed for a company over three people.
- Lambda used for transparent WebM.

## Decision rule

If a model can get every pixel right in one or two tries, generate. If
any text, number or layout must be exact, or the count of variants is
above about ten, write it as code. If the piece needs both, generate the
plate and code the layer. State the choice and its reason in the plan
(`playbooks/composite-or-generate.md`).
