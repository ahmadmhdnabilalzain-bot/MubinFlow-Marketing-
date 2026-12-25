# Frame rate conversion

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a source rate that differs from the target (24, 25, 30, 50,
60), slow motion, and judder after a conversion.

## Choosing one rate

Pick one rate per job and convert every source to it once [judgment]:
24 for a cinematic film; 30 to 60 new frames a second for all other
movement, GIFs included. No broadcast master is made; a station's own
sheet wins for its file. The platform's own limit also applies (see
[encoding settings](../platform-specs/encoding-settings.md)).
Convert at the start of a job, not at the end.

Rule: a clip is brought to the timeline rate by true in-between
frames, never by repeated frames; otherwise the take is refused
[judgment]. `fps` alone may drop frames to go down (60 to 30), never
repeat them to go up; to go up, use `minterpolate`, check the result,
and if it warps, refuse the take and regenerate. A 24 fps cinematic
film stays 24.

## fps: drop and duplicate

```sh
ffmpeg -i in.mp4 -vf fps=30 -c:v libx264 -crf 20 -an fps30.mp4
ffprobe -v error -select_streams v:0 -count_frames -show_entries \
  stream=r_frame_rate,nb_read_frames -of csv=p=0 fps30.mp4
```

The probe prints `30/1,300`. 25 to 30 repeats one frame in every
five, which shows as a faint stutter on pans (a "judder"); 30 to 25
drops one in every six. Both preserve duration and sync [S2].

Rule: never deliver the repeated frames of a 25 to 30 `fps` pass
[judgment]; interpolate or regenerate at the target rate.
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
Depart when: the source is already high frame rate: slow it natively.
Never promise smooth slow motion from 25 fps.

## Slow motion

```sh
ffmpeg -t 2 -i in.mp4 -vf \
  "setpts=2.0*PTS,minterpolate=fps=30" -an slow.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 slow.mp4
```

The duration is about 4 s: `setpts` stretches time and
`minterpolate` makes the in-between frames (`fps` alone would repeat
them, which we refuse). Audio is dropped or retimed with `atempo`
(timestamps-and-variable-frame-rate.md).

## NTSC rates

29.97 is `30000/1001`; 23.976 is `24000/1001`. Phones record 29.97 or
30 depending on settings. Do not assume: probe `r_frame_rate`. A job
at 30 fps made from 29.97 sources drifts by 3.6 s an hour if the
audio is not resampled [judgment]; for a film of seconds it does not
matter, for a long film use `fps=30000/1001` or convert audio.

## Judder and pulldown

A 24 fps film shown at 25 (speed up 4%) pitches audio up unless
corrected. We make no broadcast master; if a station asks, follow its
sheet and never speed up silently. Interlaced sources: probe
`field_order`, then `yadif` before conversion
(timestamps-and-variable-frame-rate.md).

## Decision rules

- Rule: one rate, converted once, at the start.
- Default: 24 cinematic, 30 to 60 otherwise; true in-between frames.
- Depart when: slow motion (interpolate or regenerate); a long film at
  NTSC rates (rational rate).
- Trap: converting each clip with different filters, and ending with
  a join that mixes judder styles.

## Advanced: the three ways to a new rate (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. The variable-rate test file of
timestamps-and-variable-frame-rate.md (130 frames) became 249
frames at 25 fps under `-fps_mode cfr` and under `-r 25`: both
duplicate, neither blends [S13900].

- `fps=24` drops or repeats frames: on 2 s of 25 fps it gave 48
  frames (ran). Dropping to 24 judders from 30 [judgment].
- `framerate=fps=30` blends neighbouring frames and gave 60 frames
  from 2 s (ran): blended frames ghost on fast motion, so they are not
  true in-between frames for delivery [judgment].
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

- A social file from mixed phone clips: one rate of 30 or more; drop
  with `fps`, raise only by interpolation, else use the clip's own
  rate if it is at least 30 [judgment].
- A smooth slow motion from a normal-rate source: `minterpolate` on
  a short, simple shot, checked at full size; not the whole film.
- A rate the platform states: match it; not a conversion at the
  last step on a graded master.
