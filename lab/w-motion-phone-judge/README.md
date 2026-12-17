# Live run: motion, interaction, speed and phone judge (2026-12-17)

LEDGER 4nt, 4nu, 4ny, 4kg. Job `INT-motion-phone-judge`, cap USD 10,
spent USD 0.083 (`jobs/internal/INT-motion-phone-judge/usage.jsonl`).

What was run, on real pieces of this repository and the real
`org/visual-evidence.json`:

- Page: `docs/flow-map/index.html`, served on this machine and captured
  with `tools/capture.mjs --video --local` and probed with
  `tools/visual-probe.mjs --local` (phone at 390 and 360 wide, focus,
  hover, menus). Output: `page/`.
- Story: `lab/w-motion-email-visual/out/kinetic-9x16.mp4`. Output:
  `story/`.
- `run-live.mjs` gathers ours and every reference of the kind, then runs
  the judge (real Claude calls through `tools/lib/claude-ask.mjs`).

## What it showed

- The whole-list gate (`tools/floor-all.mjs`) refuses both pieces
  before judging: the references' still pictures are listed by hash but
  not held in the private references repository (`gate-refusal.txt`).
  That is 4ny working: it never runs on a partial set.
- Page, 43 references seen: interaction and speed were scored against
  all 43 from the evidence's notes (measured, no model). Ours: interaction
  5 (best reference 10), speed 2.4 (best 2.5; bytes moved worse than the
  best reference, so it is held below it). Motion and phone were scored
  for ours only (cap 0 on both: dead stops and stepping in the scroll
  recording; tap targets, small type and no action on the phone's first
  screen); no reference has a recording or phone picture held, so each of
  the 86 is named a gap and the verdict fails.
- Story, 14 references seen: ours 7 on motion beside the one recording
  held (3); 13 references have no recording held, so 13 gaps and a fail.

The verdicts therefore fail on evidence, as designed. They pass only
when every reference's recording and phone pictures are held.

`planted-faults.txt`: eight planted faults, each fails its test, each
passes once removed (`plant-faults.py`).
