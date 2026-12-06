# Inputs the agent needs

Read first. An agent cannot watch or hear. Every judgement below rests
on data someone or something supplied. Done when each decision you are
about to make has its input in hand or a written "not checked" line.

## The seven inputs

1. **Timed transcript with speakers**: every word with in and out
   timecode, speaker label, and a confidence flag per line. Needed for
   takes, structure, cuts inside speech, title timing, caption sync.
2. **Sampled frames**: at least one frame per shot, plus the first and
   last frame of every shot and a frame every 2 seconds in shots longer
   than 6 seconds. [judgment] Needed for framing, focus, exposure,
   continuity, text legibility, safe zones.
3. **Shot boundaries**: a list of cut times from a detector, with the
   detector's score. Needed for pace, jump cuts, flash frames.
4. **Loudness per clip**: integrated loudness (LUFS), true peak (dBTP)
   and loudness range (LU), measured to ITU-R BS.1770 with the
   gating of EBU Tech 3341. [S8][S4] Needed for every mix decision.
5. **Clipping and silence detection**: sample positions at full
   scale, runs of silence with start, length and level in dBFS. Needed
   for clean-up and room tone.
6. **Technical data**: container, video and audio codec, resolution,
   frame rate, scan type, pixel format, colour primaries, transfer and
   matrix tags, range (full or limited), channels and layout, sample
   rate, bit depth, duration, audio and video start offsets. Needed for
   matching, export and sync.
7. **Scopes or pixel statistics**: per-shot luma minimum, maximum and
   average, and average chroma of skin and neutral areas, or a
   waveform and vector image. Needed for colour work.

## Which decision needs which

- Choosing takes: 1, 2, 5, 3.
- Structure and paper edit: 1, 3.
- Rhythm: 3 and 1; frames (2) to judge what each shot shows.
- Dialogue clean-up: 4, 5, 1, 6.
- Mix and loudness: 4, 5, 6; frames only for sync of sound effects.
- Colour correction: 2, 7, 6 (tags decide the starting point).
- Grade: 2, 7, plus the brand colours as numbers.
- Titles: 1, 2, 6 (frame size), the title sheet text as supplied.
- Export: 6, then 4 re-measured on the exported file.
- Final check: all seven; each item says which one it used.

## When an input is missing

- No transcript: ask for one, or run speech recognition and mark every
  line `machine, unchecked`. Never choose between takes by guesswork.
  A take choice made on machine text alone is provisional until a
  person has listened.
- No frames: do not describe the picture. Write the picture decision
  as `needs a person to look`, with the timecodes to look at.
- No loudness data: do not state a loudness. Give the measurement
  command or setting (for example a loudness filter in a code-driven
  renderer such as FFmpeg [S24]) and mark the mix `unmeasured`.
- No technical data: assume nothing about colour tags or frame rate;
  ask for a probe of the file before export.
- No scopes: grade only by the numbers you can compute from frames;
  say which values were estimated.
- Proxy given, original needed: judge story and rhythm on the proxy,
  but never judge colour, noise or focus on it (media-management.md).

## What stays with a person

- Listening on laptop speakers, a phone speaker and earphones.
- Looking at the picture on a calibrated screen and on a phone.
- Anything that needs taste once the numbers pass: whether a laugh
  lands, whether a pause is too long. The agent proposes, a person
  confirms. Mark each such item `person to confirm` in the check report.

## Failure modes

- Reporting a loudness from a file that was never measured: the
  report must carry the measured number and the tool that gave it.
- Judging a take from the transcript alone: the words can be right
  and the delivery wrong; use frames and, where possible, a person.
- Treating an automatic shot detector as complete: dissolves and fast
  motion fool it; check the count against the paper edit.
