# Tests rewritten for the clean door (LEDGER 5cn)

Nothing was skipped or deleted. Where a test demanded the old sector bar,
old studies or old pages on a step that is now clean, it demands the new
source with the same or a stated strictness.

## Bar mechanics moved to a word step (`website-words`)

The sector bar still holds word steps, so these keep every assertion.

- `tools/sector-bar-door.test.mjs`: four gateway tests and the agent-run
  test. Old: a `website-concept` call carries the bar. New: a
  `website-words` call does.
- `tools/review-bar-gaps.test.mjs`: every seat, no order file, agent
  sign-off, token count, command-line order. Same move.
- `tools/call-cost.test.mjs`, cached text of two calls: same move.

## Added on clean steps in their place

- `sector-bar-door`: the seat gets the cases whole and six sheets, not
  the bar; the reviewer must say whether the work beats the cases, a
  "no" turns an approval back, silence is refused.
- `review-bar-gaps`: a sign-off (`barJudge`) is judging; the cases must
  be beaten.
- `clean-door`: how-to pages come first, in order, for concept and build.

## Demands restated

- `make-concept-wire` 4vc. Old: every call of the order reads the
  concept step's prefix, taken with no step. New: the same, taken at
  `website-concept`.
- `call-cost`, estimate floor, and `cards-run`, preflight size. Old: a
  writer call is over 127,000 tokens (half a filed old-pool call). New:
  it is over the pool pages, the five longest cases and ten sheets.
- `call-cost`, cache. Old: every warm call costs under 0.50 of a cold
  one. New: under 0.50 for rule reads, under 0.60 for the rest. LOOSER:
  ten sheets are written again each call, after the cached text. Lead to
  decide whether to cache the sheets.
- `blind-read`, the reader's line with another job. Old: refused by the
  order or bar door. New: refused by the clean door, no `<taken>` block.

## Stubbed models

A true `<taken>` block, and for a judge the blacklist block with the
beats line, is added by `sector-bar-testkit` (`barAnswer`),
`make-testkit` (`session`), `cards-expand-standin` (`standInSession`) and
the runner's council test. Files that run clean steps call
`useTestPool()`: a planted pool, sheets and case choice; nothing is paid.

## Old index and old studies closed (LEDGER 5cn)

- `studies-choice`. Old: the seat chose studies from the sector's index,
  then wrote the four moments. New: the four moments are written from the
  cases the door opened; a case not opened or a figure the case does not
  hold goes back, as strictly. The choice tests are replaced by the case
  choice tests in `clean-door`.
- `website-interaction`. Old: a choose-from-the-index call; a made-up id
  was refused there. New: no such call; an idea or a use that names no
  opened case is refused by the plan's own gate. Ready parts stay, as
  tools.
- `card-rules`. A card's `studyLines` must quote a case, not a study.
- `gate-rules-card`: the fixture card quotes a case line in place of a
  study line; the gate is unchanged.
- `meaning-check`: `clean-door.mjs` and `usage.mjs` are classed in
  `word-checks.json`: both match step names, not the words of a page.
