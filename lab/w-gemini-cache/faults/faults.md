# Planted faults (w-gemini-cache)

- **the cached row is left out of priceRows**: test FAILED (good)
  - `not ok 1 - cached tokens are priced at the cached rate and logged`
- **tool-use prompt tokens are not counted as input**: test FAILED (good)
  - `not ok 3 - tool-use prompt tokens are counted as input`
- **no pending line is written before the call**: test FAILED (good)
  - `not ok 1 - tools/usage-truth.test.mjs`
- **a lost call is held at nothing**: test FAILED (good)
  - `not ok 6 - a 524 and a 5xx are held at the full likely cost`
- **the cap is held against the estimate, not the worst case**: test FAILED (good)
  - `not ok 8 - a call with no output limit is held at the model's ceiling`
- **a review call goes out without the thinking limit**: test FAILED (good)
  - `FAIL  tests/council-member.test.ts > the Gemini council member > never sends a call without the thinking and output limits`
- **the question goes before the pictures**: test FAILED (good)
  - `FAIL  tests/gemini-review.test.ts > a review from Gemini 4 Neon > sends system, task and files through the relay with a User-Agent`
- **round 3 opens with a different block**: test FAILED (good)
  - `FAIL  tests/marketing/council.test.ts > the council's happy path > opens rounds 1, 2 and 3 with the same block, for the cache`

All faults caught: true

Two more, planted by hand in real files, then removed:

- **a bare `fetch(` added to packages/media-gen/src/relay.ts** (names the
  relay setting): `not ok 1 - no source reaches a Gemini host with the
  bare fetch` (tools/gemini-leak.test.mjs).
- **`process.env.GEMINI_API_KEY` added to
  packages/media-gen/tests/live.test.ts**: `not ok 3 - no live test
  reads a Google key itself`.

- **the council's early refusal switched off** (`if (false)` in
  tools/lib/visual-flow-council.mjs): `not ok 7 - an order the record
  step would refuse is refused before any paid call`
  (tools/council-flow.test.mjs). Removed; test passes.
  Found with it: an order with no business read used to run the whole
  council and be refused only at the record step.

Per-call choice (packages/media-gen/src/review-config.ts), planted by
hand and removed:

- **the cache never wins** (`const cache = false`): `a 78k read,
  repeated within minutes: the cache wins` fails.
- **the cache always wins** (`const cache = true`): `a first call has no
  history`, `the council's 11k packet` and `a 78k read repeated after
  the window` fail.

Creative phases never limited (org/gemini-limits.json lists them;
review-config.ts reads them), planted by hand and removed:

- **the creative branch switched off**: `keeps default thinking for
  creative rounds, limits it for checks`, `the creative work never gets
  the thinking limit` and `a phase in neither list is refused` fail.
- **an unknown phase falls back to checking**: `a phase in neither list
  is refused, not guessed` fails.
- **the `phase` removed from the floor judge call**: `every geminiReview
  call site names a phase` fails (tools/gemini-phase.test.mjs).
- **"draft" taken out of creativePhases**: `the two lists are apart, and
  the council's rounds are in them` fails.
