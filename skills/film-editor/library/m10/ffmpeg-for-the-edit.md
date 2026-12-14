# FFmpeg for the editor: cut, join, check

Verified: 2026-12-14. Topic T56. The `ffmpeg` pack is the reference for
commands (anatomy, filtergraphs, cutting, concat, encoding, judging an
output). This file is the editor's short route into it: which page to
open for which edit task, and the checks to run before a file goes to a
person. Nothing here repeats the pack's commands.

## When FFmpeg is the right seat

FFmpeg does not show a picture while you cut; it does exact, scripted,
repeatable work. Use it for: trimming a known range, joining clips of
the same format, burning a caption file, changing a rate or size,
extracting audio, and measuring (`ffprobe`, `signalstats`, `astats`).
Do not use it to find a cut by feel. [judgment]

## Which page for which task

| Task | ffmpeg pack page |
|---|---|
| Trim without re-encoding | `cutting-and-stream-copy.md` |
| Join clips | `joining-concat.md` |
| Rate change | `frame-rate-conversion.md` |
| Burn captions, Arabic | `arabic-captions-libass.md` |
| Loudness | `audio-loudness.md` |
| Check an output | `judging-an-ffmpeg-output.md` |
| Many versions | `playbook-ad-versions.md` |

## Editor's checks before hand-over

1. `ffprobe` the file: size, frame rate, codec, duration, audio
   channels. Compare with the brief's spec, not memory.
2. A stream-copy cut lands on the nearest key frame; if the in point
   must be exact, re-encode that clip (see the cutting page).
3. Measure the file you will send, not the project: loudness, black
   frames, silence (`silencedetect` logs start and end times of
   quiet spans [S10900]).
4. Keep the exact command in the cut note so a person can repeat it.

## Trap

A command that works on a short test and fails on the real file because
of a different pixel format or an odd size. Probe first; do not copy a
command line from a thread.

## Choosing

- **FFmpeg** fits a batch of versions, a repeatable conform, a check;
  does not fit a story-led cut.
- **Resolve, Premiere, Final Cut** (hand-over routes; Resolve's free
  edition is a reserve under LEDGER 4bv) fit a cut a person must judge
  by eye; they need a seat and, beyond the free edition, the owner.
- **Blender VSE** fits cuts that sit beside a Blender scene; slower for a
  plain edit.
- **MoviePy or melt** fit a code-driven cut-down with titles; see
  [scripted editing](../h9/scripted-editing.md).

The fuller rule by brief type is in [tool route](tool-route-choice.md).
