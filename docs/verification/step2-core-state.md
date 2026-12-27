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

- Up to a127b16acb (base).
- 24df487ed0, 709b6ed6c4, c81db510d7, 1fb6cb6d06, 129d6c81ee, e3da7a4af9,
  9e165ce4f1 and be19fa7761 (both picked), 12fb1979e7.

## Waits

- ae42f90df0 (claude/w-lost-answer, the paid work): after its reader; it
  meets the silent-seat line in tools/lib/talk-release.mjs.
- 612ba8208b (claude/w-site-film-row): after its reader.
- e299188dbd (claude/w-approved-stamp): after its reader.
- The seen-words journey mend (approved-words check on the stand-in
  page): after it is pushed.
- 65189a6c36 (claude/w-silent-judge): after its readers.
- e8e739c65b (claude/w-spawn-limit, on the silent-seat line): after its
  reader.
- claude/w-silent-social, w-silent-rig, w-silent-rows: only once
  approved.
