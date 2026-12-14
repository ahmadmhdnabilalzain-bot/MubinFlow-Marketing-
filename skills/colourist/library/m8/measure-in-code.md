# Measuring a grade in code: signalstats, numpy, OpenImageIO

Verified: 2026-12-14

When you need X, read from the line of Y:
- Per-frame range and level numbers for a whole film: "Per frame".
- A patch, a skin share or a brand colour error: "Per pixel".
- Which tolerance to hold the number to: "Tolerances".
- Which tool for which question: "Choosing".

## When to use

The colourist has no calibrated eye, so the grade is judged by
numbers (`../../frameworks/measures-and-tolerances.md` sets the
tolerances; `../../frameworks/reading-scopes.md` the scopes). This file
is the code that produces those numbers. Everything ran here on 14 Dec
2026: FFmpeg 6.1.1, `ffprobe`, Python 3.13 with numpy 2.5.3 and
OpenImageIO 3.2.3.0 (`pip install OpenImageIO`). The frame-level
measures with OpenImageIO (`--diff`, `--printstats`) are held in the
`video-editing` pack (library `h9`, image-measures-oiio); this file
adds only what a colourist needs on top and does not repeat it.

## Per frame

Rule: measure every frame once, write a table, then look for the frames
that break the tolerance, not the average.

    ffprobe -v error -f lavfi -i "movie=master.mp4,signalstats" \
      -show_entries frame_tags=lavfi.signalstats.YMIN,\
    lavfi.signalstats.YAVG,lavfi.signalstats.YMAX,\
    lavfi.signalstats.SATAVG -of json

Ran on a 10-frame test clip: one JSON object per frame with the four
tags as strings (YMIN 23, YAVG 120.811, YMAX 220, SATAVG 108.971 on the
first). `-of csv=p=0` with a single tag gave one value per line
(120.811, 120.87, 121.105). Parse the strings to numbers. Other fields
of `signalstats` (YLOW, YHIGH, UAVG, VAVG, HUEMED, HUEAVG, BRNG, TOUT,
VREP) are in the manual [S10702].
Starting point: flag any frame where YMAX is above the legal ceiling for
the master's bit depth, BRNG is above your threshold, or YAVG jumps more
than the shot-to-shot limit between neighbouring frames of one shot.
When to depart: a flash frame or a fade is meant to jump; list the
frame numbers as expected in the pass.
Trap: `signalstats` reads the coded luma. A frame with RGB-weighted
luma mean 0.3968 (101 of 255) read YAVG 103: limited range adds an
offset. Compare coded values to coded limits, and RGB to RGB.

## Per pixel

Decode one frame to numpy through FFmpeg, or read a still with
OpenImageIO, then measure in float:

    raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-frames:v",
      "1","-f","rawvideo","-pix_fmt","rgb24","-"], capture_output=True)
    a = np.frombuffer(raw.stdout, np.uint8).reshape(h, w, 3) / 255

Ran: a 320 x 180 test frame decoded, RGB-weighted luma mean 0.4765.
The three things worth computing:
- Percentiles of luma (1st, 50th, 99th), not min and max, because one
  hot pixel decides a maximum.
- Mean Lab of a region: sRGB to linear, matrix to XYZ, to Lab. On the
  SMPTE bar frame the mean Lab was L 47.35, a 6.63, b 2.63.
- Delta E 1976 (the distance in Lab) to a brand colour. A patch
  C08060 against its own value read 0.24 (rounding); the same patch
  after a strong CDL read 18.44. Delta E 1976 is crude for saturated
  colours; CIEDE2000 is the better judge and needs a longer formula
  [judgment]. Never state a "just noticeable" figure without its
  viewing conditions.
Rule: name the white point and matrix in the script (sRGB D65 here)
and measure after the same conversion the viewer applies.
Trap: a PNG decoded from a YUV master has gone through a range and
matrix step; measure the master's own codes with `signalstats` and the
look in RGB, and do not mix the two in one number.
`oiiotool --printstats` on the same bar frame gave averages 101.35,
100.98 and 102.85 (of 255) with no NaN or Inf, matching the numpy mean
to within rounding.

## Tolerances

Take the numbers from `measures-and-tolerances.md`, not from here. The
code's job: print the measure, the limit and PASS or FAIL for each
shot, and keep the table in the grade folder. A script that cannot say
which frame failed is not a check. The LUT's own file is checked
separately with `../../scripts/lut-check.mjs` and the tags with
`../../scripts/colour-check.mjs`.

## Choosing

- A whole film, range and jumps: `ffprobe` with `signalstats`, one
  pass. Not numpy on every frame: decoding all of them is slow for no
  extra truth.
- A brand colour on a product shot: numpy Lab on a region of the still.
  Not `signalstats` hue: it is a coarse median over the whole frame.
- Two renders compared: `oiiotool --diff` (see the video-editing
  library). Not a hand-written pixel loop.
- A viewing decision (is this too warm for the client?): not a
  number. Show the scope and the reference side by side and record the
  client's note (`../../playbooks/client-review-session.md`).
