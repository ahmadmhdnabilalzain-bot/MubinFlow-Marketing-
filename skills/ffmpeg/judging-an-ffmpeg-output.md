# Judging an FFmpeg output

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read for: the check a senior runs on every file before it leaves for a
client or a platform, and what the agent can and cannot say about it.

The quality bar itself is `docs/standards/quality-bar.md` and the
reviewer's pack; this file is the FFmpeg part: the measures a file
yields, and the boundary between measured and judged.

## Measured by the agent, and judged by a reviewing agent

A viewer or listener in this pack is a reviewing agent (the Gemini watching
note and the listening tool; Gemini never reads Arabic, which the Arabic
gate judges with an Opus second check), not a person. No agency step waits
for a person [judgment].

- Measured (name the input for each): container, codecs, profile, pixel
  format, size, SAR, frame rate and count, duration, colour tags, GOP
  spacing, audio codec, rate and layout, loudness (integrated, true
  peak, range), black, freeze and silence detections, caption times,
  file size and bit rate, sampled frames.
- Judged: whether it looks and sounds good; the shaping and reading
  order of Arabic (the Arabic gate); lip sync; the feel of a transition;
  whether a crop kept the subject; brand colour fidelity beyond a
  sampled-pixel tolerance; whether artefacts are visible.
- The agent never writes "I watched" or "I listened"; it writes the
  measure, and `held for viewer` for the rest.

## The hand-off check

Run in order; each line passes or fails on evidence.

```sh
f=check.mp4
ffmpeg -i in.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=increase,\
crop=1080:1920,fps=30,format=yuv420p" -c:v libx264 -crf 21 -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -color_range tv -c:a aac -b:a 192k -ar 48000 -movflags +faststart $f
ffprobe -v error -show_format -show_streams -of json $f > $f.json
ffprobe -v error -select_streams v:0 -count_frames -show_entries \
  stream=width,height,pix_fmt,nb_read_frames,r_frame_rate,color_space \
  -of default=nw=1 $f
ffprobe -v error -show_entries format=duration,size,bit_rate \
  -of default=nw=1 $f
ffmpeg -loglevel info -i $f -af ebur128=peak=true -f null - 2>&1 \
  | grep -E "^\s+(I|LRA|Peak):" | tail -3
```

The first command makes a stand-in output so the block runs on its own.

1. Container and streams: the planned codecs and counts, one video
   and one audio, nothing extra (a cover picture, a data stream).
2. Size, SAR, rate: equal to the destination spec; frame count equals
   duration times rate.
3. Pixel format `yuv420p` (or the master's), colour tags present and
   correct (colour-tags-and-range.md).
4. GOP: keyframe interval per spec; closed GOP (rate-control-and-
   gop.md).
5. Audio: AAC 48 kHz, stereo or as specified; integrated loudness and
   true peak within the target and below the ceiling, measured on this
   file (audio-loudness.md).
6. Duration within one frame of the plan; audio length within 50 ms of
   the video length.
7. Detectors: no unexplained black, freeze or silence
   (analysis-filters-detectors.md).
8. Frame grabs at the first frame, the middle, the end and at each
   caption and logo time: present, not blank (stills-and-contact-
   sheets.md).
9. File size and bit rate under the platform's ceilings
   (platform-handoff.md).
10. The spec checker prints PASS (see [scripts](scripts/readme.md)).

## Which fault is which

| Symptom | First thing to check |
|---|---|
| Washed-out or dark on a phone | colour tags, range, 10-bit |
| Green or pink picture | pix_fmt 4:4:4 or 10-bit H.264 |
| Out of sync later in the file | variable rate source, async |
| Audio too quiet or too loud | loudness measured after encode |
| Slow start on the web | no faststart |
| Stutter on pans | frame-rate conversion judder |
| Blocky dark areas | CRF too high, hardware encoder |
| Captions in the wrong order | embedding marks (Arabic) |
| Stretched picture | SAR not square |
| Soft vertical | cropped from 1080p; enlarged |

Each row maps to a file in this pack; troubleshooting.md has the
steps.

## Reporting

A judging line per area: area, evidence (the command and the value),
verdict (pass, fail, held for viewer). Example:

```text
Loudness: ebur128 on out.mp4: I -14.0 LUFS, TP -1.6 dBTP. Target -14,
  ceiling -1. Pass.
Arabic caption: frame grab at 1.0 s present, shaping not judged.
  Held for the Arabic gate.
```

Rule: fail on any measured miss; hold any judged item until the
reviewing agent has passed it; never pass on a feeling.

## Decision rules

- Rule: measured items pass on evidence; judged items are held.
- Default: the ten-line check above, on every output, from the file
  that will be sent, not from a working copy.
- Depart when: a file is a proof (a looser check, labelled "proof").
- Trap: checking the master and shipping a re-encode of it.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`. Three checks measured
in this pass: worst-frame SSIM from a stats file, frame-level size
checks after a join, and loudness after the AAC encode; each found
something the headline number hid (analysis-quality-metrics.md,
joining-concat.md, audio-loudness.md).

- A job with a spec: the spec checker plus the detectors; not a look
  at one frame.
- A creative judgment (grade, look, caption sense): a reviewing
  agent; not a metric.
- A join or a copy cut: count frames and check each frame's size;
  not the exit code.
- A delivery on a deadline: the hand-off check in full; not skipped
  because the encode "looked fine".
