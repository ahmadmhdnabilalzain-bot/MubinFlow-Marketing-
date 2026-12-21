# Pace review and the delivered-file review

### Q1. What does the pace review count as a quiet passage, and how long
must it last to be reported?
- answer: A comparison with under 3.5 per cent of the frame and under
  8.5 per cent of its centre changed. A run of 9 such comparisons, 0.9 s,
  is reported; one busier sample under 6.5 per cent inside it does not
  split it. All are judgment constants in the tool.
- file: skills/video-editing/pace-review.md

### Q2. A flagged quiet passage is three seconds of a caret and a slow
drift. What are the choices, and what must the note record?
- answer: Cut where the viewer already understands, start the next event
  under the read, show a second consequence, or shorten the stay. A
  deliberate rest is kept and the note says why. The measure is a cue to
  look, never a score.
- file: skills/video-editing/pace-review.md

### Q3. Within what time of a mark should a first arrival, a variation
and a full change of composition land, under a phrase of 1.2 to 1.8 s?
- answer: First arrival within 0.25 s; a variation 0.25 to 0.55 s after;
  a full change of composition within 0.8 to 1.4 s; then one longer
  payoff and a rest. A phrase can carry three changes under it.
- file: skills/video-editing/pace-review.md

### Q4. Why is checking the container's colour tags not enough for a web
master, and how is a conflict fixed?
- answer: The picture's own header can say another standard, or nothing,
  while the container says Rec.709, and players disagree. The tool reads
  both. Fix by re-encoding with the tags set on the encoder, never by
  retagging the container alone.
- file: skills/video-editing/export-review.md

### Q5. What does `--web` ask of a file, and which findings never fail
it?
- answer: H.264 yuv420p, progressive, limited range, Rec.709 tags in
  container and first picture, square pixels; AAC stereo 48 kHz; audio
  within 0.55 of a frame of the picture. Flat runs, flashes, still runs
  and a level outside -16 to -13 LUFS are cues and advice, not errors.
- file: skills/video-editing/export-review.md

### Q6. What is a local flash and why does a whole-frame measure miss it?
- answer: A patch at least four pixels square on the 96 by 54 preview
  that shows in one frame and is gone in the next, with both neighbours
  agreeing. It is too small to move the frame mean; open the frame.
- file: skills/video-editing/export-review.md
