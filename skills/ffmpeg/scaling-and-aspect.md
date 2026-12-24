# Scaling and aspect

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: resizing a film, padding or cropping to a frame, a picture
that looks stretched or soft, and the sample aspect ratio (SAR) and
display aspect ratio (DAR) of a file.

## The scale filter

`scale=w:h` resizes. Either value may be `-1` (keep the aspect) or
`-2` (keep the aspect and round to an even number, which H.264 with
4:2:0 needs) [S16][S2]. Its `flags` choose the algorithm; the default
for the filter is bicubic [S7][S2].

Rule: `scale=W:-2:flags=lanczos` to resize by width; both numbers
only when the aspect is meant to change (it will distort the
picture) or when a later `crop` or `pad` is coming.

```sh
ffmpeg -i in.mp4 -vf "scale=1280:-2:flags=lanczos" -c:v libx264 \
  -crf 20 -an down.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 down.mp4
```

The probe prints `1280,720`. Trap: `scale=1280:-1` on a size that
gives an odd height; libx264 refuses `yuv420p` with an odd dimension.
Use `-2`.

## Which algorithm

- `bicubic`: the default; soft, no ringing; fine for most [S7].
- `lanczos`: sharper, can ring on hard edges; the choice for
  downscales of photographic or generated pictures [S7][judgment].
- `spline`, `neighbor`: neighbor for pixel art and QR codes, so
  edges stay hard; never for photographs [S7].
- `accurate_rnd+full_chroma_int` adds exactness when converting
  through RGB; slower [S7].

Upscaling does not add detail. A plain resize of 720p to 1080p is
allowed, once, at the end; nothing goes past 1080p or 1920 wide and no
generation upscaler is used (client's 4K footage is cropped and
exported down) [judgment]. Tell the client the real resolution
(judging-an-ffmpeg-output.md). Never scale twice: each pass softens.

Depart when: scaling HDR or a colour-critical file: use `zscale`,
which scales with a better filter and carries the tags (colour-
conversion-and-tonemap.md) [S2].

## Aspect ratio: SAR and DAR

DAR = SAR x width / height. Almost all modern files are square pixel
(SAR 1:1). A file with SAR 4:3 or 16:11 (some old PAL or camera
footage) shows as the wrong shape unless the player applies it.

```sh
ffprobe -v error -select_streams v:0 -show_entries \
  stream=sample_aspect_ratio,display_aspect_ratio -of csv=p=0 in.mp4
```

The probe prints `1:1,16:9`. Rule: `setsar=1` after any scale that
changes the shape, and always before a join or an overlay; a mixed SAR
is the usual cause of one clip looking stretched after a concat
(joining-concat.md).

## Fitting a picture into a frame

Two choices: letterbox or pillarbox with `pad` (nothing is lost), or
cover with `crop` (the edges are lost).

```sh
ffmpeg -i in.mp4 -vf \
  "scale=1080:1080:force_original_aspect_ratio=decrease,\
pad=1080:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1" \
  -c:v libx264 -crf 20 -an pad.mp4
ffmpeg -i in.mp4 -vf \
  "scale=1080:1080:force_original_aspect_ratio=increase,\
crop=1080:1080,setsar=1" \
  -c:v libx264 -crf 20 -an cover.mp4
for f in pad cover; do
  ffprobe -v error -select_streams v:0 -show_entries \
    stream=width,height -of csv=p=0 $f.mp4
done
```

`force_original_aspect_ratio=decrease` fits inside the box;
`increase` fills it and overflows, which `crop` then trims [S2]. Both
files are 1080x1080. Rule: `decrease` plus `pad` when nothing may be
cut (product shots, logos, text); `increase` plus `crop` when the frame
must be full and the subject is centred. Check where the crop lands
with a frame grab (stills-and-contact-sheets.md).

Pad colour: black, or the brand colour as `color=0x0b3d2e`; a blurred
copy of the picture behind it is the social look and is in reframing-
social-ratios.md.

## Cropping and detecting borders

```sh
ffmpeg -i in.mp4 -vf "crop=1440:810:240:135" -c:v libx264 -crf 20 \
  -an crop.mp4
ffmpeg -loglevel info -i in.mp4 -vf cropdetect=limit=24:round=2 \
  -an -f null - 2>&1 | grep -o "crop=[0-9:]*" | sort | uniq -c \
  | sort -rn | sed -n 1,1p
```

`crop=w:h:x:y` takes the size first and the top-left corner after
[S2]. `cropdetect` prints the crop that removes black bars; take the
most frequent value over a whole file, not the first line. In this
test the detector prints `crop=1920:1080:0:0`, the whole frame, as the
test source has no bars.

## Safe sizes

Even dimensions for 4:2:0; multiples of 16 for the cleanest H.264
macroblock use, but 1080 is not one and works; do not round 1080
to 1088 [judgment]. For a size the encoder dislikes, `force_divisible_by`
on `scale` rounds a computed size [S2].

## Decision rules

- Rule: one scale, at the end, `-2` for the free side, `setsar=1`.
- Default: `lanczos` down, `bicubic` otherwise, pad for no loss,
  crop for fill.
- Depart when: HDR or 10-bit colour-critical: `zscale`.
- Trap: scaling an anamorphic or non-square file as if it were
  square; the picture ends up stretched in every player.

## Advanced: scaler flags measured (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. Source: 6 s of `mandelbrot`
at 1280x720 reduced to 640x360, encoded at CRF 12, then compared to
the source scaled with lanczos (SSIM, filters manual [S13901];
scaler flags in the scaler manual [S13907]):

| Flag | Size | SSIM |
|---|---|---|
| fast_bilinear | 2.46 MB | 0.9694 |
| bilinear | 1.53 MB | 0.9904 |
| bicubic (default) | 1.92 MB | 0.9948 |
| lanczos | 2.03 MB | 0.9955 |
| spline | 2.02 MB | 0.9951 |

- `fast_bilinear` was both the worst and the largest; never use it.
- Lanczos gave the highest similarity for 6% more bytes than the
  default bicubic; on a logo or type reduction it is the sharper.
- The comparison reference was itself lanczos-scaled, which favours
  lanczos a little; look at the frames before choosing a house flag.

Trap: scaling twice (a platform's 1080p to a 720p cut-down, then the
social 720 to 540). Scale once from the master.

## Choosing

- Down-scaling a master for delivery: `flags=lanczos`; not the
  default on type-led films, whose edges soften.
- A live or real-time preview: `bilinear`; not `fast_bilinear`.
- Up-scaling a small logo: render the logo at size from vector;
  not any scaler flag.
- Aspect change with no crop: `pad` with the brand colour; not a
  stretch that changes proportions.
