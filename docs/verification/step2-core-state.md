# Step 2, the core branch: state for whoever takes it on

Branch `claude/w-closed-loop`. Written 27 December 2026 by the core
worker. Only what is pushed counts: nothing here depends on a session.

## Head

- Z2 = `0ba5f9887d` (last commit without `[skip ci]`; meant for the
  pull request to `main`). This file is one commit above it.
- V = `9b0640b4b6` is the base of the list below. GitHub's run on V was
  77 of 78 green (one job never ran: GitHub's own checkout hung).

## Since V, commit by commit

`2d21cde391` a reel's still whose answer was lost: held for good.
- `tools/lib/social-order-vet.mjs` (`stillOf`, the plate),
  `social-order-script.mjs`, `social-order-making.mjs`,
  `paid-film-parts.mjs` (a go-on frees the still's lost send).
- Proof: `tools/social-lost-still.test.mjs` (6 tests, kit
  `tools/lib/lost-still-kit.mjs`). 2 red without the mend.
- `cd25536aa3` merges the lead's records and lists the kit in
  `tools/rules-u11.test.mjs`.

`26d2899fbf` a build comparison given up was never compared again
(build-match filed no row; bar-compare's go-on compared nothing).
- `tools/lib/compare-held.mjs` (new), `build-match-step.mjs`,
  `sector-bar-step.mjs`.
- Proof: `tools/compare-held.test.mjs`, one test added in
  `sector-bar-step.test.mjs`. 6 red without. One old bar test changed:
  the third failure now files the row at once.

`ec167fe44f` proof only, no mend: the runner bounds every paid step.
- `packages/worker-service/tests/paid-step-fails.test.ts`, 14/14: each
  of the 13 `PAID_STEPS` asked 6 times in ten days, one team item.

`275d00a479` test pictures random on every run (ffmpeg `gradients`
without `c0`/`c1`, `anoisesrc` without a seed).
- `packages/ig-study/tests/fixture.ts` (+ `fixture.test.ts`),
  `social-chain/tests/media.ts`, `edit/tests/concat-gap.test.ts`,
  `loudnorm.test.ts`. The old red came and went; not reproduced here.

`22babf55bf` `docs/rules-register/files.json` regenerated.

`8e50f865f0` guards: `tools/silent-row-clock.test.mjs` now sees
`rowOn`; `dropCompare` renamed `endCompare` (option-keep).

`34f6518b3b` a producer's sentence asked three times, then never again.
- `tools/lib/site-used-asks.mjs` (new), `site-used.mjs`. A silence uses
  up no asking and holds on a clocked row; a release asks anew.
- Proof: `tools/site-used-asks.test.mjs`, 3 tests, all red without
  (after a go-on 3 asks, 6 expected).
- Same commit: `social-order-vet.mjs` reads the kept still with
  `keptBytes` (unreadable is thrown, never bought again). Guard
  `kept-paid-guard` was red; no test of its own for the unreadable case.

`ce8f7cfa9f`, `1b19463ad7`, `0ba5f9887d` the lists the guards read:
`org/talk-channels.json`, `tools/flag-loops.json`,
`words-whole-tools.json`, `order-callers.list.mjs`,
`fixtures/kept-reads.json`, `docs/rules-register/lines.json`.

## Run on Z2

| What | Command | Result |
|---|---|---|
| Checks | `npm run check:a` | rc 0 |
| Generated | `npm run gen:check`, `npm run defined` | rc 0 |
| Text | `npm run gen:text` | current, tree clean |
| Parts walk | `tools/paid-parts-walk.test.mjs` alone | 3/3 |
| Guards | the list below, `--test-concurrency=5` | 4509/4512 |

The guard run was of 502 files, one commit before Z2. Its two reds:
`kept-bought-guard` (list entry, fixed in Z2) and `entry-point-form`
(it reads `tools/` while `endless-loops` makes and removes a temporary
folder there). Both rerun together after the fix: 4/4.

## Run on an earlier head only

- `pnpm -r --no-bail typecheck`: on `cd25536aa3`, 0 errors.
- Web build (`cd apps/web && npm run build`): on `9b0640b4b6`, rc 0.
- Package suites (`npx vitest run` in each), on `9b0640b4b6`:
  worker-service 2037 passed, 2 skipped; marketing 4928; contract 3815;
  engine 3039. Web suite: not completed here (50 minute cap).
- Social 40-day walk, cases lost1-3: PASS on the mend of `2d21cde391`.
- Social rig, cases clean, picture, lost: 9 of 9 rows ok on
  `cd25536aa3`.

## NOT run on Z2

- The whole tools suite (started twice, stopped before a part ended).
  On `9b0640b4b6` parts 1 and 2 of 8 passed (1713 and 1958 tests).
- Kill walks, journeys, e2e, package suites, types, web build. GitHub's
  check and the lead's host-prod run cover these; read their results.

## How to run

A tools test (no model, no paid call):

```
ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1 \
  node tools/tmp.mjs --tsx node --test <files>
```

The source-reading tests, to run before every push (about 470 files,
about 25 minutes here):

```
ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1 \
node tools/tmp.mjs --tsx node --test --test-concurrency=5 $( {
grep -lE "readdirSync\(|readFileSync\(new URL|treeOf|sources\(" \
  tools/*.test.mjs
grep -lE "talk-guard|\.list\.mjs|fixtures/[a-z-]+\.json" \
  tools/*.test.mjs
ls tools/{rules,ledger,done-gate,pool-map,pool-audit}*.test.mjs
ls tools/{words-whole,regen-text,option-keep}*.test.mjs
ls tools/{talk-channels,endless-loops,release-roads}*.test.mjs
} 2>/dev/null | grep -vE "(^|[/-])kill(ed)?[-.]" \
  | grep -vE "^tools/paid-(yes|walk|parts-walk)" | sort -u )
```

Then `npm run gen:text` twice, `npm run check:a`,
`npm run gen:check`.

The whole suite in parts: `node tools/test-leg.mjs <i>/<n> --list`
(`--kills` for the kill walks; they take about 6 hours one at a time).

Walks and rigs are on branch `claude/w-prove` (`tools/lead/proof/`,
read its `RUN.md`), not on this branch. Run from the tree under proof:

```
node <w-prove>/tools/lead/proof/social-forty.mjs
node <w-prove>/tools/lead/proof/rigs.mjs social|website|media
```

`CASES=... CLOSES=...` narrow a rig; a narrowed rig's footer counts the
cases not asked as failed.

## Traps

- `compare-held.mjs` holds the rule for BOTH comparisons; change it in
  one place. Its counter is on the order (`buildMatchTries`,
  `barTries`); `site-used-asks.mjs` keeps its own in the order's
  `used-cache` files. Do not merge or copy them.
- `stillOf` (`social-order-vet.mjs`) is the one road to a film's still,
  for `makeVideo` and for every remake.
- `paid-film-parts.mjs` knows a film's still by the paid record's
  `:<piece> cover:9:16:`; a change of that name breaks the go-on.
- A new test file or list entry needs `npm run gen:text`, else
  `regen-text` is red. A moved line in `org/*.json` needs
  `node tools/rules-register.mjs build` too.
- A new kit in `tools/lib` must be listed for `endless-loops`,
  `words-whole-tools`, `talk-channels`, `rules-u11` and others.
- Tools tests rewrite tracked files (`jobs/`, `spend/`,
  `org/monitor/`): restore them, never commit them. A walk on the real
  picture door files lift records under
  `jobs/mubinflow-social-1/lifts/`; the lost-still kit removes its own.
- `generated` files are rebuilt (`bash tools/lead/regen.sh`), never
  merged by hand.

## Counters kept around an ask (read by code)

| Where | Counter | Set back by a release or go-on |
|---|---|---|
| `site-used-asks` | asked | was no; mended |
| build and bar comparison | tries | yes; mended |
| `change-round` | makes | yes |
| card pictures and previews | tries | yes |
| `gen-loop-make` | n, cuts | yes |
| generated film takes | n, sent, cuts | yes |
| people casting | takes | yes |
| paid door | failed, cuts, sends | yes |
| `unread-ask` | asks | yes (one ask) |
| page review "met" | times | yes |
| silent judge | refused | yes |
| lift ask on a talk | asked | yes, not tested by me |
| `comment-take` | tries | NO; left for later |

## Open

- `tools/lib/comment-take.mjs:151`: after three failed readings a client
  comment is read again only if a ruling is owed. Left for later.
- `tools/lib/flow-map-reqs.mjs:241` and `:247`,
  `tools/lib/flow-graph-spec.mjs:78`: the flow chart still names
  `hosting-connect`, `step:connection` and `host-verify` code the app
  does not call.
- Page review and the contact check keep no count of their own; the
  runner bounds them (6 asks), by the test of `ec167fe44f`.
- 40-day social walk: a lost send also holds the next video piece, so
  two go-ons for one cause.
- The four weekly search notes have no gated Arabic (group
  `search-weekly`): served in English.
