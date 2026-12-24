# Platform hand-off

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: preparing a file for Instagram, TikTok, YouTube, LinkedIn,
X, Snapchat or Meta ads, and knowing what each platform
does to the upload.

The sizes, ceilings and bit rates themselves live in
[platform-specs](../platform-specs/SKILL.md): read its
[quick reference](../platform-specs/quick-reference.md),
[delivery ceilings](../platform-specs/delivery-ceilings.md) and
[encoding settings](../platform-specs/encoding-settings.md) for the
numbers. This file says how to make the file with FFmpeg, and what
to hand each platform.

## What every platform does

Every social platform re-encodes an upload. The delivered file is
the source for that re-encode, so the rule is to hand it the best
clean file within its ceilings, not a pre-squeezed one: a file
already compressed hard is compressed again and shows blocking and
colour banding [judgment].

Rule: one 2 s closed GOP, yuv420p, BT.709 tagged, AAC-LC 48 kHz,
faststart file per destination, at the destination's resolution and
rate, below its stated ceiling for bit rate and size [judgment].
Default numbers come from platform-specs; do not copy them from here.

Default command for a social file from a master (here `in.mp4`
stands in for `master.mov`):

```sh
ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:0 \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,\
crop=1080:1920,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 19 -maxrate 12M -bufsize 24M \
  -g 60 -keyint_min 60 -sc_threshold 0 -x264-params open-gop=0 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -color_range tv -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart social-vertical.mp4
ffprobe -v error -select_streams v:0 -show_entries \
  stream=width,height,r_frame_rate,pix_fmt,color_space \
  -of csv=p=0 social-vertical.mp4
```

The probe prints `1080,1920,yuv420p,bt709,30/1`. `fps=30` assumes a
master already at 30 fps or more: the bench source is 25 fps, and
repeating frames to reach 30 is refused (frame-rate-conversion.md).
The `scale` with
`force_original_aspect_ratio=increase` then `crop` fills the frame
from the centre; a real reframe is in reframing-social-ratios.md.

## Per-platform notes (how, not how much)

- Instagram, Facebook, Reels and Stories: 9:16 at 1080x1920, 30 fps,
  closed GOP, faststart; keep titles inside the platform's safe
  zones from platform-specs (overlays-and-logos.md).
- TikTok: the same file; avoid the lower third where the app puts its
  controls; text in the Arabic right-to-left safe zone from
  platform-specs.
- YouTube: keep the master frame rate (24 cinematic, else 30 to 60);
  upload the highest quality you have, because YouTube re-encodes
  anyway; for a Short, 9:16 under 3 minutes.
- LinkedIn: 1:1 or 16:9 or 4:5 depending on the placement; ads ask
  for under 30 fps, so 29.97, or 24 cinematic [judgment]; captions
  burnt in because sound is off by default
  for many viewers.
- X: 16:9 or 1:1; keep file small; closed GOP.
- Snapchat: 9:16, short, vertical safe zones from the platform's
  template.
- TV or venue screen: no broadcast master is made as a service; if a
  station or venue asks, its own written sheet rules format, rate and
  loudness, and overrides everything here [judgment].

Trap: assuming a platform's "recommended" bit rate is a limit. Read
the ceilings file; a cap is a refusal risk, a recommendation is
not.

## One master, many files

```sh
for r in 9x16:1080x1920 1x1:1080x1080 4x5:1080x1350 16x9:1920x1080; do
  n=${r%%:*}; s=${r##*:}; w=${s%x*}; h=${s#*x}
  ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:0 \
    -vf "scale=$w:$h:force_original_aspect_ratio=increase,\
crop=$w:$h,fps=30,format=yuv420p" \
    -c:v libx264 -preset veryfast -crf 21 -g 60 -keyint_min 60 \
    -sc_threshold 0 -c:a aac -b:a 160k -movflags +faststart \
    set-$n.mp4
done
ls set-*.mp4 | wc -l
```

The count is 4. This crops to centre; a real set uses the reframes in
reframing-social-ratios.md and names each file by platform and
version (playbook-ad-versions.md).

## Checking before hand-off

Run the spec checker on the probe of every file (see
[scripts](scripts/readme.md)); it prints each failing field against
the platform's spec file. Then judging-an-ffmpeg-output.md.

```sh
ffprobe -v error -show_format -show_streams -of json \
  social-vertical.mp4 > probe.json
test -s probe.json && echo probe saved
```

## Decision rules

- Rule: master first; per-destination encode from it; check each.
- Default: H.264, yuv420p, BT.709, 2 s closed GOP, AAC 48 kHz.
- Depart when: the platform page you read states something else:
  follow the page, note the source in the job file.
- Trap: pre-compressing to meet a cap that does not exist, and so
  paying a double compression.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; the three-ratio set
in playbook-social-cutdown.md ran with the settings used here
(closed GOP, faststart, tagged BT.709).

- Social upload: H.264 `yuv420p` with faststart and a 2 s GOP; not
  HEVC or 10-bit, which a platform may reject or re-encode badly.
- Direct download by a client: the same file plus a ProRes master
  on request; not only the master, which is 20 times larger
  (encoding-prores-and-masters.md).
- A platform spec that changes: read the platform's page on the day
  (platform-specs pack); not this pack's figures from memory.
- Hand-off check: probe, loudness on the delivered file, frame
  grabs; not the encode log alone.
