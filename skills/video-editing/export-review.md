# Reviewing a delivered file

Verified: 2026-12-21 (tool run on rendered test files; BT.709 and

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

upload settings re-read: S12, S20)

Read before a rendered film goes to sign-off, and after any re-encode.
Output: the check-report lines of [final-check.md](final-check.md)
for file, colour, timing and sound, each with the tool's evidence.

Fits: a finished MP4 for web or social with sound.

Not for: loudness targets by platform (see
[loudness-standards.md](loudness-standards.md)) or a broadcast
master (see [export-and-delivery.md](export-and-delivery.md)).

## The command

`node tools/export-review.mjs film.mp4 --web --fps 60 --size 1920x1080
--seconds 24` reads the file alone and exits 1 on any difference from
what was asked or from the web master. Add `--silent` for a film that is
meant to have no sound, `--max-peak -1` to set the true-peak ceiling,
`--out report.json` for a record. `--color-only proof.mp4` reads only
the colour tags of a short proof, before a long render.

`errors` are differences. `inspect` and `advice` are cues: they say where
to look and never fail the file. Thresholds are constants in
`tools/lib/export-probe.mjs` and `tools/lib/export-scan.mjs`.

## What `--web` asks for

- Video: H.264, `yuv420p`, progressive, limited range (`tv`), primaries,
  transfer and matrix all `bt709`, square pixels. [S12][S20]
- Audio: AAC, two channels, 48 kHz. [S20]
- Audio starts within 0.55 of a frame of the first picture. [judgment]
- The container colour tags and the tags inside the first coded
  picture say the same thing, and both say limited Rec.709.

The last point is the one a probe misses. A file can report `bt709` in
its container while the picture's own header says another standard, or
nothing; players then disagree and the colour shifts. Fix it by
re-encoding with the tags set on the encoder, never by retagging the
container alone. [judgment]

## Steps

1. Run `--color-only` on a ten-second proof of the real grade. Done
   when `errors` is empty and `coverage` is not `Partial`. If it is
   partial, read the missing tags with another tool and say so.
2. Render the full film. Run the full command. Done when the exit code
   is 0 or every error has a fix written beside it.
3. Open each `inspect` entry at its frame: a flat frame run, a
   one-frame flash, a long still run. Done when each is explained
   (a title card, a fade, a held mark) or fixed.
4. Run `audio-check` on the strongest transition with the music,
   then alone. Done when the effect still lands with the music back. [S17818]
5. Record the report. Done when the check report names the file, the
   tool command and the result.

## Reading the report

- **Frame rate or length wrong**: the count differs from `--seconds`
  times the rate. Check a dropped or doubled frame before blaming the
  encoder; a retime or a frame-rate conversion is usually the cause.
- **Irregular presentation times** under `--fps` or `--web`: a variable
  frame rate. Re-encode at a constant rate; do not ship a variable one.
- **Flat frame runs**: one tone across the frame, range under 9 of 255.
  A run at frame 0 is a black first frame, which a feed shows as a
  thumbnail. Start on picture. A run at the end is a fade or a card.
- **Local flash**: a patch at least four pixels square on the 96 by 54
  preview that shows in one frame and is gone in the next. It is a
  stray layer, a late sparkle or a cut error. Open the frame.
- **Still runs**: frames that barely change (see
  [pace-review.md](pace-review.md) for the longer view).
- **Silent or unmeasurable audio**: under -57 LUFS integrated, or no
  figure. Check the track is mapped before checking the mix.
- **True peak over the ceiling**: lower the master by the excess plus
  a margin and render the audio again; never trust the encoded file
  to keep the headroom the source had. [judgment]
- **Integrated level outside -16 to -13 LUFS** is a flag, not a fail. Start
  near -15 to -14 for web and read the platform's own page. [S20]

## Failure modes

- A file passes every tag and still looks wrong: the grade was made in
  another range. Compare a frame against the source in the same viewer.
- The tool cannot read the headers (an older FFmpeg build): `coverage`
  says `Partial`. Treat the colour check as not done.
- Two video tracks: the header read is skipped; the file is not a web
  master. Export one track.
- A short film has too few samples for the still-run cue; read its
  sampled frames.

Check first when results are bad: that the file is the export, not the
source, and that the frame rate and length asked for are the brief's.

## UAE

Where the order has two language versions, deliver them as separate
files, each run through the same command. Check burned captions at phone
width, and the text direction, after the encode. [judgment] See
[arabic-titles.md](arabic-titles.md).
