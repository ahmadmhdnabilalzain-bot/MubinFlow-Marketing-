# Colour conversion, tone mapping and LUTs

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: converting between colour spaces, turning HDR into SDR,
applying a LUT, and keeping a pipeline's tags honest.

When you need X, read from the line of Y:
- BT.601 to BT.709 or any matrix change: "Matrix and primaries".
- HDR to SDR: "Tone mapping".
- A LUT from the colourist: "Applying a LUT".
- Which filter: "Choosing between zscale and colorspace".

## Choosing between zscale and colorspace

- `zscale` (the zimg library) converts primaries, transfer, matrix and
  range, resizes with high quality, and handles HDR transfers; it is
  the right tool for HDR work [S2].
- `colorspace` is simpler and handles SDR space conversions with its
  `all`, `space`, `trc`, `primaries`, `range` options [S2].
- `scale` converts the matrix only through the swscale defaults and
  can mis-tag; use it for size, not colour [S7].
- `libplacebo` can do all of it on a GPU or Vulkan; in this build it
  is a filter with no device here, so it was not run [judgment].

Rule: `zscale` for anything involving HDR or a transfer curve;
`colorspace` for a simple 601 to 709; always set the input tags
first with `setparams` when the file has none.

## Matrix and primaries

```sh
ffmpeg -i in.mp4 -vf \
  "setparams=colorspace=smpte170m:color_primaries=smpte170m:\
color_trc=smpte170m,\
zscale=matrix=709:primaries=709:transfer=709:range=tv,format=yuv420p" \
  -c:v libx264 -crf 18 -an -colorspace bt709 -color_primaries bt709 \
  -color_trc bt709 to709.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=color_space,color_transfer -of csv=p=0 to709.mp4
```

The probe prints `bt709,bt709`. The `setparams` tells FFmpeg what the
untagged source is; `zscale` then converts to BT.709. If the first
step is omitted, an untagged input is guessed [S2].

Depart when: SD material (601) enters an HD cut: convert it, do not
retag it. Trap: converting a clip that already is 709 as if it were
601 shifts reds and greens; probe the source tags before choosing.

## Tone mapping HDR to SDR

For HDR10 (PQ, BT.2020) or HLG sources made into SDR: linearise,
convert primaries, tone-map in floating point, set the SDR transfer
[S2]:

```sh
ffmpeg -f lavfi -i "testsrc2=size=1280x720:rate=25:duration=2,\
format=yuv420p10le,setparams=colorspace=bt2020nc:\
color_primaries=bt2020:color_trc=smpte2084:range=tv" \
  -c:v libx265 -crf 22 -pix_fmt yuv420p10le -tag:v hvc1 \
  -colorspace bt2020nc -color_primaries bt2020 -color_trc smpte2084 \
  hdr-test.mp4
ffmpeg -i hdr-test.mp4 -vf \
  "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,\
tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,\
format=yuv420p" \
  -c:v libx264 -crf 18 -colorspace bt709 -color_primaries bt709 \
  -color_trc bt709 -color_range tv sdr.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=pix_fmt,color_space,color_transfer -of csv=p=0 sdr.mp4
```

The probe prints `yuv420p,bt709,bt709`. Chain order is the point: to
linear light first (`t=linear`, `npl=100` sets the nominal peak), to
BT.709 primaries, then the tone map on float data, then back to the
SDR transfer and 8-bit [S2]. The test clip is a generated pattern
tagged HDR; it exercises the chain, it is not a judgment of how real
HDR footage maps.

Algorithms: `hable` keeps highlights and is the usual default, `mobius`
and `reinhard` are softer, `clip` just clips [S2]. `desat=0` stops
the filter desaturating bright colours, which is often wanted for
brand colours [judgment]. Rule: judge the result on the real clip
with a viewer, and check that brand colours stay within a tolerance
(a sampled-pixel comparison, not a feeling).

Depart when: the client supplied an SDR grade alongside the HDR: use
it. The colourist's grade beats an automatic map every time
[judgment]. Trap: tone mapping with the wrong input tags: the chain
assumes the transfer is PQ or HLG as tagged, so an untagged HDR file
comes out dark and flat.

## Applying a LUT

A 3D LUT from the colourist is applied with `lut3d`:

```sh
cat > tint.cube <<'C'
TITLE "tiny warm"
LUT_3D_SIZE 2
0.0 0.0 0.0
1.0 0.0 0.0
0.0 1.0 0.0
1.0 1.0 0.0
0.0 0.0 0.9
1.0 0.0 0.9
0.0 1.0 0.9
1.0 1.0 0.9
C
ffmpeg -i in.mp4 -vf "lut3d=file=tint.cube:interp=tetrahedral" \
  -c:v libx264 -crf 18 -an lut.mp4
```

A two-point cube like this is only a test: it multiplies blue by 0.9.
A real LUT has 17, 33 or 65 points per axis. `interp=tetrahedral` is
the accurate choice [S2].

Rules for a LUT:
- Know the LUT's input space: a Rec.709-to-look LUT expects Rec.709
  limited-range input; feed it log or HDR and the result is wrong.
- The LUT acts on RGB, so FFmpeg converts YUV to RGB before and after;
  set `format=rgb24` or `gbrp` explicitly if exactness matters, and
  tag the result as after the grade (colour-tags-and-range.md).
- A LUT is applied once, at one place in the pipeline: not at an
  edit and again at export.

## Keeping tags through a pipeline

1. Probe and record the four tags of every input.
2. Convert every input to the job's working space first.
3. Tag explicitly at the end.
4. Probe the output and compare the four tags with the plan.

Trap: a chain where `overlay` or `scale` rebuilds frames and drops
the tags; the encoder then writes no tags. The explicit output tags in
colour-tags-and-range.md are the repair.

## Decision rules

- Rule: tag, convert once, tag again at the end.
- Default: zscale chain to BT.709 SDR for HDR sources, `hable`,
  `desat=0`.
- Depart when: the client provides an SDR grade; the colourist's LUT.
- Trap: tone mapping an SDR file; the chain brightens nothing and
  desaturates.
