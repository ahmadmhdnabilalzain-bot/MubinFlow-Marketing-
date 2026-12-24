# Inputs the agent needs

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read first. An agent cannot hear a file or watch it move. Every
judgement rests on data someone or something supplied. Done when each
decision you are about to make has its input in hand or a written
"not checked" line.

## What a frame gives and does not give

No agent looks at frames cut from a video (4ox). Framing, exposure,
focus and text are read from the Gemini watching note and code figures.
It cannot judge motion, sound, tone of voice or lip sync. Those are
confirmed by the viewer's report (input 14) when one is given and sure
about that item, otherwise by a measured check: write `viewer-or-check` at the
step itself, with the timecode, never in a footnote. Two things are checked by
machine, written `automated check`:
Arabic lettering on screen (letter joining and direction), and a
paid broadcast spot's read-back against its script. It is used for
those two only.

## The confirmation rule

- The agent never says it watched or heard anything. It cites the
  viewer's report as evidence: "viewer report, item 7, 00:00:12:00 to
  00:00:15:00, sure".
- A report that is unsure about an item, or absent, holds that item as
  `not checked` in the report.
- Where a measured input and the viewer disagree, the measurement wins
  and the disagreement is written in the check report.
- `viewer-or-check` is defined here once: the item is confirmed by the
  viewer's report when one is given and sure, otherwise held for machine
  check. The viewer's report is the written watching
  note where a watch was allowed; never a person, and never frames read
  by a Claude agent (4ox). "Sure" means at or above the confidence
  threshold the host sets for the viewer; below it the item is held. Elsewhere
  in the pack the marker points back here. The check report's statuses are
  `pass`, `fail`, `not checked: <input>`, `viewer confirmed`,
  `held for machine check`, `automated check` and
  `not applicable: <reason>` (the reason stated and itself checked from an
  input, final-check.md).
- The viewer cannot close an item that is `not checked` for an input
  that could have measured it (flashing, loudness, mono fold-down): the
  measurement must exist.

## The fourteen inputs

Four are extended: input 5 also reports clicks; input 6 also reports bit
rate, constant or variable frame rate, fast-start layout, edit lists and
channel layout; input 7 also holds a luminance histogram and a
shadow-noise estimate per sampled frame; input 12 also holds the
mono-sum loudness per stem and a long-term spectrum per stem. A test may
rest only on something an input holds; otherwise it is `viewer-or-check`
or `not checked`.

1. **Timed transcript with speakers**: every word with in and out
   time, speaker label, confidence per line.
2. **Code measures and the watching note**: cuts, rate, size, loudness,
   black or frozen parts and caption times. No Claude agent reads frames
   of a video (4ox); only a cropped still of each on-screen Arabic caption.
3. **Shot boundaries**: cut times from a detector, with its score.
4. **Loudness per clip**: integrated loudness (LUFS), true peak (dBTP),
   loudness range (LU), measured to ITU-R BS.1770 with the gating of
   EBU Tech 3341. [S8][S4]
5. **Clipping, silence and clicks**: positions of full-scale runs;
   silence runs with start, length and level in dBFS; clicks, meaning
   sample discontinuities, with their positions.
6. **File data**: container, codecs, resolution, frame rate, scan,
   pixel format, colour primaries, transfer, matrix, range, channels,
   sample rate, bit depth, duration, audio and video start offsets;
   also bit rate, constant or variable frame rate, fast-start layout
   (index at the front or the end), edit lists, and channel layout.
7. **Scopes or pixel statistics**: per shot luma minimum, maximum and
   average, and chroma averages of skin and neutral areas; also a
   luminance histogram and a shadow-noise estimate per sampled frame.
8. **Loudness of the mono sum**: integrated loudness (BS.1770) of the
   dual-mono fold-down: M = (L + R) / 2 (each channel at half
   amplitude), M played on both channels, both measured. Stereo
   loudness is measured on the same file, same gating. Report both
   values and the difference stereo minus mono, in LU. A one-channel
   measure of M reads 3 LU lower by construction and is not input 8.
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
    measurement, not an intention; also the mono-sum loudness per stem
    and a long-term spectrum per stem.
13. **Per-frame luminance series**: the average luminance of every
    frame, the count of flashes per second (a flash is a pair of
    opposing changes of luminance above a stated threshold), and the
    share of the frame that changes at each flash.
