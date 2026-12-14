# Transitions: xfade and acrossfade

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a crossfade, dissolve, wipe or dip between two clips, and
the matching audio crossfade, with the arithmetic that places it.

## The rule that makes xfade work

`xfade` blends the end of the first input into the start of the second.
Both inputs must have the same size, pixel format, frame rate and
time base; if they differ, the filter refuses to start [S2][S27]. Its
`offset` is where the transition begins, measured from the start of
the first input, and it must not exceed the first input's duration
minus the transition `duration` [S27].

Rule: normalise the two branches (`fps`, `scale`, `setsar`, `format`),
then `offset = duration_of_first - transition`. The output length is
`duration_a + duration_b - transition`.

Default: `transition=fade`, `duration=0.5`, for a cut that should
feel soft but not slow; a hard cut is the default for pace
(playbook-social-cutdown.md).

```sh
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
  "[0:v]fps=25,format=yuv420p,setsar=1[v0];\
[1:v]fps=25,format=yuv420p,setsar=1[v1];\
[v0][v1]xfade=transition=fade:duration=0.5:offset=4.5[v];\
[0:a][1:a]acrossfade=d=0.5[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 20 -c:a aac -b:a 160k xf.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 xf.mp4
```

The duration is 9.53 s: 5 + 5 - 0.5 plus the audio tail. If the offset is too
large the
filter errors; if too small, the second clip appears early and the
sum is shorter.

## Chains of three or more clips

Each xfade consumes the previous result, so each offset adds up:
`offset_n = (sum of the clip durations so far) - (n x transition)`.
Three 5 s clips with 0.5 s transitions: offsets 4.5 and 9.0, total
length 14.0 s.

```sh
ffmpeg -i a.mp4 -i b.mp4 -i a.mp4 -filter_complex \
  "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=4.5[x1];\
[x1][2:v]xfade=transition=fade:duration=0.5:offset=9.0[v];\
[0:a][1:a]acrossfade=d=0.5[ax];\
[ax][2:a]acrossfade=d=0.5[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 22 -c:a aac xf3.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 xf3.mp4
```

The duration is 14.04 s. The audio crossfades chain the same way and
its length follows the same sum.

Trap: computing offsets from the source file lengths without
subtracting the earlier transitions; the third clip then arrives
0.5 s late and a gap of black or a frozen frame appears.

## Choosing the transition

This build has 57 names, among them `fade`, `fadeblack`, `fadewhite`,
`dissolve`, `wipeleft`, `slideleft`, `smoothleft`, `circleopen`,
`radial`, `pixelize`; list them with `ffmpeg -h filter=xfade` [S2]. Rule: `fade`
or `dissolve` for time passing,
`fadeblack` for a chapter change, a wipe or slide only when the
direction matches the subject's movement. Anything with pixelize,
radial or circle is a style choice for the creative director
[judgment]. `duration` 0.3 to 0.6 s for social, up to 1.0 s for a
film; longer reads as slow [judgment].

## Audio: acrossfade, and what to do when it differs

`acrossfade=d=0.5` overlaps the end of the first audio with the start
of the second [S2]. Options: `c1=tri:c2=tri` (default curve) or
`c1=qsin:c2=qsin` for an equal-power fade, which avoids a dip in level
at the middle of the join [judgment]. The clips must share sample
rate and layout; normalise with `aresample` and `aformat` first
(joining-concat.md).

When the picture dissolves but the audio must not (a voice-over runs
through), skip `acrossfade` and join the audio with a hard butt and a
10 ms fade, or mix a continuous track over both clips
(audio-mixing-and-ducking.md).

```sh
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
  "[0:a][1:a]acrossfade=d=1:c1=qsin:c2=qsin[a]" -map "[a]" \
  -c:a aac -b:a 160k xf-audio.m4a
```

## Dip to black at the start and end

```sh
ffmpeg -i in.mp4 -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=9.5:d=0.5" \
  -af "afade=t=in:st=0:d=0.5,afade=t=out:st=9.5:d=0.5" \
  -c:v libx264 -crf 20 -c:a aac dip.mp4
```

Trap: `fade=t=out:st=` is an absolute time in the stream; after a trim
or a join the start time moves. Compute it from the final duration.

## Decision rules

- Rule: transitions only where the edit calls for them; a social cut
  is hard cuts and one deliberate dissolve at most.
- Default: `fade`, 0.5 s, `acrossfade` with `qsin` curves.
- Depart when: sources differ in frame rate or size: normalise first,
  or the filter will not start.
- Trap: xfade between clips with different time bases (a phone clip
  and a generated clip): add `settb=AVTB` on both branches or the
  filter fails with a time base mismatch [S27].

## Advanced: timing and trap tests (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; filter options per the filters
manual [S13901].

- This build lists 58 `xfade` transitions (numbers -1 to 57; -1 is
  `custom`, 0 is `fade`); `ffmpeg -h filter=xfade` lists them.
- Timing: for clips of 5 s joined by a 1 s fade the offset is
  4 (first clip length minus the duration); the result was 9.03 s.
  With `offset=5` the transition began at the end of the first
  clip and the output was 5.08 s: the second clip was lost. An
  offset at or beyond the first clip's end drops the second.
- Total length = first length + second length - duration; check
  with `ffprobe` and compare.
- Both inputs must share size, pixel format, frame rate and time
  base, or `xfade` refuses; scale and `fps` first.
- Pair `acrossfade=d=1` with the video fade; a hard audio join under
  a video dissolve clicks.
- A chain of three or more clips needs each offset to count the
  fades before it: offset(n) = sum of lengths so far minus the
  sum of fade durations so far minus this fade's duration.

Trap: transitions chosen for variety. Decide one transition for the
film's grammar (a cut, or one dissolve) and use others only with a
reason.

## Choosing

- Calm brand film: `fade` of 0.5 to 1 s; not a wipe, which draws
  attention to the edit.
- High-energy social cut: hard cuts on the beat; not a dissolve,
  which slows it.
- A graphic transition from a design tool: render it with alpha and
  overlay (alpha-and-sequences.md); not an `xfade` look-alike.
