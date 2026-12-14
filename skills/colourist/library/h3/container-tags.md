# Tags and flags: what a file says about its own colour

Verified: 2026-12-14

When you need X, read from the line of Y:
- The code numbers for primaries, transfer and matrix: "Code points".
- Which tag set a given master needs: "Tag sets".
- How to write or fix tags with FFmpeg or x265: "Writing tags".
- How to prove a file's tags: "Reading tags" and the script.
- Which route fits a brief: "Choosing".

## When to use

Use before delivery, and whenever a file looks right in one player and
wrong in another. A tag is a claim in the file; the pixels are not
changed by it. Pixel conversion is `tonemap-operators.md`; platform
behaviour is `../../frameworks/platform-re-encoding.md`.

## Code points

The numbers are defined by ITU-T H.273 (in force 07/24) and match the
three-number "nclc" form that Resolve reads in QuickTime files as
primaries-transfer-matrix, for example 1-1-1 [S7019][S7010]. The
values a UAE job meets [S7010]:

- Primaries: 1 BT.709, 5 BT.470BG, 6 SMPTE 170M, 9 BT.2020, 11 DCI
  P3, 12 P3 D65.
- Transfer: 1 BT.709, 6 SMPTE 170M, 13 IEC 61966-2-1 (sRGB), 14 and 15
  BT.2020 10 and 12 bit, 16 SMPTE ST 2084 (PQ), 18 ARIB STD-B67 (HLG).
- Matrix: 0 GBR (RGB), 1 BT.709, 6 SMPTE 170M, 9 BT.2020 non-constant
  luminance.

Range (limited "tv" 16 to 235, or full "pc" 0 to 255 for 8-bit) is a
fourth flag and is not in the three-number form; it lives in the
stream's own metadata [S7014]. EBU states the nominal 8-bit video
range as 16 to 235 and 10-bit as 64 to 940 [S7020].

## Tag sets

- SDR HD: primaries bt709 (1), transfer bt709 (1), matrix bt709 (1),
  range tv, pixels yuv420p.
- HDR10: bt2020 (9), smpte2084 (16), bt2020nc (9), range tv, pixels
  yuv420p10le.
- HLG: bt2020 (9), arib-std-b67 (18), bt2020nc (9), range tv, pixels
  yuv420p10le.
- P3 still or phone image: primaries smpte432 (12), transfer
  iec61966-2-1 (13), matrix and range as the source.

The x265 command line carries presets for the same triples, for
example BT709_YCC as colorprim bt709, transfer bt709, colormatrix
bt709, and BT2100_PQ_YCC as bt2020, smpte2084, bt2020nc [S7015].
HDR10 also needs mastering-display and content-light values:
`--master-display` and `--max-cll "MaxCLL,MaxFALL"` (the doc's example
is 1000,400); `--hdr10` is switched on automatically when either is
given [S7015].

Rule: write all four flags, every time. An untagged file is read as
whatever the player assumes (Rec. 709 in Resolve [S7010]); a tag that
disagrees with the pixels is worse than none.

## Writing tags

FFmpeg encoder options set tags while encoding: `-color_primaries`,
`-color_trc`, `-colorspace`, `-color_range` [S7014]. Examples, run
here with FFmpeg 6.1.1:

    ffmpeg -i in.mp4 -c:v libx264 -crf 20 -color_primaries bt709 \
      -color_trc bt709 -colorspace bt709 -color_range tv out.mp4
    ffmpeg -i in.mov -c:v libx265 -pix_fmt yuv420p10le \
      -x265-params "colorprim=bt2020:transfer=smpte2084:\
    colormatrix=bt2020nc:range=limited:max-cll=1000,400:\
    master-display=G(13250,34500)B(7500,3000)R(34000,16000)\
    WP(15635,16450)L(10000000,1)" -tag:v hvc1 hdr.mp4

To correct a wrong tag without re-encoding use a bitstream filter; the
fields are written in the stream header, not the pixels. Run here:
`-c copy -bsf:v h264_metadata=colour_primaries=9:
transfer_characteristics=16:matrix_coefficients=9` changed an
H.264 clip's tags to bt2020, smpte2084, bt2020nc (checked with
ffprobe). It changed the claim only: those pixels were SDR, so the
file was now mislabelled. Use it only to repair a missing tag you can
prove, never to "make" an HDR file.

Trap: `scale=out_range=full` produced pixel format yuvj420p with range
pc here: a full-range H.264 file. Platforms re-map full range
unpredictably; deliver limited range unless a spec says otherwise.

## Reading tags

    ffprobe -v error -select_streams v -show_entries \
      stream=pix_fmt,color_range,color_space,color_transfer,\
    color_primaries -of json file.mp4

The `-show_entries` and JSON output are documented in ffprobe [S7029].
Run here on four files: an untagged x264 file reported pix_fmt yuv420p
with all four tags `unknown`; a tagged one reported tv, bt709, bt709,
bt709; an x265 PQ file reported tv, bt2020nc, smpte2084, bt2020; an
HLG file reported tv, bt2020nc, arib-std-b67, bt2020.

The script `../../scripts/colour-check.mjs tags -` takes that JSON on
standard input and flags: a missing tag, a mixed set (a PQ transfer
with bt709 primaries), HDR tags on 8-bit pixels, and full range on a
delivery file. Run here on real ffprobe output: the x265 PQ file passed
("tags ok"); the untagged file listed all four missing tags; the
bitstream-retagged 8-bit file was flagged "HDR tags on yuv420p pixels
(need 10-bit)", which is the mislabelling described above. Its tests
are `../../scripts/colour-check.test.mjs`.

## Choosing

- A social SDR post: SDR HD tags, 8-bit yuv420p, limited. Fits every
  platform; tag even though the platform re-encodes.
- A phone clip recorded in HLG or Dolby Vision that must reach a
  platform: keep its own tags; do not retag to "fix" it. Decide HDR
  or SDR with `../../playbooks/deliver-hdr-or-not.md` first.
- An HDR10 master for a screen with PQ support: the HDR10 row with
  master-display and max-cll set from the real mastering display, not
  copied from an example.
- A P3 still for a brand hero: tag P3 primaries; know many viewers
  will see it converted. Not for a file the client will drop into a
  Rec. 709-only chain without a conversion.
- Not suited: retagging by bitstream filter when the pixels need a
  conversion; re-tag changes the claim, not the picture.
