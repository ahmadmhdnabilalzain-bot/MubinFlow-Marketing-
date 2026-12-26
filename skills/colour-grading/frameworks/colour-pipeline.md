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

## Flat, harsh or crushed: symptom to test

Read when a clip "looks flat", "washed out", "crushed" or "harsh" and
you must say which fault it is before any grade move. Legal range is
16 to 235 in 8 bits and 64 to 940 in 10 bits (16 and 235 times 2 per
extra bit) [S36]. Read the code values of a black and a white patch
with a scope or `signalstats` (tools.md), then:

- Black near 64 and white near 940 (10-bit; 16 and 235 in 8-bit), and
  it looks grey: legal data shown as full. Black lands at 6 per cent
  and white at 92 per cent of the full scale. Set the clip's data
  levels to video, once.
- Black at 0 and white at 1023 (255 in 8-bit), and it looks harsh:
  full-range data shown as legal. The bottom 7 per cent and top 7 per
  cent of the scale are cut off (code 0 reads as minus 7 per cent).
  Set the data levels to full, once, then convert to legal at export.
- Floor near 11 per cent of full scale after export: the squeeze was
  done twice. Export once from the right range.
- Both patches right and it still looks flat: not a range fault.
  Check the transfer (an HLG or log clip on an SDR path) in
  [HDR and wide gamut](hdr-and-wide-gamut.md), then the grade.
- Tag and data disagree (the file says `pc`, the codes sit at 64 to
  940): trust the data, fix the tag, and say so in the pass.

The 6 and 7 per cent figures are arithmetic on [S36], not a reading.
Percent of range for a 10-bit code c is (c - 64) / 876; for 8-bit,
(c - 16) / 219. A target of 2 per cent is code 82 (10-bit) or 20
(8-bit); 94 per cent is 887 or 222 [judgment].

Prove the fix on the export, not in the timeline:

1. `ffprobe -show_entries stream=pix_fmt,color_range,color_space,`
   `color_transfer,color_primaries` names `tv` and BT.709.
2. `ffmpeg -i out.mov -vf signalstats,metadata=print:file=- -f null -`
   prints YMIN and YMAX per frame [S8]; read them in the file's own
   scale (YBITDEPTH). Done when the black patch reads 64 and the white
   patch 940 (10-bit), or 16 and 235 (8-bit), within 2 codes.
3. Put the numbers before and after in the grade-pass. A client's
   view on their own player is a note until these agree.

## Telling a single from a double expansion

Run a known test ramp (or the black and white patches) through the
chain and read the code at each stage: the source, after the grade,
the export. A legal-range source flagged full shows black and white
lifted (grey): one error, recoverable. The same source expanded in the
grade and again by the flag shows black below the floor and white
above the ceiling, clipped, with a gap pattern in the histogram: two
errors, not recoverable, because the clipped codes are gone.

Black reading under the floor (any code below 16, say 4 or 0) is the
double-expansion signature: name it first, then read the white patch. White
above 235 or a comb confirms two errors; if white also reads 235 the black
is crushed by the grade itself, not the flag. Check against the table
below, never invent a floor from a ruling of your own.

Codes the export should read (arithmetic on the legal range, 16 and
235 for 8-bit, 64 and 940 for 10-bit [judgment]):

| Case | 8-bit black, white | 10-bit black, white |
|---|---|---|
| Expected | 16, 235 | 64, 940 |
| Single error (full flag on legal data) | 30, 218 | 119, 869 |
| Double error (expanded twice) | 0, 255 | 0, 1023 |
| Fixed | 16, 235 (within 2) | 64, 940 (within 2) |

The single-error row: the flag makes code 16 read as 6.3 per cent and
235 as 92.2 per cent, so black lifts and white dulls. The double-error
row: the second expansion pushes every code under the floor to 0 and
every code over the ceiling to the top, so the histogram shows a comb
(about 36 empty codes in 256 at 8-bit) and a spike at each end.

Rule: the fix is proved only when the export reads the legal codes
within 2 and the histogram has no comb. Test on the export, never on
the timeline, because a clipped double expansion cannot be recovered:
go back to the source, expand once, export once, re-read.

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
