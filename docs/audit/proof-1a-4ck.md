# Proof of five enforced rules: 1a to 4ck

Live check required by `LEDGER.md` 4kg. For each rule the code was
broken in the working tree, the named test was run, and the change
was reverted with `git checkout -- <file>`. No break is committed;
`git status` was clean after each run. Date: 2026-12-16. Runner:
`npx vitest run` (engine, contract, marketing) and `node --test`.

Each proof shows the rule's test failing for the right reason.

## P1. 4k: a third paid attempt is refused

Break: `packages/engine/src/marketing/attempts.ts`, line 126,
`paid >= limit` changed to `paid > limit`.

Run: `cd packages/engine && npx vitest run
tests/marketing/attempts.test.ts`

```
     × refuses a third paid attempt 7ms
     × lets a release for this piece and step allow it, once 4ms
     × refuses a release for another piece, step or signer 1ms
     × allow-one allows exactly one further attempt 2ms
     × a decision covers one reason; two reasons need a release 1ms
     × make-another-way and drop allow none 1ms
     × a decision for another piece, step or refusal allows none 0ms
     × takes the limits from the settings, not from itself 0ms
     × hold the limits however calls, steps and authority are mixed 13ms
     × without a valid release or decision, nothing goes past the limits 13ms
     × each valid release buys exactly one attempt 2ms
⎯⎯⎯⎯⎯⎯ Failed Tests 11 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/attempts.test.ts > marketingMayAttempt > refuses a thi~
AssertionError: expected 'ok' to be 'third-attempt' // Object.is equality
```

Result: 11 tests failed; the named one is `refuses a third paid
attempt`: expected 'ok' to be 'third-attempt'.

## P2. 4bh and 4ch: the price multiplier defaults to five

Break: `packages/contract/src/marketing-product-operator.ts`,
line 28, `default(5)` changed to `default(3)`.

Run: `cd packages/contract && npx vitest run
tests/marketing-product-ids.test.ts`

```
     × defaults to a multiplier of five and two attempts 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing-product-ids.test.ts > operator settings > defaults to ~
AssertionError: expected { multiplier: 3, …(11) } to match object { multiplie~
 Test Files  1 failed (1)
      Tests  1 failed | 99 passed (100)
```

Reverted: `git status --short` on the file printed nothing.

## P3. 4bl: five leaders, always

Break: `packages/contract/src/marketing-site-accounts.ts`,
line 146, `MARKETING_FIVE_LEADERS = 5` changed to `3`.

Run: `cd packages/marketing && npx vitest run
tests/marketing/services/coverage.test.ts`

```
     × refuses three leaders, and takes five 40ms
     × takes fewer than five only with a trail of twelve 31ms
     × refuses a win plan of fewer than five unless the dossier's trail shows~
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/coverage.test.ts > five leaders, always > ref~
AssertionError: expected '' to match /^not-ready: 3 leaders are named: name…/
 FAIL  tests/marketing/services/coverage.test.ts > five leaders, always > tak~
AssertionError: expected '' to match /\(11 given\)/
 FAIL  tests/marketing/services/coverage.test.ts > five leaders, always > ref~
AssertionError: expected '' to match /^not-ready: the win plan studies 3 le…/
```

Reverted: `git status --short` on the file printed nothing.

## P4. 4bh: a client never reads a model or provider name

Break: `packages/contract/src/marketing-hidden-names.ts`,
`seedance` removed from the hidden list (the `veo` entry was
also renamed in the same sed; reverted).

Run: `cd packages/contract && npx vitest run
tests/marketing-hidden-names.test.ts`

```
     × finds a name in Made with Seedance 2.0 33ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing-hidden-names.test.ts > what a client never reads > fin~
AssertionError: expected null to be 'seedance' // Object.is equality
 Test Files  1 failed (1)
      Tests  1 failed | 12 passed (13)
```

Reverted: `git status --short` on the file printed nothing.

## P5. 3l: sources.md has no line limit, and only sources.md

Break: `tools/check-lines.mjs`, line 67, the `sources.md`
exemption renamed so it no longer applies.

Run: `node --test tools/check-lines.test.mjs`

```
not ok 5 - a long "- url:" line passes only in sources.md
    + actual - expected
  name: 'AssertionError'
  expected:
# pass 13
# fail 1
```

Reverted: `git status --short` on the file printed nothing.

## Limits

- These show the tests bite. They do not show the rule holds in a
  run outside the tool host (see the partial grades in the audit).
- P2 proves the setting's default, not a caller: the proposal price
  function has no live caller (4ch).
