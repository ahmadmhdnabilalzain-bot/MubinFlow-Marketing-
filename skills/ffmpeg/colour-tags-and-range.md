# Colour tags and range

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: colours that look washed out or crushed after an encode, a
clip that changes colour on one platform, missing or wrong colour
tags, and the difference between limited and full range.

When you need X, read from the line of Y:
- What the tags are: "Four tags".
- Washed out or crushed picture: "Range".
- Tagging an output or keeping the tags: "Tagging and passing through".
- Finding what a file claims: "Reading the tags".

## Four tags

A video file carries four colour facts that a player reads, none of
which change the pixels by themselves:
- primaries (`color_primaries`): which red, green and blue;
  `bt709` for HD and web SDR, `bt2020` for UHD and HDR [S2].
- transfer (`color_trc`): the brightness curve; `bt709` for SDR,
  `smpte2084` (PQ) and `arib-std-b67` (HLG) for HDR, `iec61966-2-1`
  for sRGB.
- matrix (`colorspace` in FFmpeg): how Y, U and V relate to RGB;
  `bt709` for HD, `bt470bg` or `smpte170m` for SD, `bt2020nc` for UHD.
- range (`color_range`): `tv` (limited, 16 to 235 for 8-bit luma) or
  `pc` (full, 0 to 255).

Rule: every deliverable is tagged with all four. The agency's SDR
default is `bt709` for primaries, transfer and matrix, with `tv`
range [judgment]. An untagged file is guessed by the player: HD is
usually read as BT.709, but SD and some browsers differ, and the
result is a shift in saturation or a gamma error you cannot see on
your own screen.

Trap: tagging is not converting. `-colorspace bt709` on a file whose
pixels are BT.601 makes the file say the wrong thing; the pixels
need `colorspace` or `zscale` (colour-conversion-and-tonemap.md).

## Reading the tags

```sh
ffprobe -v error -select_streams v:0 -show_entries \
  stream=color_range,color_space,color_transfer,color_primaries,pix_fmt \
  -of default=nw=1 in.mp4
```

For the test source every field except `pix_fmt` prints `unknown`
(missing): the generated clip was never tagged. A phone clip usually
carries tags; a generated or rendered clip often does not. Probe
every input and write the result into the job file before anything
else.

## Range

Limited range puts black at 16 and white at 235 in 8-bit luma;
full range uses 0 to 255. A mismatch between the data and the tag is
the cause of two faults: a limited file read as full looks washed out
(blacks grey), a full file read as limited looks crushed (blacks
clip).

- Rule: video delivery is limited range (`tv`), 8-bit or 10-bit.
  Full range is for computer graphics sources, PNG and JPEG, and
  `yuvj` formats.
- The `scale` filter converts range with `in_range` and `out_range`
  (and the swscale flags `full_chroma_int`, `accurate_rnd` for
  RGB conversions) [S7][S2].

```sh
ffmpeg -i in.mp4 -vf "scale=in_range=tv:out_range=pc,format=yuvj420p" \
  -c:v libx264 -crf 18 -an full.mp4
ffmpeg -i full.mp4 -vf "scale=in_range=pc:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 18 -an -colorspace bt709 -color_primaries bt709 \
  -color_trc bt709 -color_range tv back.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=color_range,pix_fmt \
  -of csv=p=0 back.mp4
```

The probe prints `tv,yuv420p`. The range flag travels with the colour
tags: set all four (here `-colorspace`, `-color_primaries`,
`-color_trc` and `-color_range`), or the probe may print `unknown`.
Check the range of the actual pixels with `signalstats`: a clean
limited-range file has luma minimum 16 or above and maximum 235 or
below; full range reaches 0 and 255 (analysis-filters-detectors.md).

```sh
ffmpeg -i in.mp4 -vf \
  "signalstats,metadata=print:key=lavfi.signalstats.YMIN:file=/dev/stdout" \
  -an -f null - | grep YMIN | sed -n 1,2p
```

