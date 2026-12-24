# Photosensitivity: the flash measure in the edit

Verified: 2026-12-14. Topic T76. The accessibility rules for captions

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

and contrast are in `video-production/accessibility.md`. The quality
reviewer holds `flash-window.mjs`, which counts flashes you supply.
This file adds how to get the numbers from a cut, the definition they
use, and the script `scripts/flash-measure.mjs`.

## The definition used

WCAG 2.2 passes content with no more than three general flashes and no
more than three red flashes in any one second, or when the flashing
area is small. A general flash is a pair of opposing changes in
relative luminance of 10 per cent or more of the maximum (1.0) where
the darker image is below 0.80. The area test is a combined flash area
of no more than 0.006 steradians within any 10 degree field, about 25
per cent of that field; at 1024x768, a 341x256 pixel rectangle is a
good estimate of 10 degrees. A saturated-red flash has its own test:
a transition to or from a state with R/(R+G+B) of at least 0.8 and a
chromaticity change over 0.2 [S10901][S10902]. The ITU-R recommendation
BT.1702 (version 3, November 2023, in force) is the broadcast guidance
on the same hazard; its text was not read here, only its record [S10903].

## Method

1. Export the cut at its delivery size and rate. Measure the file that
   ships.
2. Get a luminance value for every frame: `ffprobe -f lavfi -i
   "movie=cut.mp4,signalstats" -show_entries
   frame_tags=lavfi.signalstats.YAVG -of csv=p=0` (the `signalstats`
   filter reports a frame's mean luma).
3. Apply by reading `scripts/flash-measure.mjs <fps> <file> --yavg`. It turns
   luma to a rough relative luminance, finds the peaks and valleys,
   counts transitions of 0.10 or more with the darker side below 0.80,
   and reports the worst second.
4. Any fail, or any pass within one flash of the limit, goes to a
   fix: slow the strobe, lower the contrast, drop a cut, add a blur.
5. Red and the area test are not in the script: look at every red
   flash and every large-area strobe by eye and measure region by
   region if needed.

## What was run here (14 Dec 2026)

A 2 s test: a 5 Hz black-to-white square wave for 1 s, then steady.
`signalstats` gave luma 20 and 235; `flash-measure.mjs` reported 5
flashes in one second and `fail`. A 3 Hz test passed with exactly 3.
The test pattern fills the frame, so it fails the area test too. The
script uses the whole-frame mean, so a small flashing area (a logo) will
show little and a large one a lot: a pass is not a clearance.

## Trap

Reading luma as relative luminance. The conversion in the script is an
approximation (gamma 2.2); a borderline case needs a proper
linear-light measure.

## Choosing

- **`flash-measure.mjs`** fits a first pass on any cut; does not fit a
  final sign-off on a title with a strobe on purpose.
- **`flash-window.mjs`** (quality reviewer) fits when you already have
  the flash frame numbers; it does not find them.
- **A dedicated analyser** fits a broadcast delivery that asks for a
  certificate; it needs the owner and is not assumed here.
- **A design change** fits any hit: remove the flash before measuring
  again.
