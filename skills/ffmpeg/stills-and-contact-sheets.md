# Stills, thumbnails and contact sheets

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: a poster frame, thumbnails, frames for review, a contact
sheet of a whole film, and frame grabs for checking a render.

## One frame

```sh
ffmpeg -ss 4 -i in.mp4 -frames:v 1 -q:v 2 frame.jpg
ffmpeg -ss 4 -i in.mp4 -frames:v 1 frame.png
ffprobe -v error -show_entries stream=width,height -of csv=p=0 frame.png
```

The probe prints `1920,1080`. `-ss` before `-i` is fast and accurate
for a transcode (seeking-and-keyframes.md); `-frames:v 1` stops after
one frame; JPEG quality is `-q:v` from 2 (best) to 31 [S1]. PNG is
lossless: use it for review and for text; JPEG for a web poster.

Rule: grab at the exact time of the beat, never at 0 (often black or a
fade) or at the last frame. Colour: a grab from a BT.709 file written
as PNG is untagged RGB; a viewer sees it as sRGB, which for SDR is
what you want. For HDR use the tone-mapped copy (colour-conversion-
and-tonemap.md).

## A poster frame for the web

```sh
ffmpeg -ss 4 -i in.mp4 -frames:v 1 \
  -vf "scale=1280:-2:flags=lanczos" -q:v 3 poster.jpg
ffmpeg -i in.mp4 -i poster.jpg -map 0 -map 1 -c copy \
  -disposition:v:1 attached_pic cover.mp4
ffprobe -v error -show_entries stream=codec_name,disposition=attached_pic \
  -of csv=p=0 cover.mp4
```

The probe prints `h264`, `aac` and `mjpeg`: the third stream is the
cover picture.
Most platforms ignore the embedded cover and ask for a separate
upload; deliver the JPEG next to the film. Trap: an attached picture
is a video stream and can be chosen by a later `-map 0:v:0`
(stream-selection-and-map.md).

## Every N seconds

```sh
mkdir -p thumbs
ffmpeg -i in.mp4 -vf "fps=1/2,scale=320:-2" thumbs/t_%03d.jpg
ls thumbs | wc -l
```

The count is 5: one frame every 2 s for 10 s [S19]. The `fps` filter
takes a rate, `1/2` meaning one per two seconds. To get the most
representative frame of each batch, `thumbnail=n=50` picks the best of
each 50 frames [S2].

## Contact sheet

```sh
ffmpeg -i in.mp4 -vf \
  "fps=1/1,scale=240:-2,tile=5x2:padding=4:margin=4:color=black" \
  -frames:v 1 sheet.png
ffprobe -v error -show_entries stream=width,height -of csv=p=0 sheet.png
```

The probe prints `1224,284`: five tiles of 240 plus 4 px gaps and
margins across, two of 136 down [S19][S2]. Rule: a contact sheet of one frame a
second (or per scene) lets a viewer or a reviewer scan a whole film
once; label it with times by `drawtext=text=%{pts\:hms}` before the
`tile`.

```sh
ffmpeg -i in.mp4 -vf \
  "fps=1/2,scale=320:-2,drawtext=text='%{pts\:hms}':x=6:y=6:\
fontsize=20:fontcolor=white:box=1:boxcolor=black@0.5:\
fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf,tile=5x1" \
  -frames:v 1 sheet-times.png
```

## Scene thumbnails

```sh
ffmpeg -i b.mp4 -i a.mp4 -filter_complex \
  "[0:v][1:v]concat=n=2:v=1:a=0,select='eq(n,0)+gt(scene,0.4)'" \
  -vsync vfr scenes_%02d.png
ls scenes_*.png | wc -l
```

The count is 2: the first frame and the cut. Use `-fps_mode vfr` in
newer scripts; `-vsync` still works in 6.1 but is the older name [S1].

## Checking a render

A grab is the agent's eyes on a render: grab at the start, the
middle, the end and at each caption and logo time, then compare with
what is expected (pixel sample or a viewer's look). Rule: a render
with captions is checked with a grab at the first and last caption;
one with a logo at a time the logo is on; the file is not passed
until the grabs exist and are not blank (analysis-filters-detectors.md:
`signalstats` YAVG near zero means black).

## Decision rules

- Rule: exact time, PNG for checks, JPEG for posters, lanczos for
  downscale.
- Default: `-ss` before `-i`, `-frames:v 1`.
- Depart when: a grab from an interlaced source: deinterlace first.
- Trap: a grab from a copy-cut file whose first frames are not
  decodable.

## Advanced: sheets that find faults (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`.

- `fps=1/2,scale=320:-1,tile=5x1` made a 1600x180 sheet from the
  10 s bench file: a frame every 2 s, five across (ran).
- Sample where changes are, not on a clock: `select='gt(scene,0.3)'`
  (analysis-filters-detectors.md) gives one frame per cut; a sheet
  of cuts shows the film's rhythm and a wrong shot at a glance.
- Add the time to each frame with `drawtext` (`pts\:hms`) so a
  reviewer can cite a time, not a position.
- A still for a thumbnail: take a frame from the sharpest moment;
  `thumbnail=n=100` picks the most typical of each 100 frames,
  which is often a poor choice for a face: choose by eye from a
  sheet [S13901].
- A frame for review: PNG, not JPEG; JPEG artefacts can pass for
  encode faults.

Trap: a sheet from a stream copy cut. The first frame can be a
non-key frame and show grey blocks; seek on re-encoded files.

## Choosing

- Reviewing a long film for faults: a scene-change sheet plus the
  detectors; not scrubbing alone.
- A cover image: hand-picked frame at full size; not `thumbnail`.
- A proof for a client: sheet with time stamps at 1 frame per
  scene; not every second.
