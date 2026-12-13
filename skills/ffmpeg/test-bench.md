# Test bench: how every command here was run

Verified: 2026-12-13.

Read for: reproducing any command in this pack, or checking what the
build in front of you can and cannot do before a job.

Every command in a `sh` block in this pack was run on the system build
`ffmpeg 6.1.1-3ubuntu5` (GPL build with libx264, libx265, libvpx,
libaom, libsvtav1, libass, libzimg, libopus, libwebp) on generated
sources only, never on client footage. A block marked `text` was not
run, and the line above it says why. A feature this build lacks is
marked `[not in this build]` with the source that documents it.

## The sources

`in.mp4`: 10 s, 1920x1080, 25 fps, `testsrc2` picture with a counter
burnt in and a 440 Hz `sine` tone, H.264 with a keyframe every 2 s
and AAC at 48 kHz, the tone copied to both stereo channels. `a.mp4` and `b.mp4`: 5 s each of the same
shape with a different pattern, for joins. `logo.png`: a 200x80
translucent red rectangle. Everything below builds from nothing.

```sh
ffmpeg -f lavfi -i testsrc2=size=1920x1080:rate=25:duration=10 \
  -f lavfi -i sine=frequency=440:sample_rate=48000:duration=10 \
  -c:v libx264 -preset veryfast -g 50 -keyint_min 50 -pix_fmt yuv420p \
  -ac 2 -c:a aac -b:a 128k -shortest in.mp4
ffmpeg -f lavfi -i testsrc2=size=1920x1080:rate=25:duration=5 \
  -f lavfi -i sine=frequency=330:sample_rate=48000:duration=5 \
  -c:v libx264 -preset veryfast -g 50 -pix_fmt yuv420p \
  -ac 2 -c:a aac -b:a 128k -shortest a.mp4
ffmpeg -f lavfi -i smptebars=size=1920x1080:rate=25:duration=5 \
  -f lavfi -i sine=frequency=550:sample_rate=48000:duration=5 \
  -c:v libx264 -preset veryfast -g 50 -pix_fmt yuv420p \
  -ac 2 -c:a aac -b:a 128k -shortest b.mp4
ffmpeg -f lavfi -i color=c=red@0.7:s=200x80:d=1,format=rgba \
  -frames:v 1 logo.png
```

## What this build has and lacks

- Has: `zscale`, `tonemap`, `colorspace`, `lut3d`, `subtitles`, `ass`,
  `drawtext`, `loudnorm`, `ebur128`, `sidechaincompress`, `xfade`,
  `acrossfade`, `minterpolate`, `signalstats`, `blackdetect`,
  `freezedetect`, `silencedetect`, `psnr`, `ssim`, `scdet`,
  `palettegen`, `paletteuse`, `libplacebo` (filter only).
- Encoders: `libx264`, `libx265`, `libvpx-vp9`, `libaom-av1`,
  `libsvtav1`, `prores_ks`, `libopus`, `aac`, `libwebp`, `libjxl`.
- Lacks `libvmaf` [not in this build]. The filter is documented in
  [S2]; see analysis-quality-metrics.md for the fallback.
- Hardware encoders `h264_nvenc`, `hevc_nvenc` are compiled in as
  names but this container has no graphics card, so no NVENC command
  was run [S20]. Marked `text` where shown.
- No `libfdk_aac`; the native `aac` encoder is used throughout [S17].

## How a block ran

Each block ran in an empty folder holding the sources above, under
`bash -e`, through a wrapper that adds `-y -hide_banner -loglevel
error -nostdin` to `ffmpeg`. A block passes when every command exits
with 0. Where a block states an expected result (a value or a
count), the value was read off the run and is stated beside it.

Rules that follow:
1. Check `ffmpeg -version` and the `-filters`, `-encoders` lists
   before a job; a filter that is absent fails at start with
   `No such filter`, which costs a run.
2. Treat a command from this pack as a tested starting point on a
   generated source; a client file needs its own probe first
   (analysis-ffprobe.md).
3. Guess at nothing that `ffmpeg -h filter=<name>` or `-h
   encoder=<name>` can answer for the installed build [S1].
