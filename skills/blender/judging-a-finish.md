# Judging a Blender finish

Verified: 2026-12-10.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: reviewing or scoring a finished render against the quality
bar (`docs/standards/quality-bar.md`). The bar is a gate, not a
release; the recorded score is the Quality Reviewer agent's, never the maker's.

Fits: reviewing or scoring a finished render against the quality bar.

Not for: releasing work: the bar is a gate, not a release, and the recorded
score is the Quality Reviewer's, never the maker's.

## What the agent can and cannot judge

- **Measured by the agent** (name the input for each): file and
  stream data, frame count, duration, rate, bit depth, colour tags,
  audio loudness and peak, sampled-frame comparisons, alpha
  statistics, brand-colour samples, text equals script, sync at
  three points, render report (device, version, time).
- **Needs a viewer or an automated check**: whether it looks and feels
  expensive; the quality of an edge, light, texture and movement;
  taste; Arabic lettering; the speech-to-text read-back of a paid spot; the
  five-leaders comparison.
- The agent never writes "I watched" or "I listened". It cites the
  viewer's report by question and sureness, or marks
  `held for machine check`.

## Procedure

1. **Reference sheet before the work**: three to five named pieces
   by the field's leading companies and UAE market leaders, with
   what was seen in each: product treatment, light, texture,
   movement, people, pace, sound, lettering. Done when the sheet exists
   before any render is paid for.
2. **After the render**, build a side-by-side of frames of the piece
   and each reference at the same moments: first frame, product
   moment, end card.
3. **Ask the five questions** of a viewer agent that did not make
   it: product reality; light and texture; movement; sound (answered
   by the listening tool and code, not by eye); finish.
   Answers: at the level of the references, below, or not judged. Any
   "below" refuses the piece; any "not judged" holds it.
4. **Collect the measures** (list above) and the render report.
5. **Fill the area table** (below) with evidence for each line.
6. **Return or pass**: a feeder at 3 or below returns the piece for
   that line; a critical failure refuses it.

## Area table for a Blender finish

For each area, the Blender-specific evidence:

- **Visual quality**: view transform and colour pipeline logged; no
  banding on gradient frames; keyed edges and light wraps checked at
  100%; depth of field and motion blur justified; grain present and
  matched; no cheap tell (below).
- **Editing and pacing**: every cut on the cut list; joins on the
  engine's nine kinds and each justified; shot lengths against the
  format's rhythm; no jump without a reason.
- **Audio**: loudness and true peak on the destination's target;
  sync at three points; ducking not pumping; no clipping.
- **Brand**: sampled brand colours within tolerance; logo undistorted
  and clear space kept; fonts as approved; Arabic lettering checked by
  automated readers (OCR read-back, shaping check, reader panel) and
  the Arabic gate record (4me); the panel alone passes nothing.
- **Factual accuracy**: on-screen text equals the script; claims
  match the claims log; the product equals the real one.
- **Technical delivery**: delivery checks pass on the file
  (delivery-and-export.md); engine report names version and device;
  no proxy in the final.
- **Rights and safety**: consent, licence and disclosure on record;
  no private data on screen.

## Cheap tells (any one is a finding)

- Default 3D look: default material, default sky, no bevel, uniform
  light, no contact shadow.
- A glow, flare or vignette on everything.
- Motion with no ease, no blur and no weight.
- Mismatched grain, sharpness and colour across layers.
- A key with a fringe, a hard cut-out hair edge, or no shadow.
- Perfectly even animation timing; everything arrives on the beat.
- Text rendered by Blender in Arabic, or in any font not approved.
- Banding in a sky or gradient; crushed blacks; clipped highlights.
- A speed ramp on dialogue; audio that jumps at joins.
- A render at the wrong size, upscaled or softened by proxies.

## Free checks before any paid or long render (ledger 4eb)

Run both from `packages/scene-kit` (`checks`) first; a render that
fails either is fixed, not sent.

- Model check: non-manifold or open edges, flipped normals,
  unapplied scale, missing or oversized textures, polygons and file
  size against the budget. Each finding names its fix. Blender scenes
  are summarised by `scene_stats.py`; glTF files are read directly.
- Reference check: a cheap local still against the client's
  reference picture: brand colour distance, framing, subject present.
  A miss is refused with the differences listed.

## The report line

For each finding: area, evidence (the input measured or the frame
pair), fix, and who must confirm (`viewer-or-check` or the agent
that re-measures). Notes are written for the film editor,
compositor, colourist or sound designer that must act: one fix per
note, with the frame number or time.

## Worked mini-example

A 30-second Rimal Roastery capsule film. Measures: loudness -14 LUFS
integrated against the social target; brand colour delta on the pack
within tolerance in 2 of 3 shots; render report says CPU device, which
was meant to be GPU, cost over estimate; sample frame 640 shows a
blue fringe on the keyed pour.
- Returned: the keyed pour (compositor); the third shot's colour
  (colourist, through the grade); the device fault (lead, cost).
- Held: the five-leaders comparison until a viewer answers.
Score left blank for craft; the piece does not pass on measures
alone.

## Quality gate

No pass without the viewer agent's and the listening tool's answers
to the five questions; every area has evidence or `not checked: <input>`.

## Choosing

Deepened 2026-12-14.

- Before a long or paid render: the free checks (one frame, three
  test frames, a draft); not the full render to find a wrong
  setting.
- The agent's own judgment of taste: limited to the cheap tells and
  the area table; the viewer (a Claude agent) decides the look.
- Near alternative: a metric pass (the ffmpeg pack's quality
  metrics) for a rendering regression; not for a creative choice.
