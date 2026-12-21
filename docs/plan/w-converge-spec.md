# W-CONVERGE: state and the spec of what is left

Branch `claude/w-converge` (from `origin/claude/w-own-site-3`), head
3b40c33f plus this file. Report: `docs/verification/w-converge.txt`.

## 1. Root cause, with evidence

1. The host's gates on a made document ran only after the agent's
   session ended (`judge` in `tools/lib/make-concept-run.mjs`). The
   agent could not run them on a draft, so it met each rule as a
   refusal. Evidence: `website-concept-refusal.txt` of attempt 11
   (19 reasons from 5 gates at once) and attempt 12 (2 reasons).
2. Inside one session `artifact_submit` told faults a part at a time:
   8 shape issues at most, then one check at a time. Evidence: the
   run log of attempt 11 holds 4 `artifact_submit` calls and of
   attempt 12 5 calls, each a 60 to 75 KB document sent again
   (`lab/w-converge/fixture/submissions/attempt-1*.jsonl`).
3. Gate rules were restated by hand in the task text and the
   reviewer was told no measured limit (am-17, 18, 19, 39 each
   patched one rule).

## 2. Built and pushed (do not redo)

- Gate list as data: `tools/lib/gate-rules.mjs`,
  `tools/lib/gate-rules-concept.mjs` (18 concept gates). Done.
- `make` runs the list: `tools/lib/concept-gates.mjs`,
  `tools/lib/visual-flow-make.mjs`. Done.
- Tool `artifact_check`: contract `marketing-tools.ts`; marketing
  `toolhost-docs-submit.ts`, `toolhost-submit-checks.ts`,
  `toolhost-shape.ts`; runner `tool-rules.ts`; `agents/*`. Done.
- The host gives its gates to the tool: `make-host.mjs` (`w.gates`,
  `stepGates`), `registerConceptGates`. Done.
- All faults in one pass: `marketingSubmitFaults`; shape faults up
  to 60. Done.
- Generated task text: `gateBrief` in `makerShared` and
  `reviewContext`; `CHECK_FIRST` in `make-text.mjs`. Done.
- Fixture replay of attempts 11 and 12:
  `tools/converge-replay.mjs`, `lab/w-converge/**`. Done: 57 of 57
  reasons told before any submission, 0 documents stored.
- Mistake entry am-40: `org/mistakes-of-agents.json`. Done.
- Tests: `tools/converge.test.mjs` (6) and the am-39 test (4) pass.

Checks at the last run: marketing vitest 2963 pass; runner 303 pass,
1 fail; contract 3799 pass, 1 fail; tsc clean in the three;
`check-lines` ok. `node --test tools/*.test.mjs` was last run whole
on a mid-work tree (6503 tests, 50 fail); the failures from this
change were then fixed and re-run file by file, but the whole suite
was NOT re-run to its end on the final tree. Run it first.

Red and not from this change: runner review ceiling (`web-developer
proposal-draft review` 33116 over 33000); contract `@zumadubai is in
no group`; tools: `owner-pick.mjs` exports unlisted (4nz), a
`preview.png` over 5 MB, `rules-4rb` "real concept set is refused",
`rules-u03` unassessed packs, film and render tests (environment).

## 3. Left to do, in this order

Rules for the worker: no gate is loosened, removed or skipped; lines
at most 80 characters; files under about 300 lines; no paid call;
prove each step on the fixture with `tools/converge-replay.mjs`.

### Step A. Full suite on the final tree

Run `node --test tools/*.test.mjs > out.txt 2>&1` and list every
`not ok`. Fix only those this branch caused (compare with the list
above); report the rest.

### Step B. A clean check is required before a for-review submit

Why: today the task only tells the agent to check first.

- `packages/marketing/src/marketing/services/toolhost-types.ts`:
  add to `MarketingReads`: `checked: Map<string, string>` (artifact
  to the hash of the last clean draft); set it in
  `marketingNewReads`.
- New `toolhost-doc-hash.ts`:
  `export function marketingDocHash(document: unknown): string`
  (sha256 of the JSON with keys sorted).
- `marketingToolDocCheck`: when `clean`, set
  `env.reads.checked.set(artifact, marketingDocHash(raw.document))`.
- `marketingSubmitFaults`: when `i.as === "for-review"`,
  `env.opts.stepGates` is set and the hash of `i.document` is not
  the stored one, add the fault
  `{ code: "not-ready", message: "run artifact_check on this exact
  document until it is clean, then submit it" }`.
  Only when `stepGates` is set, so stores with no host gates and
  every present package test behave as before.
- Tests, `packages/marketing/tests/marketing/services/
  doc-check.test.ts` (kit: `w1-kit.ts`):
  - "am-40: a for-review submit with no clean check is refused"
  - "am-40: the same document submits after a clean check"
  - "am-40: a document changed after its check is refused"
  - "am-40: with no step gates a submit needs no check"
  - "am-40: artifact_check stores nothing" (document count equal
    before and after).

### Step C. Field-level patch submit (4xx: resend only faults)

Why: every check and submit sends the whole document again.

