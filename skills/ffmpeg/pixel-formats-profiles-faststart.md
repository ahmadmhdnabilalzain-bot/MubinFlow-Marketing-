# Pixel formats, profiles and faststart

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a file that plays green, wrong or not at all on a phone, a
file that starts slowly on the web, and for choosing 8-bit or 10-bit.

## Pixel format

`yuv420p` is 8-bit with chroma at quarter resolution: the format
every phone, browser and social platform accepts [S22][S12]. 4:2:2
and 4:4:4 keep more colour detail and 10-bit adds gradations; they
suit masters and intermediates, not delivery.

Rule: force `-pix_fmt yuv420p` on every H.264 delivery file. The
wiki says QuickTime and most other players support only 4:2:0 planar
colour [S12].

```sh
ffmpeg -i in.mp4 -vf format=yuv444p -c:v libx264 -crf 20 -an p444.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=profile,pix_fmt -of csv=p=0 p444.mp4
```

The probe prints `High 4:4:4 Predictive,yuv444p`. That file looks
fine in a desktop player and fails on many phones. Check `pix_fmt`
on every output (judging-an-ffmpeg-output.md).

Depart when: 10-bit HDR delivery (`yuv420p10le`, HEVC, see
encoding-h265.md); a ProRes master (`yuv422p10le`); graphics with
saturated text edges that smear under 4:2:0, where 4:4:4 PNG or a
render at higher resolution is the answer.
Trap: converting RGB (a screen capture, a PNG sequence) straight to
yuv420p with a default converter loses text sharpness and may shift
colour; set the matrix and range explicitly (colour-tags-and-range.md).

## Why 4:2:0 hurts red text

Chroma is sampled once per 2x2 block, so a thin red line on a dark
background halves in colour sharpness. For titles, keep strokes
above 3 px, avoid pure red on black, and render type at the final
size rather than scaling after [judgment]. Higher CRF makes it worse.

## Profiles and levels

Profile names for H.264: baseline, main, high, high10, high422,
high444 [S12]. Leave the profile to the encoder; set `-profile:v
high` and `-level` only for a device that asks. `profile:v baseline`
costs compression and is for devices from before 2012 [judgment].
For HEVC, use `main` (8-bit) and `main10` (10-bit) [S35].

## Faststart

An MP4 stores its index (the `moov` atom) at the end by default; a
browser must download the whole file before it can start. `-movflags
+faststart` moves it to the front in a second pass [S12][S3].

```sh
ffmpeg -i in.mp4 -c copy -movflags +faststart fs.mp4
ffmpeg -i in.mp4 -c copy slow.mp4
for f in fs slow; do
  ffprobe -v trace $f.mp4 2>&1 | grep -E "type:'(moov|mdat)'" \
    | sed -n 1p | sed "s/^/$f first: /"
done
```

For the faststart file the first top-level box after `ftyp` is
`moov`. An MP4 written without it ends with `moov`. Check in a
script: `ffprobe -v trace` prints the box order.

Rule: always `+faststart` for any MP4 meant for a browser, a social
upload or a messaging app. It is free on a copy and needs a second
pass on a long file.
Depart when: fragmented MP4 for streaming: `-movflags
frag_keyframe+empty_moov+default_base_moof` [S3].
Trap: a progressive upload API that reads the first megabytes for a
preview: a file without faststart shows no preview.

## Metadata and compatibility tags

- HEVC in MP4 needs `-tag:v hvc1` for Apple players (encoding-
  h265.md) [S13].
- `-metadata:s:v:0 rotate=90` is ignored by new builds; rotate with
  `transpose` and clear the display matrix (reframing-social-
  ratios.md).
- Pixel aspect: leave `setsar=1` on output; a non-square SAR in a
  social file is stretched or ignored depending on the app.

## Decision rules

- Rule: yuv420p, 8-bit, faststart for delivery; 10-bit and 4:2:2 for
  masters.
- Default: `-pix_fmt yuv420p -movflags +faststart`.
- Depart when: HDR delivery or a master.
- Trap: the file you never opened on a phone.

## Advanced: what 4:2:0 costs thin red lines (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. Test: a 1280x720 black frame with
1 px and 2 px red lines (the shape of small red type), made lossless
as RGB, then encoded at CRF 18 in three pixel formats and compared
in RGB with PSNR and SSIM [S13901]:

| Format | Size | PSNR | SSIM |
|---|---|---|---|
| yuv420p | 4.59 KB | 39.1 dB | 0.9903 |
| yuv422p | 4.63 KB | 42.9 dB | 0.9940 |
| yuv444p | 4.54 KB | 66.2 dB | 0.9948 |

- Sizes were equal because the picture is nearly empty; the loss
  was in the colour detail, 27 dB between 4:2:0 and 4:4:4.
- A phone will not play 4:4:4 or 4:2:2 H.264 reliably, so the fix
  for brand red on small type is design: make type 3 px or thicker
  strokes, use a dark outline, or keep the red as a fill (see
  design-foundations for type sizes) [judgment].
- Faststart: `-movflags +faststart` moves the index to the front in
  a second pass; the bench `in.mp4` lacks it and a truncated copy
  failed to open, which shows the index is needed to start.

Trap: judging red type on a 4:4:4 preview in an editor, then
delivering 4:2:0. Check the final file zoomed to 200%.

## Choosing

- Delivery to phones and platforms: `yuv420p`; not 4:2:2 or 4:4:4,
  which many players reject.
- A master with graphics and thin type: 4:2:2 10-bit ProRes or
  4:4:4; not 4:2:0, which has already lost the chroma detail.
- Screen recordings with small coloured text: record at 4:4:4 or
  PNG, scale up and design the type larger for delivery.
