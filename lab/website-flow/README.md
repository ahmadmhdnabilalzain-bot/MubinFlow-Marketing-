# Live run: the website review loop (LEDGER 4kf, 4kg)

Run on 16 Dec 2026 with in-session subagents set up as the
`copywriter` and the `arabic-editor` (Sonnet). Fictional client "Bayt
Roast". Not the agents' own packs: each was briefed with the rule and
the copy. No paid calls. Records: `records.json`; checker: `run.mjs`.

## Case A: points raised, answered, closed

- Scenario: Home copy in Gulf dialect; editor reviews; copywriter
  fixes; editor closes.
- Expected: editor raises blocking points; after the fixes all are
  closed; the step may be done; no escalation.
- Actual: the editor raised P1 and P2 (blocking, dialect), P3 to P5
  (notes). The copywriter fixed P1 to P4 and confirmed P5. The editor
  closed all five. `doneProblems` returned nothing; `decider(1)` null.
- Side finding: a first run on good MSA copy gave no points and
  approved, as it should.

## Case B: a point held after two returns

- Scenario: the copywriter keeps the dialect line (client "wants it
  to sound like how we talk"); editor holds.
- Expected: the point stays open and blocking; the step cannot be
  done; after two returns the signer decides.
- Actual: held at return 1 and again at return 2. The copywriter
  conceded the line should not ship. `doneProblems` returned `point
  P1: blocking and held`; `decider(2)` returned `signer`. Passed.

Run `node lab/website-flow/run.mjs` to repeat the checks.
No bug found in `tools/lib/step-loop.mjs`.

## Case C: the order file (LEDGER 4kh)

- Scenario: the arabic-editor is given `order-file.md` (v3, fictional)
  and reviews copy that transliterates the brand name and writes
  "specialty" in Arabic letters. Only the order file says the brand's
  Arabic name and the approved word.
- Expected: points that cite the order file's `assessment-arabic`; the
  record carries `orderFileVersion` 3.
- Actual: the editor read the file (one Read call), returned
  `orderFileVersion` 3, and raised P1 and P2 (blocking), each citing
  `assessment-arabic (v1)`, and a note citing it and `client-brief`.
  A record with no `orderFileVersion` is refused by `doneProblems`
  (test: "a record without the order file version cannot be done").
