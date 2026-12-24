# Reviewing a render plan for code-built video (Remotion)

Verified: 2026-12-14

**Advice only: not a service we sell.** Remotion stays out of our
product; read this to check another studio's plan and to study ideas.

## When to use it

Use it when a studio proposes to build a motion piece in code with
Remotion and sends the render command, or when a render comes back
at the wrong size, format or quality. You do not run the render; you
read the plan against the options below. Flags carry the version
they appeared in; the highest on the page read was v4.0.549, so ask
for the studio's version (`npx remotion versions`) [S32002].

## Defaults and limits to know [S32002][S32003]

- Codec: if none is given, H.264. File extension picks the codec:
  .mp4 H.264, .mov ProRes, .mkv H.264, .webm VP8, .gif GIF, .hevc
  H.265, .mp3 .wav .aac audio only. `--codec` can override where the
  container supports it: h264, h265, av1, vp8, vp9, prores, gif,
  mp3, aac, wav, h264-mkv, h264-ts. AV1 is not available on Linux
  ARM64 GNU or Lambda.
- CRF (lower is better, larger file; every codec has its own scale):

| Codec | Best | Smallest file | Default |
|---|---|---|---|
| H.264 | 1 | 51 | 18 |
| H.265 | 0 | 51 | 23 |
| VP8 | 4 | 63 | 9 |
| VP9 | 0 | 63 | 28 |
| AV1 | 0 | 63 | 30 |

- `--crf` cannot be set with `--video-bitrate`. With hardware
  acceleration "required" a CRF throws an error; "if-possible"
  falls back to software encoding. Hardware acceleration default:
  disable.
- ProRes has no CRF: use `--prores-profile` (4444-xq, 4444, hq,
  standard, light, proxy; default hq). Bit budget per macroblock
  128 to 8192, default left to the encoder.
- `--x264-preset` default medium (ultrafast to placebo, H.264
  only). `--gop` default is the encoder's choice; a platform that
  asks for a keyframe interval needs it set: see [specs](../../
  platform-specs/SKILL.md).
- Frames: `--image-format` default jpeg (no transparency); png for
  transparency or colour accuracy. `--jpeg-quality` 0 to 100.
  `--pixel-format` one of yuv420p, yuva420p, yuv422p, yuv444p and
  the 10-bit forms (yuv420p10le, yuv422p10le, yuv444p10le,
  yuva444p10le).
- Colour: `--color-space` default "default", which becomes bt709
  from Remotion 5.0; bt601 (same as default), bt709, bt2020-ncl.
  Use png frames with it for the best colour accuracy.
- Size: `--width`, `--height`, `--fps`, `--duration` (frames)
  override the composition. `--scale` 1 by default, above 0 and up
  to 16: it renders more detail, not a different layout.
- Audio: `--audio-codec` per the codec (aac for h264 in .mp4);
  `--audio-bitrate` default 320k on server renders; `--sample-rate`
  default 48000 Hz; `--muted` drops audio; `--enforce-audio-track`
  adds a silent track (needed for chunks to be joined later);
  `--for-seamless-aac-concatenation` for AAC chunks;
  `--separate-audio-to` writes audio to its own file. The page lists
  no loudness setting: measure the output file
  ([short-form loudness](short-form-loudness.md)).
- Subsets: `--frames` takes a number (one still), a range 0-99, an
  open range 100-, or from v4.0.502 a comma list; a list of single
  frames gives an image sequence, several ranges are joined into one
  video. `--sequence` outputs images. `--every-nth-frame` and
  `--number-of-gif-loops` are for GIF.
- Performance: `--concurrency` tabs from 1 up to the CPU thread
  count, or a percentage; `--disallow-parallel-encoding` cuts memory
  at some cost in speed; `--timeout` per frame 30000 ms for all
  `delayRender()` calls (fonts and data that load late hit it).
- `--props` takes JSON or a file path; on Windows use a file.
- A licence key and `--is-production` exist for usage reporting;
  whether the studio needs a Remotion licence is for the studio to
  confirm, not for this file.

## The check, in order

1. Write what the file is for: review copy, platform upload, TV
   master, alpha overlay. Done when the use, size, frame rate and
   length are in one line.
2. Pick the codec and container for that use and compare them with
   the plan: extension, `--codec`, audio codec.
3. Check rate control: one of CRF or bitrate, on the right scale.
4. Check frames and colour: image format, pixel format, colour
   space against any transparency or HDR need.
5. Check audio: present or muted on purpose, sample rate, bitrate.
6. Check keyframe interval against the destination sheet.
7. Check safety: timeout, concurrency, memory; font and data
   loading done before the first frame.
8. Ask for one still and a 2 second subset with `--frames` first.

## Worked case

Plan: `npx remotion render Spot out/spot.mov --crf 16 --video-bitrate
8M` for a review copy to the client, 1080 by 1920, 25 fps.

- `.mov` selects ProRes; a CRF does not apply to ProRes, and the
  client wanted a small review file. Fault 1.
- `--crf` and `--video-bitrate` together are refused. Fault 2.
- No GOP, no loudness note: the upload sheet asks for both.
- Corrected plan: `out/spot.mp4 --codec h264 --crf 18
  --image-format png --color-space bt709`, a 2 second `--frames`
  subset first, then the full render, then a loudness measure on
  the output.

## Traps

- Choosing the codec by the file extension without reading the map.
- Copying a CRF number between codecs.
- Alpha wanted with jpeg frames.
- A silent chunk missing its track, so the join drops the audio.