It prints one `lavfi.signalstats.YMIN=` line per frame (17 and 8 for the
first two frames of the test pattern, which is synthetic and dips
below 16).

Depart when: the master is full-range by design (a ProRes 4444 from a
compositing tool): record it and convert at the single delivery step.
Trap: converting range twice. Tag and convert exactly once, at the
end.

## Tagging and passing through

FFmpeg copies colour tags from the input to the output for most
encoders. They are lost when a filter that does not carry them
rebuilds the frame (some `scale` chains, `overlay`, anything through
RGB). Rule: set the four tags explicitly on every output
[S1]:

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -color_range tv -c:a copy tagged.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=color_range,color_space,color_transfer,color_primaries \
  -of csv=p=0 tagged.mp4
```

The probe prints `tv,bt709,bt709,bt709`. For a stream copy, the
`h264_metadata` bitstream filter rewrites the tags without
re-encoding [S36]:

```sh
ffmpeg -i in.mp4 -c copy -bsf:v \
  h264_metadata=colour_primaries=1:transfer_characteristics=1:\
matrix_coefficients=1:video_full_range_flag=0 meta.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=color_space,color_transfer -of csv=p=0 meta.mp4
```

Numbers: 1 is BT.709, 9 is BT.2020 primaries, 16 PQ, 18 HLG
(H.273 code points) [S36][judgment]. Only retag a file whose pixels
you know to be BT.709.

For a filter that drops tags, `setparams` sets them on the frames:
`setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:
range=tv` [S2].

## What a browser or phone does

A browser reads the tags and, for SDR, treats BT.709 as sRGB-like
display colour; a phone does the same. A file tagged BT.2020 PQ with
no tone mapping on an SDR display looks dull. Rule: a client film
that is SDR is delivered SDR; a graded HDR master is converted to an
SDR file for the platforms that need one, never shipped as the only
copy (colour-conversion-and-tonemap.md).

## Decision rules

- Rule: probe, tag explicitly, convert once.
- Default: bt709 primaries, transfer and matrix, tv range, yuv420p.
- Depart when: an HDR deliverable (encoding-h265.md) or a broadcast
  spec that states its own colour space.
- Trap: "it looks right on my screen". A colour-managed desktop
  hides a missing tag that a phone shows.

## Advanced: finding and repairing tags (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; options per the filters and
codecs manuals [S13901][S13902].

- Probe all five fields at once and log them; the bench `in.mp4`
  printed `unknown` for four of them, which is normal for generated
  files and common for screen recordings.
- Range from pixels, not tags: `signalstats` `YMIN` below 16 or
  `YMAX` above 235 on a file tagged `tv` means over-range pixels,
  not necessarily a wrong tag (the test pattern reaches 8).
- An HDR file with no tags plays dark and flat; HDR is identified
  only by `color_trc` of `smpte2084` or `arib-std-b67` and the
  primaries `bt2020`.
- `-color_range` set on an output only labels it. To convert, use
  `scale=in_range=..:out_range=..` first, then label.
- The H.273 numbers (1 BT.709, 9 BT.2020, 16 PQ, 18 HLG) are used by
  the `h264_metadata` and `hevc_metadata` bitstream filters; a
  retag by stream copy keeps the pixels as they were [S13902].

Trap: mixing a tagged phone clip and an untagged render in one
`concat`: the output gets one tag set, and one of them is wrong.
Convert each input to the working space first.

## Choosing

- A deliverable of unknown origin: probe, then tag; not guessing
  from how it looks on your screen.
- Known 709 pixels with missing tags: retag by stream copy
  (`h264_metadata`); not a re-encode.
- Pixels in another space: convert with `zscale` or `colorspace`,
  then tag; not a bare `-colorspace`.
- Full-range source into a limited-range delivery: convert range
  once, at the end; not at each step.
