# Colour pipeline

Read when you set up a project, receive footage, or find that two
tools show different colour. The order of work is the same in every
engine; the menu names are not (see [two engines](two-engines.md)).

## The idea

One managed path: every clip is read in its own space, converted once
to a working space, graded there, then converted once to the delivery
space. ACES and OpenColorIO exist to make that path explicit and
repeatable [S5][S6]. Blender builds the same path from a working
space, a display and a view [S7].

## Order of work

1. Read each clip's tags: primaries, transfer, matrix, range. Done
   when every clip has a named input space or `untagged, assumed <x>`.
2. Name the working space and the delivery space for the whole film.
   Done when both are written in the grade-pass `look` field.
3. Convert once into the working space. Done when no clip carries a
   second, hidden conversion (a camera profile plus a transform).
4. Correct: exposure, then black and white points, then balance, then
   saturation. Done when the hero shot of each scene reads right.
5. Match every other shot to its hero (match-shots playbook).
6. Apply the look as its own step, last in the chain, switchable.
7. Convert once to the delivery space and check the legal range.

## Generated footage is display-referred

A model's film arrives as an 8-bit, 4:2:0, SDR file, usually untagged
or tagged BT.709 [judgment]. It is not log and has no scene-linear
data. Consequences:
- Do not run a log-to-display transform on it; the result is crushed
  and neon.
- Treat the file as already display-ready: small moves, no big lifts.
- Headroom is thin. Highlights that reached 100 per cent are gone
  (cannot be recovered); shadows lifted more than about 10 per cent of
  range band and show blocks [judgment].
- An untagged file is read as BT.709 by YouTube [S3]; assume the same,
  say so in the pass, and set the tags on export.

## Range and the legal limits

In 8-bit video the nominal range is 16 to 235; EBU R 103 sets a
preferred range of 5 to 246 and a hard limit of 1 to 254, and counts
a gamut error only when it covers more than 1 per cent of the image
[S2]. Working rule: peaks at or under 94 per cent, floor not below 2
per cent, except a visible light source or true black on purpose
[judgment]. Check the file's range tag against the waveform floor and
ceiling: a full-range file read as limited looks crushed, the reverse
looks milky.

## Transfer and the display

BT.709 defines an encoding curve, not a display gamma [S10]. A
reference screen uses a power near 2.4 for dark rooms; a phone in
daylight behaves closer to 2.2 [judgment]. So the same file looks
lighter on a phone than in a grading room. Rule: grade on the
reference path, then check frames at two lifts (a gamma 2.2 view and
the plain view). If skin or the product falls apart in either, change
the grade until both hold.

## Failure modes

- Grading before the input transform: everything looks grey.
- Two conversions stacked: a camera profile and a transform.
- Judging on an uncalibrated laptop: only the scopes are trusted.
- Delivering untagged: the platform guesses the space [S3].
- Shifted gamma after export: check the tags with ffprobe, then the
  engine's output setting, before touching the grade.

## A log camera in the pipeline

Read when some shots come from a cinema camera in its log format.

- Use the camera maker's own transform for the camera's log and gamut
  (for ARRI, LogC4 with ARRI Wide Gamut 4 or LogC3 with its gamut):
  the curve and primaries are published [S34]. One transform into the
  working space; never a "log to Rec.709" LUT then a second transform.
- Check the clip's metadata before choosing. A project may mix LogC3
  and LogC4 clips: they are different curves [S34].
- Exposure: ARRI's LogC4 is independent of the exposure index, and
  scene-linear 0.18 (an 18 per cent grey card) sits at code 0.2784
  [S35]. After the input transform, read the grey card in the working
  space and set its scene-linear value to 0.18 with an exposure move
  in stops: stops = log2(0.18 / reading). A card reading 0.14 needs
  +0.36 stop. Judge the face and the shot's intent after, not before.
- A card in each set-up is a neutral too: set balance so its three
  channels agree within 3 per cent, then ask whether the scene's
  light should stay warm (match-shots).
- Generated shots are display-referred BT.709 (above): they join the
  working space through a BT.709 input transform, not a log one.
- Grading log by "a LUT that looks nice" hides a stacked conversion;
  say which transform was used, and its version, in the pass.
