# Cutting in the sequencer

Verified: 2026-12-10 (Blender 5.3).

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Read for: building a timeline in the Video Sequencer: strips,
retiming, joins, multicam, ripple. Cutting craft itself (rhythm, take
choice) lives in [video-editing](../video-editing/SKILL.md)
`cutting-craft.md`; this file is how Blender carries it out.

Fits: building a timeline in the Video Sequencer: strips, retiming, joins,
multicam and ripple.

Not for: cutting craft itself (rhythm, take choice), which is video-editing
`cutting-craft.md`.

## The model

- Strips sit on numbered channels. A higher channel draws over a
  lower one. Sound strips play with the film and overlapping sound
  strips are mixed down at render [S18].
- A strip has a content range (trim) and a timeline range (place).
  Moving a handle trims; slip changes the content under the same
  place. In 5.3 handles are not clamped to content bounds by default;
  press `C` during the move to toggle [S4]. 5.0 clamped by default
  [S12]. A script never relies on clamping: it sets frames.
- A scene strip renders another scene inside the edit and now
  follows that scene's frame range automatically in 5.3 [S4]. Use it
  for a 3D shot (a packshot scene) inside a filmed edit.
- Since 5.0 the sequencer has its own **Sequencer Scene**; output
  resolution and frame rate belong to that scene [S12]. In a script
  always set `scene.render` on the scene that holds the edit.

## Retiming

- Speed Control effect: a multiply factor; 0.5 is half speed, 2 is
  double. The strip length is not adjusted for you [S19].
- Retiming keys (`R` in the UI) set speed per segment [S20].
- Sound strips keep pitch under retiming since 5.0, on by default
  for new strips [S12]. A ramped clip still loses its audio in the
  engine (engine-support.md).
- Rule: a speed change under 0.9 or over 1.1 on dialogue is audible;
  keep dialogue at 100%. [judgment]
- Slow motion needs frames: a ramp to 50% of 30 fps footage plays 15
  real frames a second and shows judder. Shoot at 60 fps or higher
  for 50%, or use optical-flow interpolation outside Blender (see
  playbook-product.md). [judgment]

## Joins

- A cut is the default join. A dissolve of 10 to 14 frames at 30 fps
  reads as a soft cut; over 30 frames it reads as a statement.
  [judgment]
- The engine's nine kinds are in engine-support.md. Pick by purpose:
  `dip` to black between chapters; `whip` and `push` for energy at
  creator pace; `luma` and `wipe` only when a graphic idea justifies
  them; `light-leak` for warmth in lifestyle. A join earns its place
  by hiding a jump, marking a change of time or place, or setting
  rhythm.
- Overlap equals join length. A join consumes handle frames from both
  clips; check 12 spare frames either side before using one.

## Multicam

A Multicam Selector strip sits above the camera channels and takes a
selected channel as input; keys `1` to `9` cut between them during
playback [S15]. Workflow: sync cameras by waveform, build one
preview per input channel, rough-cut with keys, then fine-tune the
handles of neighbouring selector strips [S15]. Enable proxies for
playback [S15]. In a headless run the same cut is a list of
selector strips with a source channel each; generate it from the
cut list rather than from live keys.

## Ripple (new in 5.3)

Ripple overlap mode, Ripple Delete (`Shift+X`) and Ripple Trim
(`Shift+Q` or `Shift+W`) close gaps and push later strips [S4]. Ripple
Delete clears other channels in the range by default (`Clear
Ranges`); switch it off when music or a layer must survive [S4].
Scripts do not call these operators: compute the new frames.

## Interchange

5.3 adds initial OpenTimelineIO import and export, and an
`opentimelineio` Python module [S4][S6]. Use it to hand a cut to
another tool or take a cut from one; expect gaps in effects and
transforms. [judgment]

## Failure modes

- Cut lands a frame off: a half-frame offset from mixed rates
  (vse-proxies-sync-framerates.md).
- A strip shows black: its channel is muted or a higher channel
  covers it.
- A join looks like a jump: no handles; shorten the join.
- Sound goes out of sync after a speed change on picture only: link
  the strips or retime both.

## Quality gate

Frame-accurate: every cut frame in the job file equals the cut list.
No strip with an empty handle used by a join. Sequencer scene set.

## Choosing

Deepened 2026-12-14.

- A cut of a few clips with dissolves and sound: the Blender
  sequencer in a script; not a manual session.
- A long interview with many cuts or multicam: Resolve
  (vse-versus-resolve-premiere.md); not Blender, unless the work
  stays in a script.
- Retiming: a speed effect with ramps on silent B-roll; not on
  clips whose sound matters.
- Near alternative: FFmpeg concat or xfade for a plain join
  (the ffmpeg pack), when no grade or layering is needed.
