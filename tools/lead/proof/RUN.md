# Running the whole proof alone

Branch `claude/w-prove` holds the runner. Run it from that checkout; the
hash under proof is fetched into fresh work trees of its own.

## Before

    git fetch origin
    git checkout claude/w-prove
    pnpm install --frozen-lockfile
    export ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1

No paid call and no model call is made. Never set a provider key.
A full clone is needed (`git fetch --unshallow` on a shallow one).

## The whole proof

    node tools/lead/prove.mjs <hash> --jobs 2 --out <dir> --background

Log `<dir>/prove.log`, table `<dir>/table.md`, one log a part. The same
command goes on after a stop: a part with a verdict is kept, a part cut by
its limit is run again. **Never delete a work tree and reuse its `<dir>`**:
the kept "install passed" is believed and every part then fails.

The parts GitHub does not run, first:

    node tools/lead/prove.mjs <hash> --jobs 2 --out <dir>-first --only \
proof-random-pauses,proof-website-order,proof-social-forty,\
proof-rig-media,proof-rig-social,proof-rig-website,talk-table

About 119 parts. A full run has not been finished end to end on this
4-core, 15 GB machine; the furthest was 52 of 90 (core K) in 2 h.

## What the long parts took here (seconds, two lanes)

| part | took |
|---|---|
| typecheck | 1105 |
| web-build | 113 |
| scan-noes | 253 |
| core-contract, engine | 54, 130 |
| core-marketing, -road | 736, 481 |
| packages-1 to -13 | 550 to 1360 each |
| talk-table | 365 |
| proof-random-pauses | 1490 |
| proof-website-order | 4200 to 4600 |
| proof-social-forty | 100 (stopped early by a fault of its walk) |
| proof-rig-media | 1470 |
| proof-rig-social | 910 |
| proof-rig-website | not measured (limit 300 min) |
| paid-yes-* (15 files) | 10 to 25 min each, by their author |

Journeys, studio, site, tool and kill-walk legs were not measured.

## The media rig on one head, both roads

It edits the tree it is given: give it a throwaway one.

    git worktree add --detach ../rig <hash>
    (cd ../rig && pnpm install --frozen-lockfile)
    R=$PWD/tools/lead/proof/rigs
    for road in direct host; do
      for seed in 2 1 3; do
        ROAD=$road bash $R/media.sh $PWD/../rig $seed > m-$road-$seed.log 2>&1
      done
      ROAD=$road MOMENTS="906 942 124 126" bash $R/media.sh \
        $PWD/../rig 2 > m-$road-moments.log 2>&1
    done

About 6 to 8 min a run, about 1 h for all eight. Do not edit `media.sh`
while it runs. Judge a log:

    node -e "import('./tools/lead/proof/rigs-judge.mjs').then(m=>console.log(
      m.judged('media',[require('fs').readFileSync('<log>','utf8')])))"

Pass: 21 sends, none twice, 3 pieces approved, no open row (the cut at a
send keeps one). A held case: one row, one go-on, 21 plus what the
seller's log shows bought and never filed; the row's "lost" matches it.

## The other rigs

    bash tools/lead/proof/rigs/social.sh <throwaway tree>
    bash tools/lead/proof/rigs/website.sh <throwaway tree>

## Disk and load

A work tree is about 2.5 GB, 5 GB after its tests. Each rig run leaves
`/tmp/proof-*` (up to 1.6 GB): delete them when read. A red that is only a
time limit (5 s test, 900 s package shard) is run again alone before it is
believed.
