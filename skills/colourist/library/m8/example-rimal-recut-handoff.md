# Worked example: Rimal Roastery capsule film, re-cut and post house hand-off

Verified: 2026-12-14

Fictional client: Rimal Roastery (`docs/standards/fixture-clients.md`).
Figures marked "worked example" are invented for the case; figures
marked "ran here" were measured in this session on test files with
the same commands.

## Brief

A 30-second film for the capsule launch: six shots of capsules, a hand,
steam and a cup, graded warm for Instagram and a web banner. After the
first grade pass the founder cuts shots 3 and 5 shorter and swaps one
clip in shot 4. A post house in another tool will make the in-store
screen version and needs the grade. Follows
`playbook-grade-handoff-and-qc.md`.

## Step 1: the previous pass

The earlier pass (worked example) chose a curve lift of the mid, with
the reason that a plain brightness move lifts the floor; it listed
"Reopen if: delivery is full range". The new delivery is the same
limited range, so the entry stands. Ran here: brightness +0.1 took black
16 to 41 and white 235 to 255; the curve held 16 and 235
(`ffmpeg-colour-filters.md`).

## Step 2: relink check

The swapped clip in shot 4 arrived as a proxy. Ran here on the test
clips: the original reads 24/1 fps, 48 frames, 2.000 s, timecode
01:00:00:00; a good proxy reads the same and a bad proxy reads 25/1,
50 frames with the same timecode. The shot 4 proxy read the bad
pattern: rate 25 and a frame count two above. It was sent back to the
editor for the original; the grade did not start on it
(`grade-round-trip.md`).

## Steps 3 and 4: edition and pipeline

Edition: Resolve free, UHD at 60 fps, 8-bit sources; no Studio noise
reduction, so the one noisy steam shot is cleaned in the draft engine
with `hqdn3d` (34.0 dB against 32.95 dB for the noisy test clip, ran
here) or left alone. Magic Mask on the hand is "needs the owner"; the
hand is graded with a qualifier and a window instead
(`resolve-studio-colour-tools.md`). All sources are SDR 709, tagged.

## Step 5: re-using the grade

ColorTrace-style copy by reel and source timecode: four clips green,
shot 4 blue (two candidates after the swap), shot 5 red (trimmed so
the match failed). Opened by hand; both were paired to the right clip
(`grade-round-trip.md`).

## Steps 6 to 8: build, measure, bake

Tree (spec): per-shot serial nodes, a hand node with window and
qualifier and an Outside node for the rest of the frame
(`resolve-node-tree.md`), a timeline look node last. Measured per shot
with `signalstats` (worked example): all six within the tolerance,
shot 3 one frame at the luma ceiling, listed by frame number. For the
post house: CDL numbers per shot and one 33-point cube for the look.
Ran here, the cube check on a test cube: a view LUT of 17 points had
2,998 of 4,913 rows outside 0 to 1 (a colour-space bake with no view
transform) and failed `lut-check.mjs`; the agency's look cube was a
CDL-style bake and the one with slope above 1 had 1,779 rows over 1
and was lowered in slope before sending (`ocio-tools-and-lut-baking.md`).

## Step 9 and 10: delivery and the pass

Tags probed, range legal, phone views at two brightnesses. The pass
lists the screens as unknown: the in-store screen's model was not
given and no probe report exists, so the pass says "judged on numbers;
screen response unknown" and does not say calibrated
(`probes-and-profiling.md`).

Rejected alternatives recorded (three):
1. Chosen: curve lift. Rejected: `eq` brightness. Evidence above.
2. Chosen: hqdn3d in draft. Rejected: `nlmeans` (41.6 dB but 0.27 s
   a clip against 0.08 s, and it smears fine steam detail on this
   footage, worked example). Reopen if the film becomes a hero spot.
3. Chosen: window plus qualifier. Rejected: Magic Mask. Needs the
   owner. Reopen if Studio is bought.

## Hand-off

To `film-editor`: the graded shots, shot 4 on the original. To the
post house: CDL per shot, the look cube, a reference render, the pass.
To `quality-reviewer`: the pass with the table.

## Choosing

Use this route when a signed grade changes after a re-cut and goes to a
post house in another tool.
- Swapped clip: probe it first; a proxy with a different rate or frame
  count goes back to the editor. Not a grade on the proxy.
- Re-use a grade by reel and timecode, then open every red or blue
  match by hand. Not trust of green alone.
- Hand-off to another tool: CDL per shot and one checked 33-point cube
  with a reference render. Not a project file the post house cannot
  open.
- Free edition: window plus qualifier, noise handled in the draft
  engine or left. Not a promise of Studio tools.

Traps: a cube with rows outside 0 to 1; a pass that says "calibrated"
with no probe report.

Reopen if: the delivery range, the edition or the post house's tool
changes.
