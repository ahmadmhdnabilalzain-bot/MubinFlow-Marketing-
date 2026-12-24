# Overlays, logos and safe areas

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: putting a logo, a watermark, a lower third or an end card
on a film, with alpha, timing and the safe areas of each ratio.

## The overlay filter

`overlay=x:y` draws the second input over the first. The second
input's alpha is used when its pixel format has one (PNG with
transparency, ProRes 4444, WebM alpha) [S2]. Position uses
expressions: `W` and `H` are the base size, `w` and `h` the overlay.

Rule: scale the logo to its final size first, with `scale=-1:H`, then
overlay at an offset from an edge, in pixels computed from the safe
area.

```sh
ffmpeg -i in.mp4 -i logo.png -filter_complex \
  "[1:v]scale=240:-1[lg];[0:v][lg]overlay=W-w-60:60:format=auto[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy \
  logo-tr.mp4
ffmpeg -ss 1 -i logo-tr.mp4 -frames:v 1 logo-tr.png
```

The logo sits 60 px from the top and right edges. `format=auto` picks
the right pixel format for an overlay with alpha [S2]. Trap: an
overlay input that is a single PNG ends after one frame unless it is
looped: `-loop 1 -i logo.png` or `-stream_loop`; with a still image
the overlay filter repeats the last frame, and `eof_action=repeat`
(the default) keeps it. If the logo vanishes after the first frame,
the input ended and the filter shut down: check `-shortest` and
`eof_action`.

## Timed overlays

`enable='between(t,2,8)'` shows an overlay from 2 to 8 s. For a fade
of the logo itself, fade its alpha first:

```sh
ffmpeg -i in.mp4 -loop 1 -t 10 -i logo.png -filter_complex \
  "[1:v]format=rgba,fade=t=in:st=2:d=0.5:alpha=1,\
fade=t=out:st=8:d=0.5:alpha=1[lg];\
[0:v][lg]overlay=W-w-60:60:shortest=1[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy \
  logo-fade.mp4
```

`fade=...:alpha=1` fades the alpha channel, not the colours [S2].
`shortest=1` ends the output with the shortest input. Rule: fade
logos in and out in 0.4 to 0.6 s [judgment]; a sudden pop reads as an
error.

## Lower thirds and end cards

A lower third is a PNG sequence or ProRes 4444 clip with alpha made
elsewhere (alpha-and-sequences.md), overlaid with its start time:

```sh
ffmpeg -i in.mp4 -f lavfi -i \
  "color=c=0x0b3d2e@0.85:s=900x140:d=3,format=rgba" -filter_complex \
  "[1:v]setpts=PTS+2/TB[lt];[0:v][lt]overlay=60:H-h-200:\
eof_action=pass[v]" -map "[v]" -map 0:a -c:v libx264 -crf 20 \
  -pix_fmt yuv420p -c:a copy lower.mp4
```

`setpts=PTS+2/TB` delays the overlay by 2 s; `eof_action=pass`
shows the base alone when the overlay ends [S2]. Rule: build text
graphics outside FFmpeg (the graphic designer's tools or a rendered
HTML frame), never with `drawtext` for brand type or Arabic
(arabic-captions-libass.md).

An end card appended to the film is a join, not an overlay
(joining-concat.md): make it the same size, rate, SAR and sample
rate, then concat.

## Safe areas

A safe area is the part of the frame no interface covers. The figures
per platform are in the platform-specs [quick
reference](../platform-specs/quick-reference.md) (for Meta Reels ads:
top 14%, bottom 35%, sides 6%; Pinterest and others differ). Rule:
overlays and captions stay inside the most restrictive area among
the destinations, and 9:16 gets a bigger bottom margin than 16:9.

Compute margins from the frame:

| Frame | Left/right | Top | Bottom |
|---|---|---|---|
| 1080x1920 (Reels ads) | 65 px | 270 px | 670 px |
| 1080x1080 | 54 px | 54 px | 54 px (5%) |
| 1920x1080 | 96 px | 54 px | 108 px |

(The 9:16 row is 6%, 14% and 35% of the frame from platform-specs;
the other two rows are the agency's working margins, judgment
[judgment].) Check with a guide:

```sh
ffmpeg -f lavfi -i color=c=0x303030:s=1080x1920:d=1 -vf \
  "drawbox=x=65:y=270:w=950:h=980:color=lime@0.6:t=6" \
  -frames:v 1 guide.png
ffprobe -v error -show_entries stream=width,height -of csv=p=0 guide.png
```

The probe prints `1080,1920`. Overlay the guide on a frame grab and
check that no logo or text crosses it.

## Watermarks and review copies

A review copy carries a diagonal or corner mark with the job id and
"not for release" at low opacity; the original never carries it.

```sh
ffmpeg -i in.mp4 -vf "drawtext=text='REVIEW COPY':fontsize=64:\
fontcolor=white@0.35:x=(w-text_w)/2:y=(h-text_h)/2:\
fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf" \
  -c:v libx264 -crf 24 -preset veryfast -c:a copy review.mp4
```

`drawtext` is fine here: short Latin text in a known font
(arabic-captions-libass.md covers when it is not).

## Decision rules

- Rule: logo scaled first, offset from edges, inside the safe area,
  faded.
- Default: PNG logo, 240 px wide at 1080 wide, 60 px margin, 0.5 s
  fades [judgment].
- Depart when: a vector or animated logo: render to ProRes 4444 or a
  PNG sequence first.
- Trap: logo with a premultiplied or white-matted edge: a light halo
  around the logo on dark footage. Export the logo straight alpha and
  check the edge on a dark frame.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`: a timed logo
(`scale=240:-1`, `overlay=W-w-60:60:enable='between(t,1,3)'`) ran and
wrote a clean file [S13901].

- A static brand logo for the whole film: PNG overlay with margins
  from the safe area; not a burned-in logo in the master, which
  cannot be removed for another platform.
- A logo that animates in or out: a ProRes 4444 or WebM overlay
  rendered in a design tool (alpha-and-sequences.md); not an
  `overlay` with `fade` on a PNG, which is limited.
- A watermark on a review copy: low-opacity, centred or diagonal,
  burned; not the corner logo a client can crop.
- Vector logo at final size: render it at that size; not scaled at
  encode time from a small PNG.
- Check the first and last frame where the logo appears; `enable`
  times are in seconds of the input, not frames.
