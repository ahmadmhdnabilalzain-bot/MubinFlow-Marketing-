## F1-schema-accepts-over-limit
file: packages/contract/src/marketing-council.ts
planted:   if (r.elapsedMs > r.limitMs) { ->   if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > is never accepted by the record's own rule
fault removed: TESTS PASS

## F2-no-time-check-between-rounds
file: packages/marketing/src/marketing/services/council-run.ts
planted:   if (overLimit(r)) stop(`past the limit of ${r.limitMs} ms in ${round -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > refuses, as a record, a run past five minutes
fault removed: TESTS PASS

## F3-limit-can-be-raised
file: packages/marketing/src/marketing/services/council-round.ts
planted: const limitMs = Math.min(o.limitMs ?? MARKETING_COUNCIL_LIMIT_MS,
     -> const limitMs = o.limitMs ?? MARKETING_C
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > cannot be set above five minutes
fault removed: TESTS PASS

## F4-no-timeout-abort
file: packages/marketing/src/marketing/services/council-run.ts
planted: setTimeout(() => r.ctl.abort(), r.limitMs) -> setTimeout(() => undefined, r.limitMs)
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the time limit > stops a member that never answers
fault removed: TESTS PASS

## F5-ai-gate-removed
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (AI.test(d[k])) out.push(`the ${k} says AI`); -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > drops a draft whose headline says AI, with the reason
fault removed: TESTS PASS

## F6-bench-loss-not-refused
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (w.bench.result === "lost") stop( -> if (false) stop(
with the fault: TESTS FAIL
Tests  2 failed | 70 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the blind bench > refuses a set that loses to the owner's five
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > refuses to make a record from a refused council
fault removed: TESTS PASS

## F7-self-back-counted
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (!hit || hit.draft.drafter === r.member) return; -> if (!hit) return;
with the fault: TESTS FAIL
Tests  2 failed | 70 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > returns five, with who drafted and who backed each
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > does not count a drafter's back of its own draft
fault removed: TESTS PASS

## F8-drafter-shown-to-reviewers
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: draft: { id: _i, drafter: _d, ...c } }) => -> draft: c }) =>
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > shows reviewers no drafter and no draft id
fault removed: TESTS PASS

## F9-bench-prompt-names-the-set
file: packages/marketing/src/marketing/services/council-bench.ts
planted: "You judge two sets of five landing-page concepts for a UAE business", -> "You judge the council's set against the
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > shows the bench no hint of which set is which
fault removed: TESTS PASS

## F10-concept-contract-not-run
file: packages/marketing/src/marketing/services/council-concepts.ts
planted:     checkConceptBreadth(l, [], ctx);
 -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the concept contract on the five > refuses five that share a headline, a message or too few statements
fault removed: TESTS PASS

## F11-one-vendor-allowed
file: packages/marketing/src/marketing/services/council-run.ts
planted:   if (new Set(left.map((s) => s.vendor)).size
    < MARKETING_COUNCIL_ ->   if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > who sits > refuses three members of one vendor
fault removed: TESTS PASS

## F13-core-hash-not-required
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (note.core !== coreId(i)) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a member that does not carry the core hash
fault removed: TESTS PASS

## F14-pack-read-not-required
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (!files.some((f) => f.startsWith(`${MARKETING_COUNCIL_PACK}/`))) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a pack-reading member that read no website guide
fault removed: TESTS PASS

## F32-part-read-of-the-core-allowed
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (lacks.length > 0) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a pack-reading member that read only part of the core
fault removed: TESTS PASS

## F15-record-accepts-seat-without-core
file: packages/contract/src/marketing-council.ts
planted: if (s.core?.hash !== r.coreHash) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
fault removed: TESTS PASS

## F16-record-accepts-no-guide-read
file: packages/contract/src/marketing-council.ts
planted: } else if (s.core.readsPacks && !s.core.filesRead.some((f) => -> } else if (false && !s.core.filesRead.so
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
fault removed: TESTS PASS

## F17-core-hash-not-checked
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (!coreHolds(input.core)) stop( -> if (false) stop(
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > refuses a core whose hash is not the hash of its text
fault removed: TESTS PASS

## F18-unknown-cite-allowed
file: packages/marketing/src/marketing/services/council-gates.ts
planted: if (!i.core.ruleIds.includes(c)) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > drops a draft that cites an item the core does not hold
fault removed: TESTS PASS

## F19-core-left-out-of-the-prompt
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: item ids are cited", i.core.text), -> item ids are cited", ""),
with the fault: TESTS FAIL
Tests  2 failed | 70 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the website knowledge core > sends every member the core in its prompt
FAIL  tests/marketing/council.test.ts > the website knowledge core > tells a pack-reading member where to read the core, not the text
fault removed: TESTS PASS

## F20-cheap-seat-on-a-client-job
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (CLIENT_JOB.test(input.job) && cheap.length > 0) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > who sits > refuses a cheap seat on a client job, and says which
fault removed: TESTS PASS

## F21-draft-may-drop-the-brand
file: packages/marketing/src/marketing/services/council-gates.ts
planted: const out: string[] = marketingConceptBrandProblems( -> const out: string[] = [].concat(
with the fault: TESTS FAIL
Tests  44 failed | 28 passed (72)
⎯⎯⎯⎯⎯⎯ Failed Tests 44 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > returns five, with who drafted and who backed each
FAIL  tests/marketing/council.test.ts > the council's happy path > passes the concept contract's breadth gates
FAIL  tests/marketing/council.test.ts > the council's happy path > shows reviewers no drafter and no draft id
FAIL  tests/marketing/council.test.ts > the council's happy path > shows the bench no hint of which set is which
FAIL  tests/marketing/council.test.ts > the time limit > cannot be set above five minutes
FAIL  tests/marketing/council.test.ts > the time limit > marks a run inside two minutes as within the target
FAIL  tests/marketing/council.test.ts > who sits > does not take gemini-4-carbon for a cheap seat
FAIL  tests/marketing/council.test.ts > who sits > lets an internal job sit a cheap model, and a client job a strong one
FAIL  tests/marketing/council.test.ts > who sits > records a member that failed, and refuses below three
FAIL  tests/marketing/council.test.ts > who sits > records an answer that is not the asked shape
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > drops a draft whose headline says AI, with the reason
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > does not count a drafter's back of its own draft
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > never picks two drafts with one headline
FAIL  tests/marketing/council.test.ts > the gates on a draft and on the five > refuses a draft naming a screen that was not given
FAIL  tests/marketing/council.test.ts > the blind bench > refuses a set that loses to the owner's five
FAIL  tests/marketing/council.test.ts > the blind bench > accepts a tie
FAIL  tests/marketing/council.test.ts > the blind bench > shows the sets in the order chance gives, either way
FAIL  tests/marketing/council.test.ts > the record > adds up each member's cost
FAIL  tests/marketing/council.test.ts > the concept contract on the five > refuses five that share a headline, a message or too few statements
FAIL  tests/marketing/council.test.ts > the website knowledge core > records the core hash of every member, and what each cited
FAIL  tests/marketing/council.test.ts > the website knowledge core > sends every member the core in its prompt
FAIL  tests/marketing/council.test.ts > the website knowledge core > accepts a pack-reading member that read every whole file of the core
FAIL  tests/marketing/council.test.ts > the website knowledge core > tells a pack-reading member where to read the core, not the text
FAIL  tests/marketing/council.test.ts > the website knowledge core > drops a draft that cites an item the core does not hold
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > is the body the order's gates accept
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > names the five as the written concepts are named
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > says another model of the same vendor when only two vendors sit
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > refuses to make a record from a refused council
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > is in every member's packet
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > drops a draft that replaces the logo or loses a brand colour
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > refuses five where one drops the logo or a colour
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > picks five with five different statements
FAIL  tests/marketing/council.test.ts > the judge of distinctness > clears the five and records its verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > sees the five without who drafted them
FAIL  tests/marketing/council.test.ts > the judge of distinctness > drops the lower ranked of a named pair and takes the five again
FAIL  tests/marketing/council.test.ts > the judge of distinctness > refuses a five where the judge still names a pair
FAIL  tests/marketing/council.test.ts > the judge of distinctness > refuses when the judge gives no verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > is never accepted by the record unless the last round was clean
FAIL  tests/marketing/council.test.ts > an answer with a key more than asked > is read: the keys asked for count, the rest are set aside
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > lists a member's screens per concept, and the ids it may cite
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > drops a draft that shows a screen dealt to another concept
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > tells each member its own statements, and only those
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > drops a draft that is not on its given statement
fault removed: TESTS PASS

## F22-five-may-drop-the-brand
file: packages/marketing/src/marketing/services/council-concepts.ts
planted: marketingConceptBrandProblems({ id: `council-${i + 1}`, -> (() => [])({ id: `council-${i + 1}`,
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > refuses five where one drops the logo or a colour
fault removed: TESTS PASS

## F23-unconfirmed-brand-allowed
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (bad.length > 0 || kept === null) { -> if (kept === null) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > refuses a brand the client has not confirmed
fault removed: TESTS PASS

## F24-refused-council-is-recorded
file: tools/lib/visual-flow-council.mjs
planted: if (run.status !== 'accepted') { -> if (false) {
with the fault: TESTS FAIL
not ok 2 - a refused council records nothing and sets a failing exit
code: 'ERR_TEST_FAILURE'
not ok 5 - the brand of the intake reaches the council: a member that drops the logo is refused
code: 'ERR_TEST_FAILURE'
# pass 4
# fail 2
fault removed: TESTS PASS

## F25-record-skips-the-flow-gates
file: tools/lib/visual-flow-council.mjs
planted: if (bad.length > 0) return fail(bad);
  order.records.push -> order.records.push
with the fault: TESTS FAIL
not ok 6 - an accepted run is still refused by the flow's own gates
# pass 5
# fail 1
fault removed: TESTS PASS

## F26-council-may-run-twice
file: tools/lib/visual-flow-council.mjs
planted: if (order.records.some((r) => r.artifact === 'council-record')) { -> if (false) {
with the fault: TESTS FAIL
not ok 4 - a client job without a job number, or twice, is refused
# pass 5
# fail 1
fault removed: TESTS PASS

## F27-a-website-role-without-the-guide
file: tools/build-agents.mjs
planted: 'project-manager', 'quality-reviewer', 'seo-specialist']; -> 'project-manager', 'quality-reviewer'];
with the fault: TESTS FAIL
not ok 1 - the roles on the website path are the owner's fifteen
# pass 2
# fail 1
fault removed: TESTS PASS

## F28-refused-council-filed-on-the-host
file: packages/marketing/src/marketing/services/council-step.ts
planted: if (run.status !== "accepted") { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 2 passed (3)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-step.test.ts > the council step on the host > files nothing for a refused council
fault removed: TESTS PASS

## F29-council-may-run-twice-on-the-host
file: packages/marketing/src/marketing/services/council-step.ts
planted: if (had.records.length > 0) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 2 passed (3)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-step.test.ts > the council step on the host > files the council-record of an accepted run, once
fault removed: TESTS PASS

## F30-input-of-another-job-accepted
file: packages/marketing/src/marketing/services/council-step.ts
planted: if (i.input.job !== i.jobNumber) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 2 passed (3)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-step.test.ts > the council step on the host > refuses an input made for another job
fault removed: TESTS PASS

## F31-a-cheap-seat-in-the-product-list
file: packages/runner/src/council-members.ts
planted: model: "claude-sonnet-5-5" -> model: "claude-haiku-5-5"
with the fault: TESTS FAIL
Tests  no tests
FAIL  tests/council-members.test.ts [ tests/council-members.test.ts ]
fault removed: TESTS PASS

## F33-two-concepts-may-share-a-statement
file: packages/marketing/src/marketing/services/council-gates.ts
planted: || c.statement === d.statement -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > takes one of two that share only a statement
fault removed: TESTS PASS

## F34-near-identical-beliefs-allowed
file: packages/marketing/src/marketing/services/council-gates.ts
planted: || similar(c.leadBelief, d.leadBelief) -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > takes one of two that share only a near-identical belief
fault removed: TESTS PASS

## F35-fewer-than-five-statements-allowed
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (input.statements.length < MARKETING_COUNCIL_PICKS) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > refuses a council whose drafts carry fewer than five statements
fault removed: TESTS PASS

## F36-a-named-pair-is-not-dropped
file: packages/marketing/src/marketing/services/council-run.ts
planted: said.pairs.forEach(([, b]) => banned.add(ids[b] as string)); -> 
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the judge of distinctness > drops the lower ranked of a named pair and takes the five again
fault removed: TESTS PASS

## F37-the-judge-is-ignored
file: packages/marketing/src/marketing/services/council-run.ts
planted: if (said.pairs.length === 0) return five; -> return five;
with the fault: TESTS FAIL
Tests  2 failed | 70 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the judge of distinctness > drops the lower ranked of a named pair and takes the five again
FAIL  tests/marketing/council.test.ts > the judge of distinctness > refuses a five where the judge still names a pair
fault removed: TESTS PASS

## F38-record-accepts-an-uncleared-five
file: packages/contract/src/marketing-council.ts
planted: if (r.distinct?.rounds.at(-1)?.pairs.length !== 0) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the judge of distinctness > is never accepted by the record unless the last round was clean
fault removed: TESTS PASS

## F39-an-extra-key-refuses-a-review
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: const Backs = z.object({ backs: -> const Backs = z.strictObject({ backs:
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > an answer with a key more than asked > is read: the keys asked for count, the rest are set aside
fault removed: TESTS PASS

## F40-a-draft-off-its-given-statement-is-kept
file: packages/marketing/src/marketing/services/council-run.ts
planted: ...(c.statement === given -> ...(true || c.statement === given
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > drops a draft that is not on its given statement
fault removed: TESTS PASS

## F41-one-statement-dealt-to-two-slots
file: packages/marketing/src/marketing/services/council-assign.ts
planted: .slice(0, need); -> .map(() => "S1").slice(0, need);
with the fault: TESTS FAIL
Tests  25 failed | 47 passed (72)
⎯⎯⎯⎯⎯⎯ Failed Tests 25 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > returns five, with who drafted and who backed each
FAIL  tests/marketing/council.test.ts > the council's happy path > passes the concept contract's breadth gates
FAIL  tests/marketing/council.test.ts > the council's happy path > shows the bench no hint of which set is which
FAIL  tests/marketing/council.test.ts > who sits > does not take gemini-4-carbon for a cheap seat
FAIL  tests/marketing/council.test.ts > who sits > lets an internal job sit a cheap model, and a client job a strong one
FAIL  tests/marketing/council.test.ts > the blind bench > refuses a set that loses to the owner's five
FAIL  tests/marketing/council.test.ts > the blind bench > accepts a tie
FAIL  tests/marketing/council.test.ts > the blind bench > shows the sets in the order chance gives, either way
FAIL  tests/marketing/council.test.ts > the record > adds up each member's cost
FAIL  tests/marketing/council.test.ts > the concept contract on the five > refuses five that share a headline, a message or too few statements
FAIL  tests/marketing/council.test.ts > the website knowledge core > accepts a pack-reading member that read every whole file of the core
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > is the body the order's gates accept
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > names the five as the written concepts are named
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > says another model of the same vendor when only two vendors sit
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > refuses five where one drops the logo or a colour
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > picks five with five different statements
FAIL  tests/marketing/council.test.ts > the judge of distinctness > clears the five and records its verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > sees the five without who drafted them
FAIL  tests/marketing/council.test.ts > the judge of distinctness > drops the lower ranked of a named pair and takes the five again
FAIL  tests/marketing/council.test.ts > the judge of distinctness > refuses when the judge gives no verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > is never accepted by the record unless the last round was clean
FAIL  tests/marketing/council.test.ts > an answer with a key more than asked > is read: the keys asked for count, the rest are set aside
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > deals six different statements to six slots
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > tells each member its own statements, and only those
fault removed: TESTS PASS

## F42-a-draft-may-show-another-slots-screen
file: packages/marketing/src/marketing/services/council-run.ts
planted: const off = own.length === 0 ? [] : -> const off = true ? [] :
with the fault: TESTS FAIL
Tests  1 failed | 71 passed (72)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > drops a draft that shows a screen dealt to another concept
fault removed: TESTS PASS

## F43-one-screen-dealt-to-two-slots
file: packages/marketing/src/marketing/services/council-assign.ts
planted: pool.slice((n * perMember + k) * each, -> pool.slice(0 * each,
with the fault: TESTS FAIL
Tests  24 failed | 48 passed (72)
⎯⎯⎯⎯⎯⎯ Failed Tests 24 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council.test.ts > the council's happy path > returns five, with who drafted and who backed each
FAIL  tests/marketing/council.test.ts > the council's happy path > passes the concept contract's breadth gates
FAIL  tests/marketing/council.test.ts > the council's happy path > shows the bench no hint of which set is which
FAIL  tests/marketing/council.test.ts > who sits > does not take gemini-4-carbon for a cheap seat
FAIL  tests/marketing/council.test.ts > who sits > lets an internal job sit a cheap model, and a client job a strong one
FAIL  tests/marketing/council.test.ts > the blind bench > refuses a set that loses to the owner's five
FAIL  tests/marketing/council.test.ts > the blind bench > accepts a tie
FAIL  tests/marketing/council.test.ts > the blind bench > shows the sets in the order chance gives, either way
FAIL  tests/marketing/council.test.ts > the record > adds up each member's cost
FAIL  tests/marketing/council.test.ts > the concept contract on the five > refuses five that share a headline, a message or too few statements
FAIL  tests/marketing/council.test.ts > the website knowledge core > accepts a pack-reading member that read every whole file of the core
FAIL  tests/marketing/council.test.ts > the website knowledge core > is never accepted by the record when a seat lacks the core
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > is the body the order's gates accept
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > names the five as the written concepts are named
FAIL  tests/marketing/council.test.ts > the council-record artifact of the order > says another model of the same vendor when only two vendors sit
FAIL  tests/marketing/council.test.ts > the brand of the signed intake (LEDGER 4lu) > refuses five where one drops the logo or a colour
FAIL  tests/marketing/council.test.ts > five totally different concepts (the owner's rule) > picks five with five different statements
FAIL  tests/marketing/council.test.ts > the judge of distinctness > clears the five and records its verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > sees the five without who drafted them
FAIL  tests/marketing/council.test.ts > the judge of distinctness > drops the lower ranked of a named pair and takes the five again
FAIL  tests/marketing/council.test.ts > the judge of distinctness > refuses when the judge gives no verdict
FAIL  tests/marketing/council.test.ts > the judge of distinctness > is never accepted by the record unless the last round was clean
FAIL  tests/marketing/council.test.ts > an answer with a key more than asked > is read: the keys asked for count, the rest are set aside
FAIL  tests/marketing/council.test.ts > each draft slot has its own statement > deals every slot its own screens, none to two slots
fault removed: TESTS PASS
