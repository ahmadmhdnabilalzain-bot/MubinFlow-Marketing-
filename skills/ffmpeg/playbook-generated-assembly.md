# Playbook: assembling generated clips

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: joining and finishing clips that came from video generators
(different sizes, rates, lengths, colour tags and artefacts) into one
film.

## Trigger

The generation specialist hands over clips for a film; the film editor
or the generation specialist assembles them.

## Inputs

The clips with their request logs (prompt, seed or version where
known); the cut list; the voice-over and music from the sound
designer; the target size and rate.

## Steps

1. Probe every clip and tabulate size, rate, frame count, pixel
   format, colour tags, audio presence. Done when the table is in
   the job and every row has a verdict.

```sh
for f in a.mp4 b.mp4 in.mp4; do
  ffprobe -v error -select_streams v:0 -show_entries \
    stream=width,height,r_frame_rate,pix_fmt,color_space -of csv=p=0 $f
done
```

2. Find defects by detector, then by eye (analysis-filters-
   detectors.md): freezes (a generator stall), black frames, a flash
   at the first or last frame, and silence where audio exists.

```sh
ffmpeg -loglevel info -i a.mp4 -vf \
  "blackdetect=d=0.05,freezedetect=n=-60dB:d=0.5" -an -f null - 2>&1 \
  | grep -c -E "black_start|freeze_start" || true
```

Rule: a generated clip commonly has a motion artefact or a drift in
the last frames; trim 3 to 6 frames off each end when a viewer
confirms [judgment].

3. Normalise: one size, rate, SAR, pixel format and colour tag for
   all clips, with one scale and one rate conversion per clip
   (scaling-and-aspect.md, frame-rate-conversion.md). Generated
   clips are often 24 fps or odd sizes; pick the job rate once, and
   reach it only by true in-between frames: else refuse the take.
   Enlarge 720p to 1080p by plain resize only [judgment].
4. Join with the concat filter with each branch normalised; add short
   dissolves only where the edit calls for them (joining-concat.md,
   transitions-xfade-acrossfade.md).

```sh
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
  "[0:v]trim=0:4,setpts=PTS-STARTPTS,fps=24,scale=1280:720,setsar=1,\
format=yuv420p[v0];\
[1:v]trim=0:4,setpts=PTS-STARTPTS,fps=24,scale=1280:720,setsar=1,\
format=yuv420p[v1];[v0][v1]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -c:v libx264 -crf 14 -preset fast joined-gen.mp4
ffprobe -v error -select_streams v:0 -count_frames -show_entries \
  stream=nb_read_frames -of csv=p=0 joined-gen.mp4
```

The count is 192: 4 s at 24 fps, twice.

5. Lay the sound: voice, music and effects from the sound designer
   as a mixed track; FFmpeg joins and measures (audio-mixing-and-
   ducking.md, audio-loudness.md). Done when loudness is measured on
   the file.
6. Finish: the colour pass belongs to the colourist; apply the LUT
   they supply (colour-conversion-and-tonemap.md); burn captions per
   ratio (arabic-captions-libass.md).
7. Master: ProRes 422 HQ from the joined, graded film
   (encoding-prores-and-masters.md); deliveries from the master.
8. Check (judging-an-ffmpeg-output.md): probe, counts, detectors,
   grabs, loudness.

## Decision points

- Rule: if the clips differ visibly in grade or noise, fix at the
  source (a new generation with the same settings, or a grade);
  filters on top rarely hide a mismatch.
- Rule: never conceal a generator's artefact under a filter; report
  it to the generation specialist and re-generate (the Blender pack
  states the same for keys and tracks).
- Rule: label generated media as the compliance pack requires; this
  playbook adds no labelling of its own.

## Quality gate

Frame counts match the cut list; no freeze or black not in the edit;
one colour tag set; loudness in target; the film editor's note that
artefacts were viewed.

## Output

`rough-cut` or `video-deliverable` per the stage, with the probe
table, the detector log and the commands.

## Failure modes

- Different frame rates mixed: judder at the join.
- A clip with a different colour space joined without conversion.
- An audio-less clip joined as if it had audio: the filter fails or
  the track is short; use `anullsrc` (joining-concat.md).
- A last-frame glitch left in.

## Effort

Probing and detectors are minutes; the viewer pass is the long step.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`.

- Clips from different generators or sizes: normalise each branch
  (size, rate, SAR, pixel format, tags) then the `concat` filter;
  not a copy join, which can mix sizes in one stream
  (joining-concat.md measured it).
- A clip with a stall or flicker: regenerate it; not a fix in post,
  unless a freeze is short and hidden by a cut.
- Colour differences between clips: ask the colourist for a match;
  not a LUT for the whole film.
- The finished film for delivery: ProRes 422 HQ master, then the
  delivery encodes; not an H.264 final used as the master.
