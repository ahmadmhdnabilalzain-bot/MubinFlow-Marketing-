# Motion numbers

Read when writing easing, legibility, scaling or font-pair numbers for a
renderer. Rules for what to show and when are in motion-and-titles.md;
Arabic text rules are in arabic-titles.md. Output: the `motion` and
style fields of the title sheet (artifacts-look-and-titles.md). Looking
at the moving result is `viewer-or-check`. Numbers are starting
points. [judgment]

## Easing as numbers

An easing curve is a cubic Bezier with end points (0,0) and (1,1) and
two control points, written `cubic-bezier(x1, y1, x2, y2)`. A renderer
takes progress `p = frame / length` (0 to 1), finds the curve's output
`e` at `x = p`, and sets `value = from + (to - from) x e`.

Standard curves and their output at p = 0.25, 0.5 and 0.75 (computed
from the control points):
- ease-out `cubic-bezier(0, 0, 0.2, 1)`: 0.58, 0.84, 0.96. For entrances.
- ease-in `cubic-bezier(0.4, 0, 1, 1)`: 0.10, 0.33, 0.63. For exits.
- ease-in-out `cubic-bezier(0.4, 0, 0.2, 1)`: 0.24, 0.78, 0.96. For
  moves between two resting places.
- linear `cubic-bezier(0, 0, 1, 1)`: 0.25, 0.50, 0.75. For fades.
- overshoot `cubic-bezier(0.34, 1.56, 0.64, 1)`: playful brands only.

Write it on the title sheet as `motion: x from +60 to 0 px, 8 frames,
cubic-bezier(0, 0, 0.2, 1)`. Frame lengths: in 6 to 12 frames, out 4 to
8, counted at 24 to 30 fps; double them at 60. A cinematic film runs
at 24, all other movement at 30 to 60.

## Legibility numbers

- Contrast: text against its bar or background at least 4.5 to 1 as a
  ratio of relative luminance; check the value on a frame sampled at
  the title's start, middle and end. Accessibility rules are in
  video-production `accessibility.md`.
- Bar: a solid bar at 60 to 80 per cent opacity, padding 0.4 times the
  font size on each side.
- Stroke (outline): 0.06 times the font size (a 48 px font gets 3 px),
  drawn outside the glyph, colour opposite to the fill.
- Shadow: offset 0.04 times the size down, blur 0.08 times the size,
  black at 50 to 60 per cent. Use shadow or stroke or bar; not all
  three.
- Minimum sizes on a 1080-pixel-wide canvas: body 44 px, name card
  second line 36 px, hooks 64 px or more. Arabic in the same row by the
  ratio in the brand's guidelines (arabic-titles.md).

## Scaling values to another canvas

- Same aspect ratio: multiply every pixel value (size, box, padding,
  stroke, distance) by `new width / old width`; frame lengths do not
  scale. A 55 px size on 1080 becomes 82 px on 1620.
- Different aspect ratio: do not scale; re-lay out inside that
  destination's safe zone (platform-specs) and re-check line breaks.
- Never scale text up from a raster; render at the final size.

## Font pairs, with a test string

Use one family with Arabic and Latin, or a pair designed together.
Examples (check each licence for video use and for the client before
using): a Noto Sans Arabic with Noto Sans pair; an IBM Plex Sans Arabic
with IBM Plex Sans pair; a single family built for both scripts.
[unverified] Own work, and a client with no brand font: Inter with IBM
Plex Sans Arabic. A client brand font is kept. Two families at most.

Test string for every pair, rendered at the title size on a frame:
`ليلى الرشيد Layla Al Rashid 2026 ٢٠٢٦ 50٪ AED`
The machine Arabic check and the reader panel check (`automated check`): joins
unbroken; Latin and Arabic baselines level; weight matches; digits in
the set chosen; the percent sign and "AED" on the correct sides.

## Direction of movement and composition for right-to-left readers

- Right-to-left readers scan from the right: put the key item and the
  first line on the right; enter motion from the right, and move
  progression (a list, a sequence of steps) right to left.
- A call-to-action arrow or a progress bar points and fills in the
  reading direction of the destination language.
- On bilingual screens one direction wins: follow the language of the
  speech.
- Place a logo in a corner that is not covered by a reading-start
  area; for Arabic-first frames the right edge near the top is the
  reading start, so a logo may sit top left. [judgment]
- Mirror a left-to-right template as a whole: layout, motion and
  alignment; images with text or direction (arrows, products with
  labels) are not mirrored.

## Failure modes

- Two easing curves in one video: the motion feels uneven.
- A stroke so thick it closes Arabic counters (the enclosed shapes);
  keep it at 0.06 times the size or less.
- Scaling a title from a 16:9 canvas to 9:16 and leaving it in the
  middle of the interface area.

## Filter settings read from the vendor, and runs (2026-12-14)

FFmpeg's `xfade` and `zoompan` [S14510], FFmpeg 6.1.1, 30 fps 320 x 568
clips of 3 s each.

- `xfade`: both inputs must share size, pixel format, frame rate and
  timebase; `duration` is the length of the transition and `offset` is where
  it starts in the first clip, so the output is offset plus the second
  clip: `offset=2.5:duration=0.5` gave 5.5 s. Trap: `offset=3` (the end of
  the first clip) gave 3.07 s, the second clip lost. Keep offset at most
  the first clip's length minus the duration. The filter lists dozens of
  transitions (`fade`, `wipeleft`, `slideleft`, `fadeblack`, `circlecrop`
  and others); a different frame rate on one input is refused.
- `zoompan`: `z` zoom (1 to 10, default 1), `x` and `y` default 0, `d`
  frames per input image (default 90), `s` output size (default hd720), `fps`
  (default 25). Trap: the output is not the input's size or rate: a 320 x
  568 still came out 1280 x 720 at 25 fps, so a vertical master needs `s`
  and `fps` written. The zoom of 1.0015 a frame reaches 1.5 after 334
  frames; set `d` to the shot's frames.
- Timing rules for a move still come from this file's table; filters only
  implement them.

## Choosing

- A cut between two shots of one scene: a hard cut; `xfade` only for a
  time jump.
- A slow push on a still: `zoompan` with `s` and `fps` written, from a
  source of at least twice the output size to avoid soft edges.
- A transition between different looks: `fadeblack` or a dip, 0.3 to 0.5 s;
  wipes read as a template.
- A transition that must land on a beat: set `offset` from the beat's
  time minus half the duration.