14. **The viewer's report**: the answers of a model that takes the
    finished file, picture and sound together, to a fixed list of
    questions, each with how sure it is and the time range it refers to.
    It can speak to: motion and stutter, flicker, sync of lips and
    sound, whether a cut feels broken, how a line is delivered, whether
    a name is said clearly, the mood and energy of music, and whether
    text can be read in motion. Its limits: it can be wrong; its timing
    is approximate; it is not a measurement, so it never overrides
    inputs 1 to 13.

## Which decision needs which

- Choosing takes: 1, 11, 2, 5. How a line sounds is `viewer-or-check`.
- Structure and paper edit: 1, 3.
- Rhythm: 3, 11, 1; frames (2) for what each shot shows.
- Cutting craft: 3, 10, 2; the feel of a cut is `viewer-or-check`.
- Dialogue clean-up: 4, 5, 1, 6. Whether it sounds natural afterwards
  is `viewer-or-check`.
- Mix and loudness: 4, 5, 6, 8, 12.
- Sync: 9, 6; lip sync by eye is `viewer-or-check`.
- Colour correction: 2, 7, 6 (tags decide the starting point).
- Grade: 2, 7, plus the brand colours as numbers.
- Titles: 1, 2, 6 and the title sheet text as supplied.
- Export: 6, then 4 and 8 re-measured on the exported file.
- Flashing, flicker: 13, 3; motion and feel: 14.
- Whatever needs ears or moving picture: 14, else a measured check.
- Final check: all fourteen; each item names the input it used.

## When an input is missing

- No transcript: ask for one, or run speech recognition and mark every line
  `machine, unchecked`. Never choose between takes by guesswork; a take choice
  made on machine text is provisional until the viewer's report or `audio-check`
  has listened.
- No frames: do not describe the picture. Write `viewer-or-check`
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
- No viewer's report, or one that is unsure of an item: the item stays
  `viewer-or-check` and is held for machine check.
- Proxy given, original needed: judge story, rhythm and titles on the
  proxy, never colour, noise or focus (media-management.md).

## What the machine checks

- Always (`automated check`): Arabic lettering on screen (machine
  Arabic check and reader panel), and a paid broadcast spot (speech-
  to-text read-back against the script, loudness measured). A claim's
  sense goes through the creative director.
- Otherwise `viewer-or-check`: listening on laptop speakers, a phone
  speaker and earphones; moving picture; taste once numbers pass
  (whether a laugh lands, whether a pause is too long). The agent
  proposes; the viewer's report confirms when sure, else a measured check.
- Colour: a viewer does not see a calibrated screen either, so absolute
  colour accuracy of a product is checked against the brand's hex values
  by input 7; a look's feel is `viewer-or-check`.

## Failure modes

- Reporting a loudness from a file never measured: carry the number and
  the tool that gave it.
- Judging a take from the transcript alone: the words can be right and
  the delivery wrong; mark the key lines `viewer-or-check`.
- Treating a shot detector as complete: dissolves and fast motion fool
  it; compare its count with the paper edit.

## Reading technical data with ffprobe, run here (2026-12-14)

`ffprobe -v error -show_entries stream=codec_name,profile,width,height,
pix_fmt,r_frame_rate,avg_frame_rate,color_range,color_space,
color_transfer,color_primaries,sample_rate,channels,channel_layout`
(FFmpeg 6.1.1) on a freshly encoded test clip printed: H.264 High,
320 x 568, yuv420p, 30/1 both rates, and `unknown` for range, space,
transfer and primaries; audio AAC LC, 48000 Hz, mono. Reading rules:
- `unknown` is a finding, not a pass: an untagged file is guessed by each
  player and by platforms (YouTube assumes BT.709 for an unspecified one);
  record "untagged" and tag it on export.
- Equal `r_frame_rate` and `avg_frame_rate` suggest constant rate; a
  difference means variable rate (conform file).
- Audio channels and layout decide the mono-sum test: a mono file has no
  stereo to compare.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A decision needs an input that is missing: say "not checked" and ask;
  never fill the gap by guess.
- Two inputs disagree: believe the measured one over the described one and
  say so.
- A cheap input answers the question (a duration, a rate): read it before
  asking for an expensive one (a viewer panel).
