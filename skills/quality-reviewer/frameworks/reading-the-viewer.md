# Reading the viewer's report

Read before citing the viewer for any answer about motion, sound or
how a piece lands. The viewer is a model that takes the finished file
and answers a fixed list of questions, each with a result, whether it
found a problem, how sure it is, and the times it rests on. You never
say you watched or listened: you cite the viewer, by question and
sureness, or you write `held for machine check`.

## Which viewer, and what it cannot do

- **The Gemini note** is a Gemini Flash note on the film, with the measured
  figures beside it. No Claude call receives frames (4ox); the one exception
  is a cropped caption still of the Arabic line. For a question that needs
  sound the note says "This viewer cannot hear" and the measured figures carry
  what they can.
- **The watch-and-hear viewer**, where the host has it, takes the film
  whole with its sound and answers every question. Its model is a
  setting. Where both exist, the stricter answer to each question is
  kept: an answer that found a problem beats one that did not, and the
  less sure answer cannot be used to dismiss a problem.
- Neither viewer sees what you did not give it. A default sampling of
  one frame a second can miss a fault shorter than a second, and the
  provider says so for fast motion; its `fps` setting takes any value
  above 0 up to 24, and an opt-in agentic mode loads frames on demand
  (read 2026-12-14) [S18604]. Its time is good to about a
  second: a range ends before it ([range](severity-and-the-budget.md)).

## The eleven questions

`motion`; `artefacts`; `lips-and-sound`; `product-true`;
`names-and-prices-said`; `voice-tone`; `music-mood-and-tempo`;
`words-on-screen-readable`; and three asked with no word of the
brief: `about-after-two-seconds`, `first-frame-stops-a-scroll`,
`one-thing-remembered`. The last three are set beside the brief's
stated case for attention; the creative director's review rules on
"stands" or "overrules". You report them, never rule on them.

## Rules for using an answer

1. **Cite by question and sureness**: "viewer, `motion`: problem found,
   0.7 sure, 00:03 to 00:04". Copy the times; do not type from
   memory.
2. **A problem found holds the unit** until a re-run or an automated
   check answers it. A creative director's overrule does not lift the hold.
3. **Unsure is not clean.** Below about 0.6 sure [judgment], treat the
   answer as unsure: the item is `held for machine check`.
4. **Clean is not proof.** A clean answer shows the model saw nothing wrong in
   what it was given. Where the fault would be short (under a second), small
   (a finger) or in a place the sampling skips, say the answer does not cover
   it and hold the item for the measured figures; you do not look at frames.
5. **A model judge has known biases**: it favours the first thing it
   is shown, longer answers and its own kind of output [S18605]. So never
   ask the viewer to compare two attempts; ask the fixed questions of
   each, separately.
6. **Do not prime it.** The three attention questions are asked with
   no word of what the piece should do; do not add one.
7. **Sound the viewer cannot hear** (the note on silent frames): the item is
   `viewer-or-check` and the measured numbers carry what they can
   (loudness, true peak, clipping, the timed transcript).

## What you read yourself

Pictures, where the host gives you the picture: count fingers, read
lettering, compare the product with its reference, see the light.
Of a film you read no frames (4ox); you read the Gemini note and the
measures. Measures: size, ratio, length, frame rate, loudness, true peak
(measured to the loudness method of ITU-R BS.1770 [S3]), clipping,
difference scores, the timed transcript. Everything about moving
picture and sound beyond those goes to the viewer or an automated check.

## When the viewer and the measures disagree

Difference scores show a jump at 00:02.4 and the viewer says `motion`
clean: ask for the Gemini note on the range either side of 00:02.4; if
it names a morph, the item fails on your evidence and the viewer's answer is
recorded as "did not find it". The reverse (viewer finds a problem,
measures flat) holds the unit for a re-run.

## Agreement over time

On a sample, compare your verdicts with the viewer's; the kappa
statistic corrects raw agreement for chance [S8] (see
[evidence](evidence-and-sampling.md)). A viewer that is always
clean on a run is not a calm viewer: check that it was asked.

## Choosing

- A short product film, fine faults at stake (a finger, a label):
  ask the host to raise `fps` for that run, not to trust the default
  [S18604]. A higher rate costs tokens in proportion [judgment].
- A long film, a broad summary: the default one frame a second is
  enough; the questions are about the whole, not a frame.
- Sound at stake (names, prices, lip match): the watch-and-hear
  viewer, never the frames viewer.
- A worded rubric and a reference answer help a model judge agree
  with people (0.897 Pearson on 45 rubrics, one study [S18606]); that
  is a reason to give the viewer the fixed questions, not a reason to
  trust one answer.

## Traps

- Asking the viewer which of two attempts is better: the position
  bias of [S18605] decides it.
- Citing a timestamp the viewer typed in another format: ask for
  MM:SS [S18604] and copy it.
- Reading "clean" at 1 FPS as "no fault in the second": say it does
  not cover it.
- ITU pages refuse automated reads; [S3] stays at its 2026-12-06
  reading, [unverified].

## Worked mini-example

Film of a latte pour. Frames viewer: `motion` clean 0.8; sound items
"cannot hear". Watch-and-hear viewer: `motion` problem found 0.65 at
00:04 to 00:05 ("milk stops mid-air"), `music-mood-and-tempo` clean.
Merged answer: motion problem found at 0.65. Verdict: hold; refuse
the shot if the automated re-run confirms it; cite the question and times.
