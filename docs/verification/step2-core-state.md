# Step 2, the core branch: what is in and what waits

Branch `claude/w-closed-loop`. This file is kept current by the core
worker, so that nothing depends on a session staying open.

## How a part joins

- `git merge --no-ff <hash>`; generated files are regenerated with
  `bash tools/lead/regen.sh`, hand-written ones settled line by line.
- After each join: no conflict markers, and
  `git rev-list --count --no-merges HEAD..<hash>` is 0.
- Never merge 458bf6a764 or any head that holds 9b9953d29e. Never merge
  8a7df82c15 on its own (it is already inside the line).

## Push gate

- Whole typecheck: `pnpm -r --no-bail typecheck`.
- Tools scans: meaning-check, arabic-bypass, endless-loops, option-keep,
  talk-entries, weak-tests, talk-guard, talk-channels, open-talk-pieces,
  kept-paid-guard, failed-reads-writers, held-keys, silent-row-clock,
  words-whole, words-whole-tools, release-roads, ruled-no-maker,
  call-name*, talk-floor-clock, review-ci-legs.
- `tests/journeys/kit.ts` loads.

## In

- Up to a555baf145 (the pushes before).
- Then 65189a6c36, 10b43b4ed0, e8e739c65b, 30f16378fd, 8ca65b7c33,
  f0dc34933b, ae42f90df0, bcba7025e4, 612ba8208b, e1f779b31b, and
  6b5cd4a226 with 89a2d0e189 (both picked).

## Waits

- claude/w-site-live (live pages over HTTPS, and the zip for a client
  who names a host): one hash for both, to come from its author.
- bb329a2574: after its reader, with the line above.
- Restoring two client-arabic groups' files to the last gated text.
- claude/w-silent-rig, w-silent-rows: only the two commits above were
  asked for.
