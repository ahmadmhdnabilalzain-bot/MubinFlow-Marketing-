# For the next lead, 2: how to run the proof again

No paid call and no model call is made by anything here. Before every run:

    export ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1,localhost

Never set a provider key. NEVER run
`packages/host-prod/tests/six-orders.test.ts` without commit 7eaf52c2: it
starts the real model.

## The machine

- 4 cores, 15 GB. At most two heavy runs at once: above a load of about 15
  tests fail by their time limit only.
- A cloud machine is taken away when nothing tracked runs on it. Start long
  runs as tracked background tasks, each under two hours; a plain `nohup`
  dies with the machine.
- A work tree is 2.5 GB, 5 GB after its tests. Rigs leave `/tmp/proof-*`.

## 1. The proof runner

It lives on `claude/w-prove` a15e6052e4. The lead's later mends of it are NOT
on that branch; they are `docs/verification/step2-proof/proof-tools.patch`:

    git worktree add --detach ../prove origin/claude/w-prove
    cd ../prove
    git apply <repo>/docs/verification/step2-proof/proof-tools.patch
    pnpm install --frozen-lockfile
    node tools/tmp.mjs --tsx node --test tools/prove.test.mjs   # 19 pass

What the patch mends: the website rig runs BOTH halves of the server (the
runner's steps and the worker's order net with the delay lines); its planted
fault is a failure, so "go-on" and "page answered" must deliver, "nobody"
must end held with one row and the client told; the social walk's words.

    node tools/lead/prove.mjs <hash> --jobs 2 --out <dir>
    node tools/lead/prove.mjs <hash> --jobs 2 --out <dir> --only a,b

About 127 parts. Table: `<dir>/table.md`. The same command goes on after a
stop. Never delete a work tree and use its `<dir>` again. The whole of it in
one go was never finished on this machine: run it in groups.

The parts GitHub does not run, always FIRST (seconds, two at a time):

| part | seconds |
|---|---|
| talk-table | 510 |
| proof-social-forty | 260 to 280 |
| proof-real-server | 680 |
| proof-rig-social | 1030 |
| proof-rig-media | 1580 to 1740 |
| proof-random-pauses | 1850 to 3110 |
| proof-website-order | 5430, longer under load |
| proof-rig-website | over 2 h whole: split it |

The website rig in pieces, on a throwaway tree (it edits the tree):

    CASES=builder CLOSES="goon none" bash tools/lead/proof/rigs/website.sh \
      <tree with node_modules>

CASES: none, builder, maker, judge. CLOSES: none (nobody answers), goon,
page; words apart by a blank. "Page" is
the row's own go-on button, not "Done": "Done" lets nothing go.

## 2. Types, build, the server's own tests

    pnpm install --frozen-lockfile
    pnpm -r --no-bail typecheck
    (cd apps/web && npm run build)
    (cd packages/host-prod && npx vitest run)

Run host-prod alone: beside other work a few of its tests time out.

## 3. Tests to run before ANY push to the whole check

`docs/verification/step2-core-state.md` on core has the list ("Push gate").
In short, on core (some of these files are not on the lead's branch): all
tests that read the source or a list, and the generated text twice:

    npm run gen:text && npm run gen:text && git status --short
    node tools/tmp.mjs --tsx node --test --test-concurrency=1 \
      tools/{silent-row-clock,option-keep,kept-paid-guard,order-callers}\
    .test.mjs tools/{endless-loops,words-whole,words-whole-tools}.test.mjs \
      tools/{talk-channels,talk-entries,talk-guard,release-roads}.test.mjs \
      tools/{pool-audit-door,door-split,regen-text}.test.mjs \
      tools/{rules-register-sweep,ledger-map}.test.mjs
    npm run check:a

## 4. GitHub's whole check

`check.yml` runs on a pull request, on a push to main, and by hand:

    gh api -X POST repos/<owner>/<repo>/actions/workflows/check.yml/dispatches \
      -f ref=claude/w-closed-loop

78 parts. A commit whose message has `[skip ci]` starts nothing. A newer push
to a pull request cancels the run before it.

## 5. The extra list for the final head

Beyond the parts above, by the lead, on the exact version:

- 23 agents and the eight old names: search and test.
- Every talk test (`tools/talk*`, `*held*`, `loop-*`, `pay-first`), silent
  ones with TALK_CLOCK=1. The old one-way road is refused.
- judge-walk: its waiting and unfed lists empty. work-returned: all acted.
  told-walk: release list empty. lift-walk alone: 5 of 5.
  lift-released-roads, paid-door-walk: green, list empty. talk-lifts: none
  unmarked. Every `paid-yes-*` test.
- Forty days: `git checkout f421deaf6b -- tools/forty-day`, then
  `MONTH=1 [SILENTAFTER=1] bash tools/forty-day/rig.sh <tree> <tag>`; also
  HELD=1, then FILMDAY=10 FILMNO=1, then CHANGEP2=1.
- A silent seat to the end, for website, logo, search, ads and social:
  `claude/w-proof-rigs` 5c4e1f6746, `claude/w-silent-social-rig`
  ace3ae3123, `claude/w-silent-rig` 1c73f71aba (search):
  `CLOSES=nobody,goon,page HOWS=unreachable,hung,empty,late FINE=1
  RESTART=2 node tools/lead/proof/silent-search.mjs <out> 30 5`.
- All held lines the client or the team can see: `claude/w-lines-rig`
  d1fa8e49e3, `tools/lines-scan.mjs`.
- Every service proven until the client has OPENED what they bought. Done:
  the website zip (200 signed in, 401 signed out). Still: logo kit, social
  zip, search pack, the search monthly report; 404 for another client; the
  same after a restart.
- One yes and a kill at each moment for website picture, film, logo, 3D,
  music, restyle and words: what was bought equals the seller's log.
- A website order where the client names a known host: delivered once.
- An ad writer that goes silent right after a manager's go-on.
- Ten and thirty silent days, a restart, two servers, clocks 20 days off.
- Film and picture tools tests are red on a machine without the programs
  they need. They must be green on GitHub.
- No new `todo` row against main (one on each side now).

## 6. The tests that step 2 changed

The owner is owed the list, old against new. Base: branch
`claude/w-step2-tests-list` edab0d6c50, `docs/plan/step2-tests-changed*.md`.
Later changes: `docs/verification/step2-proof/tests-changed-later.txt`.