- Contract `marketing-tools.ts`:
  ```ts
  export const MarketingArtifactPatchInput = z.strictObject({
    client,
    artifact: z.string().min(1).max(80),
    patches: z.array(z.strictObject({
      path: z.string().min(1).max(200),   // "landingConcepts.3.headline"
      value: z.unknown(),
    })).min(1).max(60),
    then: z.enum(["check", "submit"]),
    as: SubmitAs,
  });
  ```
  Tool `artifact_patch`, description at most 80 characters (the
  maker tool ceiling of 56000 bytes has about 300 bytes left;
  measure with `packages/runner/tests/tool-subsets.test.ts`).
- Draft kept for the run: `MarketingReads.draft: Map<string,
  unknown>`. `marketingToolDocCheck` and a refused
  `marketingToolSubmit` store `raw.document` there.
- New `toolhost-docs-patch.ts`:
  `export function marketingApplyPatches(doc: unknown, patches:
  { path: string; value: unknown }[]): { ok: true; doc: unknown }
  | { ok: false; message: string }` (dotted path, array index by
  number, refuses a path whose parent does not exist; pure), and
  `export async function marketingToolPatch(env, i)`: no draft is
  the refusal `not-read: check or submit the whole document
  once first`; else apply, store the new draft, and run
  `marketingToolDocCheck` (`then` check) or `marketingToolSubmit`
  (`then` submit) on it. The answer also carries
  `patched: string[]` (the paths).
- Register: `toolhost.ts` `TOOLS`, runner `RULES`
  (`artifact_patch: { kinds: MAKE }`), then `npm run gen:agents`,
  and add the name to the lists in
  `packages/contract/tests/marketing-tools.test.ts`,
  `packages/runner/tests/runner.test.ts` (count 43) and
  `tools/build-agents.test.mjs`.
- `tools/lib/gate-rules.mjs` `HEAD.maker`: add one sentence: after
  the first whole check, repair with `artifact_patch`, naming only
  the faulted paths.
- Tests, `doc-patch.test.ts`:
  - "4xx: a patch changes only the paths it names" (deep-equal of
    every other path)
  - "4xx: a patch with no draft is refused"
  - "4xx: a patch to a missing parent is refused, draft unchanged"
  - "4xx: patch then check tells the remaining faults"
  - "4xx: patch then submit files the patched document"
- Replay: in `tools/converge-replay.mjs` add
  `export async function replayPatch(fixture)`: check attempt 12's
  last submission, patch `landingConcepts.3.headline` and
  `.4.headline` with the kept concepts' own headlines, assert
  `clean` and report bytes sent (patch) against bytes of the whole
  document. Test in `tools/converge.test.mjs`:
  "4xx: attempt 12 is repaired by a two-field patch".

### Step D. The reviewer re-checks only patched fields

- `tools/lib/make-concept-run.mjs` `loop`: keep `c.before` (the
  body the last review read). New pure function in
  `tools/lib/make-concept-reviews.mjs`:
  `export function changedPaths(before, after): string[]`
  (dotted paths of differing leaves under `landingConcepts`, by
  concept id, not index).
- `reviewTask` (in `make-concept.mjs`) takes `changed: string[]`;
  on a later round (`earlier.length > 0`) with `changed` not empty
  it adds: "Only these fields changed since your last review:
  <paths>. Judge them, and whether each point you raised is
  answered. Raise nothing new on a field that did not change."
  The whole document is still sent (the reviewer needs the
  context); only the scope of the verdict narrows.
- Tests, `tools/review-scope.test.mjs`:
  - "4xx: changedPaths names each changed field by concept id"
  - "4xx: a later review is told the changed fields only"
  - "4xx: a first review is told none"

### Step E. Gate lists read from the order's brief

Why: `signed-facts`, `whole-offer`, `brief-coverage` and
`sector-pattern` already print their lists from the order
(`lists: (c) => ...`). Two are not yet printed.

- `gate-rules-concept.mjs`, gate `concept-set`: add
  `lists: (c) => ({ 'live products': suite.live, 'next': suite.next,
  'coming soon': suite.coming, 'coming count': suite.comingCount })`
  from `suiteRecordOf(c.order)` (read the record's real field names
  in `tools/lib/visual-flow-council.mjs` first).
- Gate `change-list`: `lists: (c) => ({ 'removed items':
  changeListOf(c.order, intakeOf(c.order)).filter((x) => x.mark
  === 'removed').map((x) => x.name) })` (check the mark's field
  name in `tools/lib/change-list.mjs`).
- Test in `tools/converge.test.mjs`:
  "am-40: every list a gate checks is printed from the order":
  for each gate with `lists`, every value of `lists({ order })` on
  the fixture order appears in `gateBrief` for maker and reviewer.

### Step F. Known gap in the CLI

`tools/concept-gates.mjs` builds the kept five without the wire's
directions, so it reports idea faults `make` does not. In
`conceptFaults`, read `docs/website-concept-wire.json` beside the
order when it exists and pass `applyDirections(set.five, wire)`
(as `tools/converge-replay.mjs` does). Test in
`tools/concept-gates.test.mjs` (or the file that tests the CLI):
"the CLI keeps the five as make keeps them".

### Step G. Close

Re-run the replay and file its output in
`lab/w-converge/replay.txt`; full suite; vitest and `tsc --noEmit`
in contract, marketing, runner; `node tools/check-lines.mjs`;
`npm run gen:agents`, `npm run gen:flow`,
`node tools/rules-register.mjs build`, `node tools/build-pool.mjs`;
update `docs/verification/w-converge.txt`. The live paid run of
the order stays with the lead.
