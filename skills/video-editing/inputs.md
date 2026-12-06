# Inputs the agent needs

Read first. An agent cannot hear a file or watch it move. Every
judgement rests on data someone or something supplied. Done when each
decision you are about to make has its input in hand or a written
"not checked" line.

## What a frame gives and does not give

An agent can look at a sampled frame as a still picture: framing,
exposure, focus, what is in shot, whether text is present and where.
It cannot judge motion, sound, tone of voice, lip sync, or whether
Arabic lettering is shaped correctly. A person who reads Arabic
confirms the lettering. Write `person to confirm` at the step itself,
with the timecode, never in a footnote.

## The thirteen inputs

1. **Timed transcript with speakers**: every word with in and out
   time, speaker label, confidence per line.
2. **Sampled frames**: one per shot, plus first and last frame of each
   shot and one every 2 seconds in shots over 6 seconds. [judgment]
3. **Shot boundaries**: cut times from a detector, with its score.
4. **Loudness per clip**: integrated loudness (LUFS), true peak (dBTP),
   loudness range (LU), measured to ITU-R BS.1770 with the gating of
   EBU Tech 3341. [S8][S4]
5. **Clipping and silence detection**: positions of full-scale runs;
   silence runs with start, length and level in dBFS.
6. **File data**: container, codecs, resolution, frame rate, scan,
   pixel format, colour primaries, transfer, matrix, range, channels,
   sample rate, bit depth, duration, audio and video start offsets.
7. **Scopes or pixel statistics**: per shot luma minimum, maximum and
   average, and chroma averages of skin and neutral areas.
8. **Loudness of the mono sum**: integrated loudness of the mix with
   channels summed to mono.
9. **Sound-to-picture offset**: measured offset in milliseconds, where
   a detector can compute it (a clap, a slate, or correlation of a
   reference track with the camera track).
10. **Cut difference scores**: a score of the difference between the
    frames either side of every cut, and a list of shots shorter than
    N frames (N set per project; 3 as default). [judgment]
11. **Speech rate and pauses per take**: words per second and the
    length of every pause, from the transcript.
12. **Stem levels in the final mix**: measured level (LUFS) of voice,
    music and effects separately, so a speech-to-music gap is a
    measurement, not an intention.
13. **Per-frame luminance series**: the average luminance of every
    frame, the count of flashes per second (a flash is a pair of
    opposing changes of luminance above a stated threshold), and the
    share of the frame that changes at each flash.

## Which decision needs which

- Choosing takes: 1, 11, 2, 5. How a line sounds is judged by a person.
- Structure and paper edit: 1, 3.
- Rhythm: 3, 11, 1; frames (2) for what each shot shows.
- Cutting craft: 3, 10, 2; the feel of a cut is `person to confirm`.
- Dialogue clean-up: 4, 5, 1, 6. Whether it sounds natural afterwards
  is `person to confirm`.
- Mix and loudness: 4, 5, 6, 8, 12.
- Sync: 9, 6; lip sync by eye is `person to confirm`.
- Colour correction: 2, 7, 6 (tags decide the starting point).
- Grade: 2, 7, plus the brand colours as numbers.
- Titles: 1, 2, 6 and the title sheet text as supplied.
- Export: 6, then 4 and 8 re-measured on the exported file.
- Flashing, flicker: 13, 3.
- Final check: all thirteen; each item names the input it used.

## When an input is missing

- No transcript: ask for one, or run speech recognition and mark every
  line `machine, unchecked`. Never choose between takes by guesswork;
  a take choice made on machine text is provisional until a person has
  listened.
- No frames: do not describe the picture. Write `person to confirm`
  with the timecodes to look at.
- No loudness data: state no loudness. Give the measurement setting
  (a loudness filter in a code-driven renderer such as FFmpeg [S24])
  and mark the mix `unmeasured`.
- No file data: assume nothing about colour tags or frame rate; ask for
  a probe before export.
- No scopes: grade only from numbers you can compute from frames; say
  which values were estimated.
- No offset, difference scores, mono loudness, stem levels or
  luminance series: the check
  item is `not checked: <input>`, never `pass`.
- Proxy given, original needed: judge story, rhythm and titles on the
  proxy, never colour, noise or focus (media-management.md).

## What stays with a person

- Listening on laptop speakers, a phone speaker and earphones.
- Looking at moving picture on a calibrated screen and on a phone.
- Reading the Arabic lettering and any claim for sense.
- Taste once numbers pass: whether a laugh lands, whether a pause is
  too long. The agent proposes; mark `person to confirm`.

## Failure modes

- Reporting a loudness from a file never measured: carry the number and
  the tool that gave it.
- Judging a take from the transcript alone: the words can be right and
  the delivery wrong; mark the key lines `person to confirm`.
- Treating a shot detector as complete: dissolves and fast motion fool
  it; compare its count with the paper edit.
