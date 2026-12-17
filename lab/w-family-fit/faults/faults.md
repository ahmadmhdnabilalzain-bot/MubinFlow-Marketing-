## F1-s1-may-name-one-product
file: packages/marketing/src/marketing/services/council-family.ts
planted:   if (missing.length > 0) { ->   if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a statement set that knows the family > refuses S1 that names one product while the brief lists several
fault removed: TESTS PASS

## F2-live-product-without-statement-allowed
file: packages/marketing/src/marketing/services/council-family.ts
planted:     if (!own) out.push( ->     if (false) out.push(
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a statement set that knows the family > refuses a live product with no statement of its own
fault removed: TESTS PASS

## F3-live-product-without-screens-allowed
file: packages/marketing/src/marketing/services/council-family.ts
planted: live(f).filter((p) => !owned(p)) -> []
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > screens of every live product > refuses a family brief where a live product has none
fault removed: TESTS PASS

## F4-out-of-scope-concept-kept
file: packages/marketing/src/marketing/services/council-run.ts
planted:     off.forEach((x) => banned.add(x.pick));
 -> 
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > the council checks scope > drops a one-product concept on a family brief and retakes the five
fault removed: TESTS PASS

## F5-scope-not-asked-of-a-family
file: packages/marketing/src/marketing/services/council-run.ts
planted: const kin = isFamily(i) ? i.family : undefined; -> const kin = undefined;
with the fault: TESTS FAIL
Tests  4 failed | 18 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > the council checks scope > drops a one-product concept on a family brief and retakes the five
FAIL  tests/marketing/council-family.test.ts > the council checks scope > refuses when a one-product concept stays after three rounds
FAIL  tests/marketing/council-family.test.ts > the council checks scope > refuses a judge that gives no verdict for some concept
FAIL  tests/marketing/council-family.test.ts > the council checks scope > is never accepted by the record with a concept out of scope
fault removed: TESTS PASS

## F6-record-accepts-concept-out-of-scope
file: packages/contract/src/marketing-council.ts
planted: if (r.distinct?.rounds.at(-1)?.scope?.some((s) => !s.holds)) { -> if (false) {
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > the council checks scope > is never accepted by the record with a concept out of scope
fault removed: TESTS PASS

## F7-single-product-brief-treated-as-family
file: packages/marketing/src/marketing/services/council-family.ts
planted: p.live).length ?? 0) > 1; -> p.live).length ?? 0) > 0;
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a statement set that knows the family > is not asked of a single-product brief
fault removed: TESTS PASS

## F8-statement-may-quote-old-site
file: packages/marketing/src/marketing/services/council-run.ts
planted: ...reworkStatementProblems(input), -> 
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > refuses a statement that quotes the old copy
fault removed: TESTS PASS

## F9-concept-may-quote-old-site
file: packages/marketing/src/marketing/services/council-gates.ts
planted: , ...reworkDraftProblems(d, i)); -> );
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > drops a concept whose headline quotes the old copy
fault removed: TESTS PASS

## F10-packet-may-carry-the-study
file: packages/marketing/src/marketing/services/council-run.ts
planted:       ...reworkPacketProblems(input)]; ->     ];
with the fault: TESTS FAIL
Tests  2 failed | 20 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > refuses a packet that carries the study of the current site
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > refuses a brief that carries the current website sections
fault removed: TESTS PASS

## F11-study-sent-to-members-on-a-rework
file: packages/marketing/src/marketing/services/council-prompts.ts
planted: i.rework !== undefined
 -> false

with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > does not send the old site's words to any member
fault removed: TESTS PASS

## F12-five-word-run-not-seen
file: packages/marketing/src/marketing/services/council-family.ts
planted:     if (runs.has(run)) return run; -> 
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > finds a whole short sentence or a five-word run
fault removed: TESTS PASS

## F18-fact-names-counted-as-quotes
file: packages/marketing/src/marketing/services/council-family.ts
planted: const k = keep.map(norm).sort( -> const k = [].map(norm).sort(
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > a rework reads the current site for facts only > does not call a product name or the company a quote
fault removed: TESTS PASS

## F19-members-not-told-the-page-is-the-family
file: packages/marketing/src/marketing/services/council-prompts.ts
planted:     + `\n${FAMILY_RULE}`)]), ->     )]),
with the fault: TESTS FAIL
Tests  1 failed | 21 passed (22)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/council-family.test.ts > the council checks scope > tells every member the page is the whole family's
fault removed: TESTS PASS

## F13-flow-sets-no-family
file: tools/lib/visual-flow-council.mjs
planted: ...(products.length > 1 ? { -> ...(false ? {
with the fault: TESTS FAIL
not ok 1 - the input carries the strategist statements and the family
code: 'ERR_TEST_FAILURE'
not ok 5 - S1 that names one product is refused before any member sits
not ok 6 - a family brief with a live product without screens is refused
# pass 6
# fail 3
fault removed: TESTS PASS

## F14-flow-sets-no-rework
file: tools/lib/visual-flow-council.mjs
planted: const rework = order.scenario !== 'upgrade' && -> const rework = false &&
with the fault: TESTS FAIL
not ok 3 - a rework drops the current website sections and the study
not ok 7 - a statement that quotes the old site is refused on a rework
not ok 8 - a rework with no old copy named is refused
# pass 6
# fail 3
fault removed: TESTS PASS

## F15-flow-keeps-current-website-sections
file: tools/lib/visual-flow-council.mjs
planted: const brief = scope.rework ? withoutOldSite(raw) : raw; -> const brief = raw;
with the fault: TESTS FAIL
not ok 3 - a rework drops the current website sections and the study
# pass 8
# fail 1
fault removed: TESTS PASS

## F16-flow-runs-a-rework-without-old-copy
file: tools/lib/visual-flow-council.mjs
planted: if (input.rework?.oldCopy.length === 0) -> if (false)
with the fault: TESTS FAIL
not ok 8 - a rework with no old copy named is refused
# pass 8
# fail 1
fault removed: TESTS PASS

## F17-flow-ignores-the-strategist-statements
file: tools/lib/visual-flow-council.mjs
planted: said.length >= 5 ? said : -> false ? said :
with the fault: TESTS FAIL
not ok 1 - the input carries the strategist statements and the family
not ok 5 - S1 that names one product is refused before any member sits
not ok 6 - a family brief with a live product without screens is refused
not ok 7 - a statement that quotes the old site is refused on a rework
# pass 5
# fail 4
fault removed: TESTS PASS
