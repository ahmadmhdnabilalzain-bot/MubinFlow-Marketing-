# GIF, WebP and AVIF

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: an animated image or a still image in a web format, and why
a short H.264 or WebM video is usually the better answer.

## When to use which

- Looping silent animation for the web: a short H.264 MP4 or WebM
  video that autoplays muted is smaller and smoother than a GIF, by a
  large factor [judgment]. Use an MP4; we send no GIF [judgment].
- Animated WebP: smaller than GIF, supports alpha and more colours,
  widely supported in browsers.
- Animated AVIF: smallest, with weaker support in email and apps.
- Still images: WebP and AVIF replace JPEG and PNG on the web; keep
  PNG and JPEG for hand-offs.

Rule: we make and send no GIF. Video first; WebP for the web. The GIF
steps below are reference only, even where nothing else
shows. Every animation shows 30 to 60 new frames a second, GIFs
included, so the source must already hold 30 fps or more; frames are
never repeated to reach it [judgment].

## A good GIF: a palette

GIF has 256 colours. A palette made from the clip's own colours
beats the default one by a wide margin: two passes through
`palettegen` and `paletteuse` [S2].

```sh
ffmpeg -t 3 -i in.mp4 -vf \
  "fps=30,scale=480:-2:flags=lanczos,split[a][b];\
[a]palettegen=stats_mode=diff[p];\
[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  -loop 0 out.gif
ls -l out.gif | awk '{print $5}'
```

A width of 480 keeps it small (`fps=30` here; the bench source is
25 fps, so use a 30 fps or faster source for delivery);
`stats_mode=diff` builds
the palette from what moves; `dither=bayer` keeps edges clean (use
`sierra2_4a` for smooth gradients, at a larger size) [S2]. `-loop 0`
loops forever. Rule: 30 fps, width 480 or less, 3 to 6 s, and check
the size against the destination's limit; if it is too big, send MP4
[judgment].
Trap: a GIF made without a palette step: banding and dithering noise
on gradients and skin; the file is also bigger.

## Animated WebP

```sh
ffmpeg -t 3 -i in.mp4 -vf "fps=30,scale=480:-2" -c:v libwebp \
  -lossless 0 -q:v 70 -loop 0 -preset default -an out.webp
ffprobe -v error -show_entries stream=codec_name -of csv=p=0 out.webp
```

The probe prints `webp`. `-lossless 1` for graphics with flat colour;
`-q:v` 0 to 100 for the lossy mode [S4]. Use `-preset picture` or
`drawing` or `icon` to tune for the content.

## WebP and AVIF stills

```sh
ffmpeg -ss 4 -i in.mp4 -frames:v 1 -c:v libwebp -q:v 80 still.webp
ffmpeg -ss 4 -i in.mp4 -frames:v 1 -c:v libaom-av1 -crf 30 \
  -still-picture 1 -cpu-used 8 still.avif
ls -l still.webp still.avif | awk '{print $5, $9}'
```

The WebP is 54 KB and the AVIF 33 KB; the PNG of the same frame is
343 KB. AVIF
stills use an AV1 encoder with `-still-picture 1` [S15][S4]; `libjxl`
(JPEG XL) is also compiled, but browser support is poor and it is not
a delivery format for the agency [judgment].

## Animated AVIF

```sh
ffmpeg -t 2 -i in.mp4 -vf "fps=30,scale=480:-2" -c:v libsvtav1 \
  -crf 40 -preset 8 -pix_fmt yuv420p -an anim.avif
ffprobe -v error -show_entries stream=codec_name -of csv=p=0 anim.avif
```

The probe prints `av1`. Check playback in the target app before
delivering: support is the question, not the encode.

## Decision rules

- Rule: video first, WebP next, GIF last; palette always.
- Default: 30 fps, width 480, palettegen/paletteuse, loop 0.
- Depart when: alpha needed: WebP, APNG or WebM (alpha-and-
  sequences.md), not GIF (1-bit transparency).
- Trap: a GIF of a dark scene or a gradient: it bands; make a short
  video instead.

## Advanced: sizes on one clip (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. Clip: 3 s of `mandelbrot`,
12 fps, 480 px wide, a detailed moving picture. The 12 fps run is for
comparing formats only; we do not ship it. Sizes:

| File | Size |
|---|---|
| H.264 MP4, CRF 24, no audio | 77 KB |
| animated WebP, quality 70 | 328 KB |
| GIF, default palette | 1.33 MB |
| GIF, `palettegen` and bayer dither | 2.29 MB |

- The MP4 was 17 times smaller than the GIF. A GIF is a fallback
  for places that accept nothing else; everywhere else use MP4 or
  WebM with `autoplay muted loop
  playsinline`.
- Dithering raised the GIF by 72% here: it buys smoother gradients
  at a size cost. Use `dither=none` for flat brand graphics and
  `bayer` only for photographic content.
- The palette options (`stats_mode=diff`, `diff_mode=rectangle`)
  are in the filters manual [S13901].
- A single still: AVIF (`libaom-av1 -still-picture 1`), WebP and
  JPEG made 25, 42 and 68 KB at the settings tried (not matched for
  quality); compare at matched SSIM before choosing a format.

Trap: a 3 MB GIF "hero" on a landing page. It blocks the load and
looks worse than a 100 KB MP4.

## Choosing

- A short loop on a web page: MP4 or WebM with the loop attributes;
  not a GIF.
- A place that shows no video: a GIF, flat in colour, with a still
  first frame (email campaigns are not a service we sell) [judgment].
- A sticker or reaction with transparency: animated WebP or a PNG
  sequence; not a GIF, whose edge is one bit.
- A still for the web: WebP or AVIF with a JPEG fallback; not PNG
  for photographs.
