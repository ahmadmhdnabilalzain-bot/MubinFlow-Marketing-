# Framework: finding shots by program, and when to trust the list

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use

Use it to cut a long master into shots, to log a supplied film, to find
where a generated clip changes, or to build a first assembly from shots
(see [auto-assembly](playbook-auto-assembly.md)). Run here (14 Dec
2026): PySceneDetect 0.7.4 with its OpenCV backend, and FFmpeg 6.1.1.

## The detectors

PySceneDetect has five: `ContentDetector` (weighted pixel change in HSV),
`AdaptiveDetector` (the same score against a rolling average, to calm
fast camera moves), `ThresholdDetector` (average brightness, for fades to
black), `HistogramDetector` (Y histogram) and `HashDetector` (perceptual
hash) [S7603]. The Python default minimum scene length is 15 frames, the
command line default is 0.6 s [S7603][S7604]. FFmpeg's own route is
`select='gt(scene,0.3)',showinfo`, which prints `pts_time` per change.

Rule: set the minimum scene length to the shortest shot the cut may have,
and the threshold by testing on a clip with known cuts, never by
default alone.
Starting point: `ContentDetector` at its default (27), minimum length 15
frames at 25 fps; `AdaptiveDetector` when the footage has handheld or
whip moves.
When to depart: fades and dissolves; a slow dissolve is not a cut and
the content score stays under the threshold the whole way.
Trap: the list is a claim. A shot list from a program is a draft whose
boundaries are looked at before use.

## Measured on a built clip

Run here: a 7 s clip of three shots (a test pattern 3 s, red 2 s, blue
2 s, 25 fps, 175 frames) was joined with hard cuts.

- `ContentDetector` and `AdaptiveDetector` both found the cuts at
  00:00:03.000 (frame 75) and 00:00:05.000 (frame 125); three scenes.
- `ffmpeg select='gt(scene,0.3)'` printed `pts_time:3` and `pts_time:5`.
- The command line, `scenedetect -i cut.mp4 detect-content list-scenes`,
  wrote `cut-Scenes.csv` and said "Detected 3 scenes, average shot length
  2.3 seconds"; the run took about 0.1 s for 175 frames.

A second clip had a 1 s cross dissolve (test pattern into red, then a
hard cut to blue):

- `ContentDetector` at 27 missed the dissolve and found only the hard cut
  at 4.0 s. At 15 it found the dissolve, but at its end (3.0 s), not its
  middle. At 8 it also fired at 2.52 s, inside the dissolve.
- `AdaptiveDetector` at its defaults found 3.0 s and 4.0 s.
- `select` at 0.1 found only 4.0 s.

Lesson, as measured: the dissolve boundary moves with the threshold; a
dissolve is a range, so log it as a range with a note, not as a cut.

## Turning a list into work

- Frame numbers, not seconds: write the first frame of each shot; at
  25 fps frame 75 is 3.000 s.
- Splitting with a copy cut moves to the previous keyframe. The test clip
  had one keyframe in its first two seconds (an `I` at frame 0 and no
  other in 50 frames), so a copy cut at 3 s could not be exact. Re-encode
  the cut, or cut on keyframes
  ([seeking](../../../ffmpeg/seeking-and-keyframes.md)).
- A contact sheet beside the list lets you check 40 shots in one
  look ([stills](../../../ffmpeg/stills-and-contact-sheets.md)).

## Choosing

- `ContentDetector`: fits hard-cut masters, supplied commercials, social
  re-cuts; does not fit dissolve-heavy films (threshold too fussy).
- `AdaptiveDetector`: fits handheld or action footage; why not on still
  footage: the rolling average can hide a real cut next to a moving shot.
- `ThresholdDetector`: fits fades to black between sections; why not for
  cuts: it ignores them.
- FFmpeg `select`: fits one box with only FFmpeg and a quick answer; why
  not for a log: it gives times, no list, no minimum length.
- A frame-by-frame look on a timeline: fits a short film where the list
  decides a fee or a claim; the program is a helper there.
