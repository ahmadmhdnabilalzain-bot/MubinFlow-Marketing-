# ProRes and masters

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: making the one master a job is encoded from, an
intermediate for a grade or composite pass, or an archive file.

## What a master is for

Encode once from the best source, then make every destination from
the master: never from a delivery file (`LEDGER.md` 4df, platform-
specs [encoding settings](../platform-specs/encoding-settings.md)).
The master holds the highest quality the job ever needs and survives
several generations.

Rule: master as ProRes 422 HQ (or 4444 with alpha) in `.mov` at the
final frame size and rate, 10-bit, 48 kHz PCM audio, tagged with the
colour space. Where disk or upload is the limit and the film is plain
8-bit footage, an H.264 or H.265 file at CRF 14 to 16 is an
acceptable master [judgment].

## ProRes with prores_ks

`prores_ks` writes ProRes in FFmpeg. Profiles are numbers: 0 proxy, 1
LT, 2 standard (422), 3 HQ, 4 4444, 5 4444 XQ [S4][S21]. 422 profiles
use `yuv422p10le` [S21]; 4444 uses `yuv444p10le` or, with alpha,
`yuva444p10le` (run in the bench).

```sh
ffmpeg -i in.mp4 -c:v prores_ks -profile:v 3 \
  -pix_fmt yuv422p10le -c:a pcm_s24le -color_primaries bt709 \
  -color_trc bt709 -colorspace bt709 -t 3 master-hq.mov
ffprobe -v error -show_entries stream=codec_name,profile,pix_fmt \
  -of csv=p=0 master-hq.mov
```

The probe prints `prores,HQ,yuv422p10le` for the video and `pcm_s24le`
for the audio.

Do not add `-vendor apl0`. `-vendor` overrides the 4-byte vendor ID
written in every ProRes frame header, and the manual says a custom ID
such as `apl0` "would claim the stream was produced by the Apple
encoder" [S30400]. On the bench it changed only those 4 bytes (`Lavc`
became `apl0`): file size, bitrate, container `vendor_id` (`FFMP`),
`encoder` tag and every decoded frame were identical, so it adds no
quality and no compatibility, and it makes a false claim about the
file's origin. Rule: leave the vendor at its default.

| Profile | Use |
|---|---|
| 1 LT | offline edit, proxies |
| 2 standard | mild masters, long films |
| 3 HQ | the default master |
| 4 4444 | graphics, alpha, keyed or composited material |
| 5 4444 XQ | only when a client's pipeline asks |

Size is large and depends on the picture. Target rates per flavour,
frame size and rate (including 25p), a worked storage budget and the
bitrate check are in [ProRes data rates](prores-data-rates.md): at
1920x1080 25p, HQ targets 184 Mb/s (83 GB an hour). Encode a 10 s
sample of the real film and multiply before committing disk.
Trap: ProRes from an 8-bit 4:2:0 source gains no quality; it only
stops further loss. Do not call it "better than the source".

## Image sequences and 16-bit sources

A render may produce a PNG, TIFF or EXR sequence. Name them
`frame_%05d.png` and read with `-framerate`:

```sh
mkdir seq
ffmpeg -i in.mp4 -t 2 seq/frame_%05d.png
ffmpeg -framerate 25 -i seq/frame_%05d.png -c:v prores_ks \
  -profile:v 3 -pix_fmt yuv422p10le seq-master.mov
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=nb_read_frames -of csv=p=0 seq-master.mov
```

The count is 50. Rule: `-framerate` is an input option for image
input; `-r` as an input option forces the same rate but is the older
way [S1][S37]. Trap: a missing number in a sequence stops it at the
gap; check the count against the render log.

## Other masters

- FFV1 in Matroska: lossless and open; for an archive that must be
  decodable for decades; larger than ProRes at the same visual result
  [judgment]. `-c:v ffv1 -level 3 -g 1 -slicecrc 1`.
- H.264 or H.265 high-quality: CRF 14 to 16, `-preset slow`, 10-bit
  for HEVC; smaller, only for 8-bit simple sources.
- DNxHR HQX: Avid editors; `-c:v dnxhd -profile:v dnxhr_hqx`.

```sh
ffmpeg -i in.mp4 -t 2 -c:v ffv1 -level 3 -g 1 -slicecrc 1 \
  -c:a flac ffv1.mkv
ffprobe -v error -show_entries stream=codec_name -of csv=p=0 ffv1.mkv
```

The probe prints `ffv1` and `flac`.

## From master to delivery

Always `ffmpeg -i master.mov` with the delivery settings of the
destination (encoding-h264.md, platform-handoff.md). Do not trim a
master to make a variant; make variants from the master.

Check after every master:

```sh
ffprobe -v error -show_entries \
  stream=codec_name,pix_fmt,width,height,r_frame_rate,color_space \
  -of default=nw=1 master-hq.mov
```

Done when the codec, pixel format, size, rate and colour space match
the plan, and the audio is PCM at 48 kHz.

## Decision rules

- Rule: one master, 10-bit, final size and rate, tagged.
- Default: ProRes 422 HQ in `.mov`, PCM 24-bit audio.
- Depart when: alpha (4444); archive for decades (FFV1); small
  uploads (high-quality HEVC).
- Trap: scaling or re-timing a master later for a variant; that
  makes a second generation. Variants come from the master through
  one filter chain.

## Advanced: choosing a master profile

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5` (`prores_ks`);
profiles from the codecs manual [S13902].

- `prores_ks` profiles run 0 proxy, 1 LT, 2 standard, 3 HQ, 4 4444,
  5 4444 XQ. Proxy and LT suit offline edits; HQ the finish; 4444
  only with alpha or an RGB source.
- Bench check: after an RGBA input `-pix_fmt yuva444p10le` the
  probe reports 12-bit, as above; name the format on purpose.
- `-vendor apl0` is not used: it only rewrites the frame-header
  vendor ID and claims an Apple origin (see "ProRes with prores_ks").
- A ProRes HQ master was 68.6 MB for 6 s of 720p, 21 times the
  CRF 23 delivery (3.17 MB) of the same source; check the disk of
  the rented machine before a batch.

Trap: ProRes 422 HQ from an 8-bit H.264 source. It cannot add
detail; the file is large and no better than the source. Use it
only to avoid another generation.

## Choosing

- A graded master for editors: ProRes 422 HQ; not 4444, which is
  larger for no visible gain without alpha.
- Offline edit of long rushes: ProRes proxy or LT; not H.264,
  which edits slowly.
- Alpha or an RGB render from Blender: ProRes 4444 or an image
  sequence; not 422, which has no alpha.
- Archive for decades: FFV1 (open, lossless); not ProRes, a vendor
  format.
