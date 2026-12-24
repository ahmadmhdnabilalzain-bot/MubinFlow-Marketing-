# Detectors: black, silence, freezes, scenes and levels

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: checking a film for black frames, freezes, silence, scene
changes and clipped levels, with filters that print their findings.

Each detector runs with `-f null -` and prints to the log at `info`
level, so the commands set `-loglevel info` and filter the lines.
They find candidate times; a viewer judges whether a black frame is a
fault or a fade (judging-an-ffmpeg-output.md).

## blackdetect

```sh
ffmpeg -loglevel info -i in.mp4 -vf blackdetect=d=0.1:pic_th=0.98 \
  -an -f null - 2>&1 | grep -c black_start || true
```

Prints 0: no black in the test source. `d` is the minimum duration in
seconds and `pic_th` the share of near-black pixels; defaults are 2.0
and 0.98 [S2]. Rule: `d=0.1` to catch a one-frame flash, `d=0.5` for a
film with intentional fades. Use `pix_th` for the black level in
limited-range video [S2].

Make a check that must find something:

```sh
ffmpeg -f lavfi -i "color=c=black:s=640x360:d=1:r=25" -f lavfi -i \
  "testsrc2=s=640x360:d=2:r=25" -filter_complex \
  "[0:v][1:v]concat=n=2:v=1:a=0,blackdetect=d=0.5[v]" -map "[v]" \
  -loglevel info -f null - 2>&1 | grep -o "black_start:[0-9.]*"
```

It prints `black_start:0`.

## freezedetect

```sh
ffmpeg -loglevel info -f lavfi -i \
  "color=c=blue:s=320x180:d=3:r=25" -vf freezedetect=n=-60dB:d=1 \
  -f null - 2>&1 | grep -o "freeze_start: [0-9.]*"
```

It prints `freeze_start: 0`: a still image is a freeze from the first
frame. `n` is the noise tolerance and `d` the minimum duration [S2].
Rule: on a film, `d=1` and `n=-60dB`; a held title is a legitimate
freeze: compare the times against the edit list. Generated clips that
stall mid-clip are the case this exists for (playbook-generated-
assembly.md).

## silencedetect

```sh
ffmpeg -loglevel info -i in.mp4 -af silencedetect=n=-50dB:d=0.3 \
  -vn -f null - 2>&1 | grep -c silence_start || true
```

Prints 0 for the continuous tone. `n` is the threshold (-50 dB, from
the sound designer's judgment of a noise floor) and `d` the length
[S2]. Use it to find dead air, a missing audio track (the whole file
is one silence) and gaps at joins.

## Scene changes

```sh
ffmpeg -loglevel info -i b.mp4 -i a.mp4 -filter_complex \
  "[0:v][1:v]concat=n=2:v=1:a=0,select='gt(scene,0.4)',\
metadata=print:file=/dev/stdout" -an -f null - | grep -c pts_time
```

Prints 1: the cut between the two clips. `scene` scores the change between
frames from 0 to 1; 0.3 to 0.5 finds
hard cuts, lower values find dissolves and false hits on motion
[S2][judgment]. The `scdet` filter (also in this build) writes its
score into frame metadata as `lavfi.scd.score` [S2].

Trap: scene detection on a film with flashing light or fast motion;
tune the threshold on the real film and expect misses.

## Levels: signalstats and astats

```sh
ffmpeg -i in.mp4 -vf \
  "signalstats,metadata=print:key=lavfi.signalstats.YMAX:\
file=/dev/stdout" -an -f null - | sed -n 1,2p
ffmpeg -loglevel info -i in.mp4 -af astats=metadata=1:reset=0 -vn \
  -f null - 2>&1 | grep -E "Peak level dB" | tail -1
```

`signalstats` gives luma and chroma statistics per frame (YMIN, YMAX,
UAVG, SATAVG, BRNG for out-of-range pixels) [S2]. `YMAX` above 235 or
`BRNG` above a few percent in a limited-range file means
over-range pixels; clip or grade down (colour-tags-and-range.md).
`astats` gives audio peak and RMS: a peak at 0 dB, or flat topped,
means clipping. The loudness check is `loudnorm` or `ebur128`
(audio-loudness.md).

## cropdetect and idet

`cropdetect` finds black borders (scaling-and-aspect.md); `idet`
classifies frames as progressive or interlaced:

```sh
ffmpeg -loglevel info -i in.mp4 -vf idet -an -f null - 2>&1 \
  | grep "Multi frame detection"
```

It reports `Progressive: 250` for the test source. Rule: if a
source is interlaced, deinterlace first.

## A detector pass over every delivery

Chain the detectors in one run on the final file and read the
counts:

```sh
ffmpeg -loglevel info -i in.mp4 -vf \
  "blackdetect=d=0.1,freezedetect=n=-60dB:d=1" -af \
  "silencedetect=n=-50dB:d=0.5" -f null - 2>&1 \
  | grep -E -c "black_start|freeze_start|silence_start" || true
```

Prints 0 for a clean file. Rule: expected findings (a fade to black
at the end, a held end card) are listed in the job file; any other
finding is a defect to explain.

## Decision rules

- Rule: detect, then look: the detector finds times, a viewer judges.
- Default: black `d=0.1`, freeze `d=1`, silence `n=-50dB d=0.5`.
- Depart when: a stylised film with long holds: raise `d`.
- Trap: a detector's silence on a file where the audio is quiet but
  present; confirm with `astats` and the listening tool.

## Advanced: thresholds that hold up

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; options checked
against the filter manual [S13901].

- `scdet=t=10:s=1` printed `lavfi.scd.score: 29.251` at the join of
  two clips in the bench. Its `t` is a 0 to 100 score; the `scene`
  value in `select` runs 0 to 1. Never copy a threshold from one to
  the other.
- Run each detector on a known-bad clip first (the black-then-test
  pattern above): a detector that finds nothing in a file built to
  contain a fault has the wrong setting; it has not found a clean
  file.
- Run `blackdetect` on the file you deliver, after scaling and
  padding: letterbox bars are black and can trip `pic_th`.
- `freezedetect` needs `d` above the longest held title or it
  floods the log; keep the expected holds in the job file.
- `silencedetect` on a stereo file measures the channels together,
  so one dead channel can hide; check with `astats=metadata=1`.

Trap: treating a detector's log line as a verdict. It is a
candidate time: open the frame at that time
(stills-and-contact-sheets.md).

## Choosing

- Hard cuts in an edit: `scdet` or `select` at 0.3 to 0.5; not
  `blackdetect`, which sees only black.
- A machine-made clip that may have stalled: `freezedetect d=1`;
  not `scdet`, which sees no change at all.
- Missing audio or dead air: `silencedetect`; not `astats`, which
  reports averages.
- Clipping: `astats` peak and `signalstats` YMAX; not a listen on
  a phone speaker.
- Final gate on every delivery: all three in one pass against the
  expected list; not one detector per run.
- Near alternative: a viewer's scan of a contact sheet finds faults
  no detector names, such as a wrong logo; use both on a paid job.
