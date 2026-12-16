# Motion checks and the contact sheet

### Q1. Which three motion faults are measured from a render, and what
if a measure cannot decide?
- answer: Pops (one frame far from both neighbours), dead stops (a move
  that ends at speed with no ease) and stepping (repeated frames inside
  a move). Each gives pass or fail with frame numbers and seconds; where
  it cannot decide it is `held for machine check` with a reason, never
  a pass.
- file: skills/motion-design/measuring-a-render.md

### Q2. What makes a move a dead stop, and what does a clean ease do instead?
- answer: The last step before rest is at least 0.008 and at least half
  the move's fastest step, then the picture is still for 5 frames. A
  clean ease slows over its last frames, so its last step is a small
  share of its peak.
- file: skills/motion-design/measuring-a-render.md

### Q3. How is stepping told from a planned hold, and what does 24 to 30
pulldown do to the check?
- answer: Still runs of 4 frames or fewer inside a move belong to the
  move; a longer hold ends it. A move of 6 frames or more fails when 15
  per cent or more of its steps repeat; pulldown repeats a fifth of the
  frames, so it fails.
- file: skills/motion-design/measuring-a-render.md

### Q4. What does the contact sheet hold, and what can it not show?
- answer: 36 frames in 6 by 6, evenly spaced first to last, with the
  time under each, plus a four-frame strip at each cut (two before, two
  after). It shows layout and pacing, never smoothness; a clip under 36
  frames is refused.
- file: skills/motion-design/scoring-sheet.md
