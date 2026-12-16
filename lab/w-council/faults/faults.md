## F1-schema-accepts-over-limit
file: packages/contract/src/marketing-council.ts
planted:   if (r.elapsedMs > r.limitMs) { ->   if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > is never accepted by the record's own rule
fault removed: TESTS PASS

## F2-no-time-check-between-rounds
file: packages/marketing/src/marketing/services/council-run.ts
planted:   if (overLimit(r)) stop(`past the limit of ${r.limitMs} ms in ${round -> 
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > refuses, as a record, a run past five minutes
fault removed: TESTS PASS

## F3-limit-can-be-raised
file: packages/marketing/src/marketing/services/council-round.ts
planted: const limitMs = Math.min(o.limitMs ?? MARKETING_COUNCIL_LIMIT_MS,
     -> const limitMs = o.limitMs ?? MARKETING_C
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > cannot be set above five minutes
fault removed: TESTS PASS

## F4-no-timeout-abort
file: packages/marketing/src/marketing/services/council-run.ts
planted: setTimeout(() => r.ctl.abort(), r.limitMs) -> setTimeout(() => undefined, r.limitMs)
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > stops a member that never answers
fault removed: TESTS PASS

## F5-ai-gate-removed
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (AI.test(d[k])) out.push(`the ${k} says AI`); -> 
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > drops a draft whose headline says AI, with the reason
fault removed: TESTS PASS

## F6-bench-loss-not-refused
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (w.bench.result === "lost") stop( -> if (false) stop(
with the fault: TESTS FAIL
Tests  2 failed | 37 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the blind bench > refuses a set that loses to the owner's five
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > refuses to make a record from a refused council
fault removed: TESTS PASS

## F7-self-back-counted
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (!hit || hit.draft.drafter === r.member) return; -> if (!hit) return;
with the fault: TESTS FAIL
Tests  2 failed | 37 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > returns five, with who drafted and who backed each
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > does not count a drafter's back of its own draft
fault removed: TESTS PASS

## F8-drafter-shown-to-reviewers
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: draft: { id: _i, drafter: _d, ...c } }) => -> draft: c }) =>
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > shows reviewers no drafter and no draft id
fault removed: TESTS PASS

## F9-bench-prompt-names-the-set
file: packages/marketing/src/marketing/services/council-bench.ts
planted: "You judge two sets of five landing-page concepts for a UAE business", -> "You judge the council's set against the
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > shows the bench no hint of which set is which
fault removed: TESTS PASS

## F10-concept-contract-not-run
file: packages/marketing/src/marketing/services/council-concepts.ts
planted:     checkConceptBreadth(l, [], ctx);
 -> 
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the concept contract on the five > refuses five that share a headline, a message or too few statements
fault removed: TESTS PASS

## F11-one-vendor-allowed
file: packages/marketing/src/marketing/services/council-run.ts
planted:   if (new Set(left.map((s) => s.vendor)).size
    < MARKETING_COUNCIL_ ->   if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > who sits > refuses three members of one vendor
fault removed: TESTS PASS

## F13-core-hash-not-required
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (note.core !== coreId(i)) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a member that does not carry the core hash
fault removed: TESTS PASS

## F14-pack-read-not-required
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (m.readsPacks === true && !files.some((f) => -> if (false && !files.some((f) =>
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a pack-reading member that read no website guide
fault removed: TESTS PASS

## F15-record-accepts-seat-without-core
file: packages/contract/src/marketing-council.ts
planted: if (s.core?.hash !== r.coreHash) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
fault removed: STILL FAILING

## F16-record-accepts-no-guide-read
file: packages/contract/src/marketing-council.ts
planted: } else if (s.core.readsPacks && !s.core.filesRead.some((f) => -> } else if (false && !s.core.filesRead.so
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
fault removed: TESTS PASS

## F17-core-hash-not-checked
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (!coreHolds(input.core)) stop( -> if (false) stop(
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a core whose hash is not the hash of its text
fault removed: TESTS PASS

## F18-unknown-cite-allowed
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (!i.core.ruleIds.includes(c)) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > drops a draft that cites an item the core does not hold
fault removed: TESTS PASS

## F19-core-left-out-of-the-prompt
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: item ids are cited", i.core.text), -> item ids are cited", ""),
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > sends every member the core in its prompt
fault removed: TESTS PASS

## F20-cheap-seat-on-a-client-job
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (CLIENT_JOB.test(input.job) && cheap.length > 0) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 38 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > who sits > refuses a cheap seat on a client job, and says which
fault removed: TESTS PASS
