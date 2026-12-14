# Encoding VP9 and AV1

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a WebM or AV1 file for the web, a transparent WebM, or a
client who asks for either.

## VP9 (libvpx-vp9)

VP9 is the royalty-free WebM codec; it saves 20 to 50% of H.264's
rate but encodes slowly [S14]. In FFmpeg its constant-quality mode
needs `-b:v 0` with `-crf`; omitting `-b:v 0` gives constrained
quality with the default bit rate [S14]. CRF runs 0 to 63; 31 is the
wiki's value for 1080p HD and 15 to 35 the usual range [S14][S32].

```sh
ffmpeg -i in.mp4 -t 3 -c:v libvpx-vp9 -b:v 0 -crf 32 \
  -row-mt 1 -deadline good -cpu-used 4 -pix_fmt yuv420p \
  -c:a libopus -b:a 128k vp9.webm
ffprobe -v error -show_entries stream=codec_name -of csv=p=0 vp9.webm
```

The probe prints `vp9` and `opus`. Rules:
- `-row-mt 1` turns on row-based multithreading, off by default [S14].
- `-deadline good` is the setting for files; `best` is rarely worth
  the time, `realtime` is for live [S14].
- `-cpu-used` 0 to 5 with `good`; the default 0 is very slow; 2 to 4
  is the practical range [S14][judgment].
- Two-pass improves VP9 and the wiki recommends it [S14]:

```sh
ffmpeg -i in.mp4 -t 3 -c:v libvpx-vp9 -b:v 0 -crf 32 -pass 1 \
  -passlogfile vp -an -f null /dev/null
ffmpeg -i in.mp4 -t 3 -c:v libvpx-vp9 -b:v 0 -crf 32 -pass 2 \
  -passlogfile vp -row-mt 1 -c:a libopus vp9-2p.webm
```

Rule: VP9 only when WebM is required (a web background video, alpha
WebM, a site that specifies it). Default CRF 32 for 1080p, preset
`-deadline good -cpu-used 2`.
Trap: `-crf 32` without `-b:v 0`: quality falls to the default bit
rate (constrained quality) and the CRF is a cap, not a target [S14].

## AV1

AV1 beats HEVC and VP9 on size at the cost of encode time and weaker
hardware decode on older phones. In this build two encoders exist:
`libsvtav1` (fast, the practical choice) and `libaom-av1` (the
reference, slow); `librav1e` is also compiled [S15].

SVT-AV1: CRF 0 to 63, default 35; presets 0 to 13, higher is faster;
13 is for debugging [S15][S31].

```sh
ffmpeg -i in.mp4 -t 3 -c:v libsvtav1 -preset 8 -crf 34 \
  -pix_fmt yuv420p10le -svtav1-params tune=0 -c:a libopus \
  -b:a 128k av1-svt.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=codec_name,pix_fmt -of csv=p=0 av1-svt.mp4
```

The probe prints `av1,yuv420p10le`. Preset 4 to 6 for a delivery
file, 8 to 10 for proofs [judgment]. `-svtav1-params film-grain=8`
synthesises grain at decode for grainy content; the wiki warns the
denoise step can remove detail at high values [S15].

libaom: CRF 1 to 63 (0 lossless); `-cpu-used` 0 to 8, default 1; a CRF
of 23 matches roughly an x264 CRF of 19 per the wiki [S15]. Use
`-cpu-used 6` or higher for any file you do not wait a day for:

```sh
ffmpeg -i in.mp4 -t 2 -vf scale=640:360 -c:v libaom-av1 -crf 34 \
  -b:v 0 -cpu-used 8 -row-mt 1 -an av1-aom.mkv
```

Rule: AV1 only on stated need; prefer H.264 for delivery, because a
platform re-encodes the upload and viewers' devices decide the
playback format (platform-handoff.md).
Depart when: a site serves AV1 to modern browsers with a H.264
fallback: encode both.
Trap: AV1 in MP4 on a phone that decodes it only in software: stutter
and heat. Test on the oldest device the audience has.

## Alpha in WebM

VP9 carries an alpha channel in WebM; it needs the `yuva420p` pixel
format and `-auto-alt-ref 0` [judgment]:

```sh
ffmpeg -f lavfi -i "color=c=black:s=640x360:r=25:d=2,format=rgba" \
  -vf "geq=r=200:g=30:b=30:a='if(between(X,100,300)*between(Y,80,200),\
204,0)'" -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -b:v 1M \
  alpha.webm
ffprobe -v error -select_streams v:0 -show_entries \
  stream=pix_fmt:stream_tags=alpha_mode -of csv=p=0 alpha.webm
ffmpeg -c:v libvpx-vp9 -i alpha.webm -vf \
  "alphaextract,format=gray,signalstats,\
metadata=print:key=lavfi.signalstats.YMAX:file=/dev/stdout" \
  -frames:v 1 -f null - | grep YMAX | sed -n 1p
```

The probe prints `yuv420p,1`: the stream reports `yuv420p` with an
`alpha_mode` tag of 1, because the alpha is carried beside the picture.
The alpha check prints `YMAX=206` (the 80% box). It needs `-c:v
libvpx-vp9` before `-i`: FFmpeg's native VP9 decoder ignores the alpha
in WebM and `alphaextract` then fails with `Invalid argument` (tested).
See alpha-and-sequences.md for how to check and use it.

## Decision rules

- Rule: H.264 first; VP9 for WebM and alpha; AV1 on request.
- Default: VP9 CRF 32 `-b:v 0 -row-mt 1`; SVT-AV1 preset 6 CRF 34.
- Depart when: a platform states the codec.
- Trap: believing the smaller file is the better delivery: playback
  support decides.

## Advanced: SVT-AV1 presets measured (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5` with SVT-AV1 1.7.0. Source: 6 s
of `mandelbrot`, 1280x720, `-crf 34`, four cores. SSIM against the
source [S13901].

| Preset | Seconds | Size | SSIM |
|---|---|---|---|
| 4 | 34 | 2.79 MB | 0.9928 |
| 6 | 15 | 2.80 MB | 0.9924 |
| 8 | 6 | 2.88 MB | 0.9919 |
| 10 | 3 | 3.04 MB | 0.9914 |

- Preset 6 matched preset 4 within 0.0004 SSIM and 1% in size, in
  44% of the time: the bulk default stays 6; preset 8 serves
  drafts. SVT-AV1's own default is 8 and its range is -1 to 13
  [S13906].
- For comparison, `libx264 -preset medium -crf 23` made 3.17 MB
  at SSIM 0.9906 in 2.2 s, and x265 CRF 24 made 2.96 MB at
  0.9891. AV1 at preset 6 was smaller and higher in SSIM, at 7
  times the time of x264 on this source.
- SVT-AV1 prints its configuration to stderr whatever
  `-loglevel` says; redirect `2>/dev/null` in job scripts and keep
  the exit code.
- AV1 in MP4 needs `-movflags +faststart` like H.264; WebM needs
  none.

Trap: encoding AV1 for a client's own site without a fallback.
Serve `<source>` lines in order AV1, VP9, H.264 so every browser
finds a file it can play.

## Choosing

- Web page background video: AV1 or VP9 in WebM plus an H.264
  fallback; not a single AV1 file.
- A transparent overlay: VP9 `yuva420p` WebM; not AV1 (this pack
  has not tested AV1 alpha).
- Any file for social upload: H.264; not AV1, which the platform
  re-encodes.
- A draft of a long film for approval: SVT-AV1 preset 8 or H.264
  `veryfast`; not preset 4, whose time buys nothing a client sees.
