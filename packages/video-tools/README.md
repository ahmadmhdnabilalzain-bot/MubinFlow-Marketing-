# video-tools

Seven small tools for editing video so cuts land where they should.
Python does the audio and picture analysis (`py/`); TypeScript wraps it
and checks every answer with zod.

## What it gives

- `shotList(video)`: shots with start, end and length, from
  PySceneDetect (BSD-3). Each shot has three thumbnail candidates
  (25, 50 and 75 per cent through), scored by sharpness and by being
  neither black nor blown out, and a `best` time. Candidates are written
  as JPEG only when `thumbnailDir` is given; keep that folder out of git.
- `beatGrid(audio)`: tempo, beats and a bar line, from librosa (ISC).
  `snapCuts(cuts, grid)` moves each cut to the nearest beat, preferring
  a downbeat, and leaves a cut alone when no beat is close.
- `loudnessReport(media, platforms)`: integrated loudness, loudness
  range and peak from FFmpeg's EBU R128 filter, and for each platform
  the gain needed and whether that gain would pass the peak ceiling
  (`limit-first`) or fits as a plain gain change (`gain-only`).
- `buildFilter(plan)` and `renderTransitions(plan, out)`: an FFmpeg
  filter script that joins clips with `xfade` custom transitions
  (`fade`, `wipeleft`, `wiperight`, `slideleft`, `slideright`), each
  with an easing curve (`linear`, `quadIn`, `quadOut`, `quadInOut`,
  `cubicInOut`, `sineInOut`, `expoOut`). Offsets overlap each join, so
  the output is shorter than the clips added together by the joins.
- `motionChecks(file)`: pops, dead stops and stepping in a render, each
  with frame numbers, seconds and a verdict (`pass`, `fail` or
  `held for machine check`). Pops come from the studio's `findJumps`.
  Thresholds are named constants in `src/motion-checks.ts`.
- `contactSheet(file, outDir)`: `sheet.png` of 36 frames in 6 by 6 with
  the time under each, and `join-f<frame>.png` for each cut: the two
  frames before it and the two after. Needs FFmpeg with `drawtext`.

- `faceHold(reference, videos)`: how far the face in each shot sits
  from a reference photo. Frames are sampled across each shot, the
  largest face is embedded (SFace) and compared with the reference's;
  distance is one minus the cosine. A shot passes when its median is at
  or under `FACE_DISTANCE_MAX` (0.637); it is held for machine check
  when fewer than `FACE_FRAMES_MIN` sampled frames show a face or the
  reference shows no face or several. `split: true` cuts a video into
  shots first. Models come from `fetchFaceModels()`.

## Limits, said plainly

- Downbeats are a guess. The job picks the bar phase with the most onset
  energy and assumes steady 4/4. It is wrong for waltz time, swing
  that drifts, or music with no accent on the first beat. The result
  carries that note.
- The beat tracker is librosa, the light route in the brief. The
  stronger tracker (CPJKU/beat_this) is MIT as code, but its published
  weights were not confirmed here to allow commercial use, so it is not
  used. Check the weights licence before adding it.
- The true peak value is read from FFmpeg's `ebur128` filter at its
  default oversampling. It is a measurement, not a delivery check.
- Platform targets are commonly cited working levels (about -14 LUFS for
  social and streaming, -16 for podcasts, -23 for EBU R128 broadcast
  with a -1 dBTP ceiling). Platforms change them and do not publish one
  agreed table: check the platform before a delivery. Nothing here claims
  a platform accepts a file.
- Face hold says whether the face is the same person, not whether it
  is a good or a flattering one. 0.637 is the model's own same-person
  line, set for photographs; stylised or heavily lit shots can drift
  over it and still be the character, so a fail asks for a look. A
  turned-away, masked or very small face is held, not passed. With
  several faces in a frame the largest is read.
- Audio is not touched. The report says what gain would be needed; it
  does not write a normalised file.
- Transitions use `xfade` custom expressions, which FFmpeg runs per
  pixel on the CPU. They suit short social cuts and are slow on long 4K
  work. Video only: joins carry no audio crossfade.
- Shot detection finds hard cuts best. Slow dissolves and fast motion
  can be missed or split; tune `threshold` and `minLength`.

## Weights

The beat, shot and loudness tools use no model weights. `faceHold`
uses two small ONNX models (YuNet detector, MIT; SFace embedder,
Apache-2.0) that `fetchFaceModels()` downloads into
`~/.cache/video-tools/faces` (or `VIDEO_TOOLS_FACE_MODELS`) after
checking a pinned SHA-256. They are not stored in git.

## Run

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements.txt
VIDEO_TOOLS_PYTHON=$PWD/.venv/bin/python pnpm test
.venv/bin/python -m pytest py/tests
```

FFmpeg 5 or later must be on the PATH. Tests generate their own media
(colour blocks, a click track, a sine tone) in a temp folder; no media is
stored in the repository. With no Python packages installed the
end-to-end tests skip; the plan and easing tests still run.
