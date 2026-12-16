# U16 proofs (2026-12-16)

Each fault was planted, the test run, the fault removed.

## 4ad: five distinct references in the release scorecard

Test: `packages/contract/tests/marketing-art-review-decision.test.ts`
("four references", "no references", "same company twice").
Fault: table bounds 5..5 widened to 0..9 and the distinct check
removed. Failure caught:

    FAIL ... rejects a scorecard that names four references, at them
    AssertionError: expected '' to be 'body.releaseScorecard.references'
    FAIL ... rejects five references where two are the same company
    Tests  2 failed | 28 passed (30)

Fault removed: 30 passed.

## 4x: the six practical tests need dated run files

Test: `tools/practical-tests.test.mjs`. Fault: the gate returns no
problems. Failure caught:

    not ok 2 - no run files: the release is refused for all six
    not ok 3 - five run files: the missing one is named
    not ok 5 - an undated, impossible-dated or empty run file ...
    # pass 2  # fail 3

Fault removed: 5 passed. Both ways are proved with temp dirs: none
refused, six dated files pass.

## Live scenario

`live.mjs`, output in `live-output.txt`: four references refused at
`body.releaseScorecard.references`, five accepted. The gate also
reports all six runs missing on the real repo; no run was written.
