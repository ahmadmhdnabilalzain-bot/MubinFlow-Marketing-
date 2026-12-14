# Encoding H.264 (libx264)

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: the default delivery file for social, web, ads and review
copies, and the settings that decide size, quality and compatibility.

## The default

H.264 plays on every phone, browser, TV and editor the agency meets,
so it is the delivery codec unless a platform or a client says
otherwise. FFmpeg's encoder is `libx264` [S12].

Rule: one-pass CRF with a slow-enough preset, `yuv420p`, `+faststart`,
AAC audio. Quality is set by CRF, speed by preset; do not tune them
together.

Default:

```sh
ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:0 \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 160k -movflags +faststart h264-default.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=codec_name,profile,pix_fmt -of csv=p=0 h264-default.mp4
```

The probe prints `h264,High,yuv420p`.

## CRF: what the number means

CRF runs from 0 (lossless, 8-bit only) to 51; 23 is the default; a
change of 6 roughly doubles or halves the bit rate; 17 or 18 is
described as visually lossless but not lossless [S12]. Choose the
highest CRF that still looks acceptable on the real content [S12].

| Use | CRF | Why |
|---|---|---|
| Working cut for more editing | 16-18 | one more generation later |
| Master for archive-quality H.264 | 16-18 | headroom for re-encode |
| Delivery, social and web | 20-23 | the visual line [judgment] |
| Review copy, proofs | 26-28 | small file, flaws still visible |

(The ranges for use are judgment, calibrated on the CRF facts above.)
Trap: CRF numbers do not transfer between encoders. CRF 23 in x264 is
not CRF 23 in x265 or in AV1; each has its own scale [S13][S15].
Trap: a CRF that "looks fine" on a synthetic test source says
nothing about film grain, gradients or fast motion. Content decides
the size, so measure on the real file.

```sh
for c in 18 23 28; do
  ffmpeg -i in.mp4 -c:v libx264 -preset medium -crf $c -an crf$c.mp4
  ls -l crf$c.mp4 | awk '{print $5, $9}'
done
```

Sizes fall as CRF rises: 8.8 MB at 18, 5.9 MB at 23 and 2.8 MB at 28
on this test source. Those figures belong to the test pattern; on real
film a step of +6 roughly halves the file [S12].

## Preset

Presets run from `ultrafast` to `veryslow`; `medium` is the default;
slower presets give a smaller file at the same CRF and quality, not
better quality [S12]. List them with `-preset help`.

Rule: pick the slowest preset the job's time allows. A short social
cut: `slow`. A bulk render of a long film: `medium` or `fast`.
Depart when: speed is the point (a proof): `veryfast`.
Trap: `ultrafast` for a delivery file; the file is far larger at the
same CRF.

## Tune

`-tune film` for live action with grain kept; `animation` for flat
graphics and motion graphics; `grain` to keep film grain;
`stillimage` for slideshows; `fastdecode` and `zerolatency` for old
players and live. Omit it when unsure [S12]. Motion graphics and
type-led films, which the agency makes often, gain from `animation`.

```sh
ffmpeg -i in.mp4 -c:v libx264 -preset slow -crf 20 -tune animation \
  -pix_fmt yuv420p -c:a copy tuned.mp4
```

## Profiles and levels

Leave the profile unset and x264 chooses it from the pixel format;
a forced profile limits features and is meant for old devices or for
matching clips to be joined [S12]. A level caps size and rate for a
decoder:

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 20 -profile:v high -level:v 4.2 \
  -pix_fmt yuv420p -c:a copy lvl.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=profile,level \
  -of csv=p=0 lvl.mp4
```

The probe prints `High,42`. Rule: 1080p at 30 fps fits level 4.1;
1080p at 60 fps and 4K at 30 need 4.2 and 5.1 [judgment]. Set a
level only when a platform or a TV asks. Trap: a level too low for
the CRF's peak rate makes x264 raise the CRF silently on that frame.

## Capped CRF and two-pass

See rate-control-and-gop.md for `-maxrate` and `-bufsize` with CRF
(use when a platform states a ceiling) and two-pass (use when a
spot must hit a file size).

## Keyframes, B-frames, closed GOP

Social platforms ask for a closed GOP and a keyframe every 1 to 2 s.
Set `-g` to 2 x fps and `-keyint_min` to the same. Details in
rate-control-and-gop.md.

## Audio with it

AAC-LC, 48 kHz, 128 to 192 kbps stereo for delivery (audio-codecs-
layouts-rates.md).

## Decision rules

- Rule: CRF 20 to 23, preset slow or medium, yuv420p, faststart.
- Default: `-crf 20 -preset medium`.
- Depart when: a master for more editing (CRF 16 to 18, or ProRes,
  encoding-prores-and-masters.md); a file-size target (two-pass); a
  platform bit-rate ceiling (capped CRF).
- Trap: delivering 4:4:4 or 10-bit H.264 by accident, because the
  source was; many phones show green or refuse the file
  (pixel-formats-profiles-faststart.md).

## Advanced: measured on one source (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5` (libx264). Source: 6 s of the
`mandelbrot` generator at 1280x720, 25 fps, a hard picture with
fine detail. Quality is SSIM against the source, from the `ssim`
filter [S13901]. Every figure belongs to that source only.

| Setting | Size | SSIM |
|---|---|---|
| medium, CRF 23 (base) | 3.17 MB | 0.9906 |
| `-tune film` | 3.32 MB | 0.9909 |
| `-tune animation` | 3.43 MB | 0.9914 |
| `-tune grain` | 5.13 MB | 0.9933 |
| `aq-mode=0` | 4.60 MB | 0.9926 |
| capped, `-maxrate 1500k` | 1.26 MB | 0.9796 |

- Presets at CRF 23 (size, seconds, PSNR): ultrafast 8.06 MB, 0.7 s,
  44.6 dB; veryfast 2.71 MB, 1.2 s, 39.3 dB; medium 3.17 MB, 2.2 s,
  41.0 dB; slow 3.10 MB, 3.1 s, 41.0 dB; veryslow 2.94 MB, 9.7 s,
  40.9 dB. Size alone misleads: veryfast was smaller than medium
  and also 1.7 dB worse. Judge a preset by size and quality
  together, never by size.
- Slow to veryslow bought 5% in size for 3 times the time; on a
  bulk render stay on `medium` or `slow`.
- `aq-mode` (adaptive quantisation) moves bits into flat areas;
  setting 0 raised both size and SSIM, so it is a trade, not a
  fix [measured].
  Leave the default unless banding shows in dark gradients, then
  try `aq-mode=3` with `-x264-params` and look.
- `-tune grain` costs 60% more bytes: use it only when grain is
  part of the look.

Trap: tuning from a size table. A smaller file at the same CRF is
often a worse picture; run `ssim` or `psnr` (and look) before
changing a house default.

## Choosing

- Social, web or ad file for a phone: CRF 20 to 23, `slow` if
  time allows; not `veryslow` (3 times the time for 5%) and not
  `ultrafast` (2.5 times the size).
- Motion graphics and flat type: add `-tune animation`; not
  `grain`, which spends bytes on noise that is not there.
- Film-look footage with real grain the client wants kept:
  `-tune grain` at a higher CRF; not the default, which smooths it.
- A platform with a stated ceiling: capped CRF; not a bare CRF
  that can spike over the limit.
- Near alternative: HEVC (encoding-h265.md) saves bytes but not
  compatibility; H.264 stays the delivery default.
