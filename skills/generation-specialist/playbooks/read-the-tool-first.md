# Playbook: read the tool's minimums and defaults first

Verified: 2026-12-14 [S33205] [S33200]

## Trigger

Before any command, request or render that is not the first in the plan:
a join, a fade, a loudness pass, an extension, a render, a re-run.

## Checks, in order

1. Read the tool's page for the options you will use, and write down each
   default, minimum and maximum before you type the command. A default is
   what you get when you say nothing; a plan that relies on it names it.
2. Extension and edit minimums: an extend or edit takes only an input
   within the model's length row
   ([reference limits](../frameworks/runway-failures.md)).
   A clip under its minimum is rejected; do not pad it.
3. Crossfade: `acrossfade` lasts `nb_samples` 44100 by default (one second
   at 44.1 kHz, about 0.92 s at 48 kHz), and `overlap` is on, so the two
   clips shorten by the fade. `xfade` default duration is 1 s and needs
   constant frame rate, same size, pixel format and timebase [S33205].
   Set `d` yourself and count the shortened length into the cut.
4. Headroom: `loudnorm` defaults are I -24, LRA 7, TP -2 dBTP. In linear
   mode it falls back to dynamic if the gain would push the true peak above
   the target TP, so a hot file loses its linear result. Measure the
   input first; leave at least the gain you need as headroom [S33205].
5. Time limit as a safety stop, not as the plan: set a wall-clock limit on
   any job that can hang or run away (`timeout 900 ...`, a poll count on a
   task), pick it at about three times the measured test run, and report
   when it fires [judgment].
6. Memory levers, least cost first: cut instances and textures, then lower
   tile size, then change the card; run the heaviest frame first
   ([render cost](../../blender/city-render-cost.md), section 2).
7. Write the figures in the plan row, not in the head: the next reader
   cannot see what you read.

Worked case (fictional): two 5 s Seedance clips are joined with
`xfade` and no `d`. The default 1 s fade is applied, the joined film is 9 s
not 10, and the audio, joined by `acrossfade` defaults, is 9.08 s at 48
kHz: about 80 ms of drift at the end. Check 3 would have caught both: set
`xfade d=0.5` and `acrossfade d=0.5` so picture and sound shorten by the
same amount.

## Failure modes

- A command run from memory of another version's default.
- A time limit used as the schedule.
- A memory lever tried in the order of habit, not of cost.
