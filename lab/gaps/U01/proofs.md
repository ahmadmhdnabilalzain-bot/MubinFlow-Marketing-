# U01 proofs

## 4im: only the operator mark opens the gate (enforced)

Test: `packages/signup/tests/proof.test.ts`, "only the operator mark
opens the gate without payment" (4 tests).

Planted fault in `packages/signup/src/gate.ts`: the gate opens when
`markedBy` is set or `creditFils > 0`, whatever the state. Result
(`fault-4im.txt`): 2 tests failed ("a mark on an unpaid order" and
"credit, notices, a session or a failed payment"). Fault removed: 11
of 11 pass.

Live run: `live-4im.mjs` / `live-4im.txt` (real flow, book and gate on
the in-memory host; no mail, no payment provider).

## 4ft and 4bs: not closed

See the report to the lead: files outside the unit are needed (the
sign-in action and link route, the contract's account record, the
test kit and message files). 4ft's 5 day / 48 h / 24 h / 24 h windows
are held for 4hf.
