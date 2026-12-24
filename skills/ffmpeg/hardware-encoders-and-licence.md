# Hardware encoders and the licence rule

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: whether to use NVENC or another hardware encoder for speed,
and what the build's licence means for a product or a render service.

## Hardware encoders: what they trade

NVENC (NVIDIA), QSV (Intel), VAAPI (Linux GPUs) and VideoToolbox
(Apple) encode H.264, H.265 and sometimes AV1 on dedicated hardware.
They are fast and use little CPU, but the FFmpeg wiki says hardware
encoders generally give output of significantly lower quality than good
software encoders such as x264, at the same bit rate [S20]. NVENC is
available in FFmpeg as `h264_nvenc` and `hevc_nvenc` and needs
NVIDIA's runtime libraries; `ffmpeg -h encoder=h264_nvenc` lists
the options on the build in front of you [S20].

This build lists `h264_nvenc`, `hevc_nvenc`, `av1_nvenc`, VAAPI and
QSV encoders, but the bench has no graphics card, so no hardware
encode was run here. The commands below are marked `text` for that
reason.

Rule: software x264 or x265 for every deliverable. Hardware only when
(a) the job is time-critical and a proof or a review copy is wanted,
(b) a long real-time source must be encoded live, or (c) the file is
an intermediate that another encode will replace.
Default: `libx264 -preset medium -crf 20` (encoding-h264.md).
Depart when: a rented GPU machine is already running a render and a
review copy is wanted at once: NVENC for the review copy, x264 for
the delivery.
Trap: using NVENC for the delivery to save time: at a platform's
re-encode the weaker file shows blocking in dark areas and banding in
gradients.

```text
ffmpeg -i in.mp4 -c:v h264_nvenc -preset p5 -rc vbr -cq 23 -b:v 0 \
  -pix_fmt yuv420p -c:a copy proof-nvenc.mp4
```

(Not run: no NVENC device in this container. `-cq` is the constant
quality value; option names change between FFmpeg versions, check
`-h encoder=h264_nvenc` first [S20].)

## Hardware decode and scaling

Hardware decoding (`-hwaccel cuda`) speeds big sources without changing
quality of the encode; filters then run on the CPU unless the GPU
filters (`scale_cuda`) are used, and a mix needs `hwdownload` and
`format` [S20][S26]. Rule: for a typical 1080p job the CPU decode is
not the bottleneck; use hardware decode only for a client's 4K or
larger footage or many parallel streams [judgment].

## The licence rule

FFmpeg is licensed under LGPL 2.1 or later; some parts and some
external libraries are GPL, and if they are used the GPL applies to
all of FFmpeg [S6]. The build in the bench has `--enable-gpl` (it
includes libx264 and libx265), so it is a GPL build.

Facts the agency applies [S6]:
- An LGPL build compiled without `--enable-gpl` and `--enable-nonfree`
  may be linked into other software under the LGPL's conditions
  (notice, linking, source for FFmpeg changes).
- A GPL build includes libx264 and libx265 and carries GPL duties if
  distributed.
- `--enable-nonfree` builds (for example with `libfdk_aac`) cannot be
  redistributed.
- Using a GPL build on a server as a tool to make files, without
  distributing the build, is a separate matter from shipping it in a
  product; ask counsel before shipping FFmpeg to a client or in an
  app. [judgment]

The licence of FFmpeg is not the licence of a codec's patents. H.264
and HEVC carry patent-pool terms that the agency does not interpret
here. Rule: no statement to a client that a build is "free for
commercial use" or "licence-clean"; send the question to counsel.
Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.

Check the build's licence from the build itself:

```sh
ffmpeg -hide_banner -version | grep -o -E "enable-(gpl|nonfree|version3)" \
  | sort -u
```

It prints `enable-gpl`. A build with `enable-nonfree` is for in-house
use only; do not hand it to anyone.

## AAC encoder choice

The native `aac` encoder is in every build and the wiki ranks it the
highest-quality AAC encoder in FFmpeg; `libfdk_aac` is non-free and a
build with it cannot be redistributed [S17][S6]. The agency uses the
native encoder (audio-codecs-layouts-rates.md).

## Decision rules

- Rule: software for deliveries, hardware for proofs and intermediates,
  and never an ad hoc claim about licences.
- Default: x264 on the CPU.
- Depart when: a platform needs real-time encoding: hardware.
- Trap: shipping or lending a GPL or non-free build as if it were
  free to redistribute.

## Advanced: what this build shows (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`.

- The build lists `h264_nvenc`, `hevc_nvenc`, `av1_nvenc`,
  `h264_vaapi`, `h264_qsv` and others, yet no GPU or `/dev/dri`
  exists here: `h264_nvenc` failed at run time with `Operation not
  permitted` and wrote nothing. A name in `-encoders` proves only
  that the code is compiled in.
- Hardware encoders were not benchmarked: there is no GPU on this
  machine. On the rented GPU, run the quality comparison of
  analysis-quality-metrics.md (x264 `slow` against NVENC at the
  same file size) before adopting one; vendors tune presets
  between driver versions [S13902].
- A job script checks the device before choosing the encoder: run
  a one-second NVENC encode and read the exit code; on failure fall
  back to `libx264`.

Trap: using a hardware encoder for the delivery master because it
is fast. At equal size it is usually behind x264 `slow` in
quality; the speed gain matters for previews and bulk proofs.

## Choosing

- Proof and review copies on a GPU box: NVENC or VAAPI; not x264
  `slow`, whose time buys nothing a reviewer sees.
- The delivery master where quality at size counts: `libx264` or
  `libx265` on CPU; not hardware, until measured.
- No GPU (the default machine): `libx264`; not a hardware name that
  fails at run time.
- Licence: the GPL build ships freely inside the agency; do not
  redistribute a binary built with non-free `libfdk_aac`.
