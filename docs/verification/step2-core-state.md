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

- Up to d097fb2f4a (the pushes before).
- U: bdba0806d9 (site live), bb329a2574 (talk rows), 57bcea139b (silent
  talks); picked from claude/w-silent-rig: 51dada5a22, 599d42ef0b,
  a4f008b9c0, cee604d7ff, d976f81cde (913ad6ba1e was already in as
  83e55fae22); the fixes for the runs on T.

## Waits

- Nothing further was asked of this branch after U.
- Open: the four weekly search notes have no gated Arabic (their group
  `search-weekly` has no gate record), so they are served in English.
