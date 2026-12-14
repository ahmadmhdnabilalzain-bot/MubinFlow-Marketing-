# Encoding H.265 (HEVC, libx265)

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a smaller file than H.264, 10-bit or HDR delivery, or a
platform or client that asks for HEVC.

## When HEVC is the right choice

HEVC needs about half the bit rate of H.264 for similar quality, but
it encodes much slower and plays on fewer browsers [S13]. The agency
uses it for: HDR or 10-bit deliverables, 4K web files, a client who
asks for it, and masters where size matters (an alternative to
ProRes).

Rule: H.264 for every social and ad file; HEVC only on a stated
need. A platform converts the upload anyway (platform-handoff.md),
so the smaller file helps the upload, not the viewer.

Default when used:

```sh
ffmpeg -i in.mp4 -c:v libx265 -preset medium -crf 24 \
  -pix_fmt yuv420p -tag:v hvc1 -c:a aac -b:a 160k \
  -movflags +faststart hevc.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=codec_name,codec_tag_string,pix_fmt -of csv=p=0 hevc.mp4
```

The probe prints `hevc,hvc1,yuv420p`.

## CRF and presets

x265's CRF default is 28, which the wiki says looks like x264 at CRF
23 at about half the size [S13]. The range of x265 CRF is 0 to 51 [S35].
Presets: ultrafast to placebo, default medium [S30].

| Use | x265 CRF |
|---|---|
| Delivery, equal to x264 CRF 20 | 24 |
| Delivery, equal to x264 CRF 23 | 28 |
| Master or working copy | 18 to 20 |

(Judgment, based on the x264/x265 equivalence the wiki states.)

Trap: assuming the x264 CRF carries over. It does not; x265 at CRF 20
is a larger file than x264 at CRF 20 for the same look [S13].

## The hvc1 tag

Apple software needs `-tag:v hvc1` on HEVC for compatibility [S13];
without it a file can fail in QuickTime or Final Cut. Always add it
for MP4. Check with `codec_tag_string`
as above.

## 10-bit

```sh
ffmpeg -i in.mp4 -c:v libx265 -preset medium -crf 22 \
  -pix_fmt yuv420p10le -profile:v main10 -tag:v hvc1 \
  -c:a copy tenbit.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=profile,pix_fmt -of csv=p=0 tenbit.mp4
```

The probe prints `Main 10,yuv420p10le`. 10-bit removes banding in
gradients and skies even from an 8-bit source, at a small size cost
[judgment]. Depart from 10-bit when the target is an ad platform that
accepts only 8-bit.

## HDR10 and HLG tags

HDR delivery needs three things: 10-bit, BT.2020 primaries, the
transfer function (SMPTE 2084 PQ for HDR10, ARIB STD-B67 for HLG)
and, for HDR10, mastering-display and light-level metadata. Passing
the tags through (colour-tags-and-range.md) is not enough alone for
HDR10: x265 needs the mastering data set with `-x265-params`
(`hdr10=1:repeat-headers=1:colorprim=bt2020:transfer=smpte2084:
colormatrix=bt2020nc:master-display=...:max-cll=...`) [S35]. The
agency's rule is to deliver SDR unless a client supplies a graded HDR
master and its mastering values; do not invent them [judgment].

Quick tag check (the SDR 709 case):

```sh
ffmpeg -i in.mp4 -c:v libx265 -crf 24 -pix_fmt yuv420p10le \
  -tag:v hvc1 -colorspace bt709 -color_primaries bt709 \
  -color_trc bt709 -color_range tv -an tags709.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=color_space,color_primaries,color_transfer,color_range \
  -of csv=p=0 tags709.mp4
```

The probe prints `tv,bt709,bt709,bt709`: range, space, primaries and
transfer.

## Two-pass and capped

`-b:v` with `-x265-params pass=1` and `pass=2`, or `-x265-params
vbv-maxrate=8000:vbv-bufsize=16000` for a cap [S35]. The FFmpeg
`-maxrate` and `-bufsize` flags also reach x265.

## Speed and threads

x265 is slow: `medium` takes several times the time of x264 at the
same preset name [judgment]. Rule: preset `fast` or `medium` for
bulk work; `slow` only for a master. x265 uses its own thread pool,
so limit it with `-x265-params pools=N` when running jobs in parallel
(headless-at-scale.md).

## Decision rules

- Rule: HEVC on stated need; always `hvc1`.
- Default: CRF 24, preset medium, yuv420p, hvc1, faststart.
- Depart when: HDR (graded master only); 10-bit masters.
- Trap: HEVC to a platform whose browser preview cannot play it:
  the client sees a blank preview and thinks the upload failed.
