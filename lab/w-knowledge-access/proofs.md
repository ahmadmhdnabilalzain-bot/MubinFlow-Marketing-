# Planted faults (16 Dec 2026)

Each fault was put in a committed file, the named test run and
seen to fail, then the file restored (git checkout) and the
tests seen to pass again (the full runs are below this list).
(The `exit: 0` after the last fault is the exit of `tail`, not
of the check, which printed its failure.)

## FAULT: contract refuses an internal job number
file: packages/contract/src/marketing-product-agent.ts
change: replace [z.string().regex(/^INT-[a-z0-9][a-z0-9-]{0,59}$/)] with [z.string().regex(/^NEVER-$/)]
```
     × takes a client job, an internal job, or none 11ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing-task-job.test.ts > a task's job number > takes a client job, an internal job, or none
AssertionError: expected false to be true // Object.is equality
      Tests  1 failed | 1 passed (2)
```
restored: packages/contract/src/marketing-product-agent.ts

## FAULT: the prompt keeps the long owner rules
file: packages/runner/src/prompt.ts
change: replace [["Hard rules", 2],] with [["Hard rules", 2], ["Owner rules", 2],]
```
     × keeps account-manager under the ceiling and 4x under the old one 113ms
     × keeps arabic-editor under the ceiling and 4x under the old one 61ms
     × keeps business-kit-designer under the ceiling and 4x under the old one 63ms
     × keeps client-onboarding under the ceiling and 4x under the old one 60ms
     × keeps colourist under the ceiling and 4x under the old one 60ms
     × keeps community-manager under the ceiling and 4x under the old one 63ms
     × keeps compositor under the ceiling and 4x under the old one 67ms
     × keeps copywriter under the ceiling and 4x under the old one 58ms
```
restored: packages/runner/src/prompt.ts

## FAULT: knowledge_search is left out of the tool list
file: packages/runner/src/tools.ts
change: replace [n === "knowledge_search" || a.builtIn.includes(n))] with [a.builtIn.includes(n))]
```
     × is a tool of account-manager whatever its file lists 114ms
     × is a tool of arabic-editor whatever its file lists 58ms
     × is a tool of business-kit-designer whatever its file lists 49ms
     × is a tool of client-onboarding whatever its file lists 64ms
     × is a tool of colourist whatever its file lists 55ms
     × is a tool of community-manager whatever its file lists 56ms
     × is a tool of compositor whatever its file lists 67ms
     × is a tool of copywriter whatever its file lists 54ms
```
restored: packages/runner/src/tools.ts

## FAULT: the runner stops checking the file hash against the index
file: packages/runner/src/knowledge.ts
change: replace [if (hashOf(text) !== entry.hash) {] with [if (false as boolean) {]
```
     × refuses a file that changed since the index was written 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/knowledge.test.ts > the index follows the files > refuses a file that changed since the index was written
AssertionError: expected function to throw an error, but it didn't
      Tests  1 failed | 2 passed | 83 skipped (86)
```
restored: packages/runner/src/knowledge.ts

## FAULT: the preload picks no rule section
file: packages/runner/src/preload.ts
change: replace [const ruleLike = (s: Section): boolean => !s.path.startsWith("my-role/")] with [const ruleLike = (s: Section): boolean => false && !s.path.startsWith("my-role/")]
```
     × gives client-brief's producer rules labelled by file 387ms
     × gives assessment-website's producer rules labelled by file 682ms
     × gives research-dossier's producer rules labelled by file 425ms
     × gives marketing-strategy's producer rules labelled by file 430ms
     × gives brand-guidelines's producer rules labelled by file 644ms
     × gives creative-direction's producer rules labelled by file 646ms
     × gives website-brief's producer rules labelled by file 341ms
     × gives website-concept's producer rules labelled by file 673ms
```
restored: packages/runner/src/preload.ts

## FAULT: the budget never stops a run
file: packages/runner/src/budget.ts
change: replace [return this.spentMicros() + this.nextMicros() > this.limits.maxCostMicros;] with [return false;]
```
     × says a turn would pass the limit before it is paid for 5ms
     × does not start a run whose first turn would pass the limit 681ms
     × stops between turns when the next one would pass the limit 547ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/budget.test.ts > the cost estimate > says a turn would pass the limit before it is paid for
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/budget.test.ts > a run past its limit is stopped before the turn > does not start a run whose first turn would pass the limit
AssertionError: expected [ { …(9) } ] to have a length of +0 but got 1
```
restored: packages/runner/src/budget.ts

## FAULT: the generator writes no knowledge index
file: tools/build-agents.mjs
change: replace [Object.assign(out, indexFiles(root, packsHeld(out), out));] with []
```
not ok 16 - the knowledge index follows the pack files (LEDGER 4lp)
  name: 'AssertionError'
not ok 18 - the files in the repository are up to date with the data
  name: 'AssertionError'
# pass 52
# fail 2
```
restored: tools/build-agents.mjs


## FAULT: the search ignores synonyms
file: tools/lib/knowledge-search.mjs
change: replace [for (const group of SYNONYMS) {] with [for (const group of []) {]
```
not ok 2 - the query carries synonyms at half weight
  name: 'AssertionError'
not ok 6 - a question in other words finds the section (the aim of 4lp)
  name: 'AssertionError'
# pass 7
# fail 2
```
restored: tools/lib/knowledge-search.mjs

## FAULT: the search ranks by text only (no heading or tag weight)
file: tools/lib/knowledge-search.mjs
change: replace [const WEIGHT = { heading: 3, tags: 2, path: 2 };] with [const WEIGHT = { heading: 0, tags: 0, path: 0 };]
```
not ok 7 - a heading and a tag count for more than the same word in text
  name: 'AssertionError'
# pass 8
# fail 1
```
restored: tools/lib/knowledge-search.mjs

## FAULT: a pack file is edited and the index is not regenerated
```
# appended a line to skills/project-manager/checklists/go-live.md
knowledge-index/project-manager.json is out of date
run: npm run gen
exit: 0
```
agent files are up to date
restored; check passes again

## Full runs after the last restore

- `pnpm -r typecheck`: exit 0.
- `node --test tools/*.test.mjs`: 1987 tests, 1987 pass.
- `npx vitest run`: packages/contract 143 files, 3483 tests pass;
  packages/runner 8 files, 138 pass, 1 skipped (as before);
  packages/host-prod 1 failure, `tests/picture.test.ts` ("film_finish
  export-picture"), with `source "scene": no file .../standin/scene.webm`:
  a media file this container lacks, in code this unit does not touch.
- `npm run -s gen:check`, `npm run -s check:a`,
  `node tools/check-lines.mjs`: pass.
