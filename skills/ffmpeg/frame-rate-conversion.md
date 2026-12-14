# Frame rate conversion

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a source rate that differs from the target (24, 25, 30, 50,
60), slow motion, and judder after a conversion.

## Choosing one rate

Pick one rate per job and convert every source to it once. The
platform-specs [encoding settings](../platform-specs/encoding-settings.md)
holds the platform rules: 30 fps is the default for social; 25 for UAE
broadcast-style delivery; 24 for a film cadence; 60 only for fast
motion. Convert at the start of a job, not at the end.

Rule: convert up or down by dropping or repeating frames (`fps`),
when the ratio is clean (50 to 25, 60 to 30, 30 to 60); use blending
or interpolation only for slow motion and when the client accepts
the look.

## fps: drop and duplicate

```sh
ffmpeg -i in.mp4 -vf fps=30 -c:v libx264 -crf 20 -an fps30.mp4
ffprobe -v error -select_streams v:0 -count_frames -show_entries \
  stream=r_frame_rate,nb_read_frames -of csv=p=0 fps30.mp4
```

The probe prints `30/1,300`. 25 to 30 repeats one frame in every
five, which shows as a faint stutter on pans (a "judder"); 30 to 25
drops one in every six. Both preserve duration and sync [S2].

Rule: for 25 to 30, repeat is acceptable for social at normal
motion; a smooth pan in a hero shot is where it shows. Offer
`minterpolate` or reshoot at the target rate, and let the viewer
judge.
Trap: `-r 30` as an output option without `-fps_mode`: it picks by
muxer (timestamps-and-variable-frame-rate.md).

## fps filter versus -r

Both force a constant rate by dropping or repeating frames; they do
not end alike. Bench, 10 s of 30 fps (and 29.97 fps) testsrc, counted
with `ffprobe -count_frames`:

| Command | Frames | Duration |
|---|---|---|
| `-vf fps=25` | 250 | 10.00 s |
| `-r 25` as an output option | 252 | 10.08 s |
| `-vf fps=25:round=up` (30 fps source) | 250 | 10.00 s |
| `-vf fps=25` (29.97 fps source) | 250 | 10.00 s |
| `-vf fps=25:round=up` (29.97 fps source) | 251 | 10.04 s |
| `-r 25` as an input option | 300 | 12.00 s |

- `fps` defaults: `fps=25`, `round=near`, `eof_action=round`,
  `start_time` unset, so no padding or trimming at the start (set
  `start_time=0` to pad a late-starting picture with copies of its
  first frame) [S30402]. Length here equalled the source.
- `-r` as an output option gave two extra frames (80 ms) at the end
  in this test; count frames after using it.
- `-r` as an input option does not convert: it re-labels the source
  frames at the new rate, so 300 frames play for 12 s and the audio
  stays at 10 s. Never use it to change a rate.
- Rule: use `-vf fps=N` for a rate change, then count frames
  (`N x seconds`); use `-r` only to name the rate of an image
  sequence input (`-framerate` is clearer).
- The frame-count check is part of done: 10 s at 25 fps is 250.

## Blend and interpolate

```sh
ffmpeg -i in.mp4 -t 2 -vf \
  "minterpolate=fps=50:mi_mode=mci:mc_mode=aobmc:vsbmc=1" \
  -c:v libx264 -crf 20 -an interp.mp4
ffprobe -v error -select_streams v:0 -count_frames -show_entries \
  stream=nb_read_frames -of csv=p=0 interp.mp4
```

The count is 100 (2 s at 50 fps). `mi_mode=mci` is motion-compensated
interpolation: smooth, with artefacts on overlapping motion, text and
repeating patterns; `mi_mode=blend` is a cheap cross-blend that
smears [S2]. It is slow. Rule: interpolate only for slow motion of
simple scenes, and always give a viewer the result to judge; text
over a moving background warps.
Depart when: the source is already high frame rate: capture slow
motion natively; never promise smooth slow motion from 25 fps.

## Slow motion

```sh
ffmpeg -t 2 -i in.mp4 -vf "setpts=2.0*PTS,fps=25" -an slow.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 slow.mp4
```

The duration is 4 s: `setpts` stretches time and `fps` fills the
slots with repeated frames (a stepped slow motion); add `minterpolate`
before `fps` for smoother. Audio is dropped or retimed with `atempo`
(timestamps-and-variable-frame-rate.md).

## NTSC rates

29.97 is `30000/1001`; 23.976 is `24000/1001`. Phones record 29.97 or
30 depending on settings. Do not assume: probe `r_frame_rate`. A job
at 30 fps made from 29.97 sources drifts by 3.6 s an hour if the
audio is not resampled [judgment]; for a film of seconds it does not
matter, for a long film use `fps=30000/1001` or convert audio.

## Judder and pulldown

A film shot at 24 shown at 25 (speed up 4%) is the traditional PAL
answer: audio is pitched up unless corrected. Rule: for a UAE TV file
from a 24 fps film, ask the broadcaster; do not speed up silently.
Interlaced sources: probe `field_order`, then `yadif` before
conversion (timestamps-and-variable-frame-rate.md).

## Decision rules

- Rule: one rate, converted once, at the start.
- Default: `fps=30` for social, `fps=25` for broadcast-style.
- Depart when: slow motion (interpolate or reshoot); a long film at
  NTSC rates (rational rate).
- Trap: converting each clip with different filters, and ending with
  a join that mixes judder styles.

## Advanced: the three ways to a new rate (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. The variable-rate test file of
timestamps-and-variable-frame-rate.md (130 frames) became 249
frames at 25 fps under `-fps_mode cfr` and under `-r 25`: both
duplicate, neither blends [S13900].

- `fps=24` drops or repeats frames: on 2 s of 25 fps it gave 48
  frames (ran). Right for 25 to 24 where a 4% slow-down of audio is
  acceptable; wrong for 30 to 24, which judders [judgment].
- `framerate=fps=30` blends neighbouring frames and gave 60 frames
  from 2 s (ran): smoother for 25 to 30, with ghosting on fast
  motion [judgment].
- `minterpolate=fps=50` makes new frames by motion estimation and
  took 28.5 s for 2 s of 1080p against 1.2 s for `fps=50` (ran):
  24 times the cost, with artefacts round moving edges and text
  [judgment]; never on logos or captions.
- Slowing audio and picture together (25 to 24 as a conform) uses
  `setpts` and `atempo`; keep the pitch with `asetrate` only when
  asked.

Trap: converting a 30 fps phone clip to 24 fps for a film look.
The judder shows on any pan; deliver at the clip's own rate unless
the whole film is conformed.

## Choosing

- A social file from mixed phone clips: set one rate (25 or 30) and
  `fps`; not interpolation.
- A smooth slow motion from a normal-rate source: `minterpolate` on
  a short, simple shot, checked at full size; not the whole film.
- A rate the platform states: match it; not a conversion at the
  last step on a graded master.
