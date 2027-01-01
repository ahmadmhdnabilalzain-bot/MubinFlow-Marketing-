# For the next lead, 1: where step 2 stands, and what to do first

HISTORY since 28 December: step 2 is on main (pull request 71) and proven.
This tells how it was built. What is left now stands in HANDOVER.md.

Written by the lead, 27 December 2026, 23:15Z, for a new account that was
not here. Facts only; "by its worker's tests" where the lead did not run it.
How to run each proof: `2-proof.md`. What comes after step 2:
`3-left.md`. The owner's orders: `4-owner.md`.

## What step 2 is

Every talk between two agents comes back by itself, ends with a confirmation,
tells the Account Manager when it is held, buys nothing twice, and a
manager's change reaches the maker. Step 1 of the same work is on main and
proven (main 030b8e90ab, GitHub run 51905347776, 48 of 48).

STEP 2 IS NOT ON MAIN. All of it is on ONE branch, `claude/w-closed-loop`,
called "core" everywhere. Nothing else has to be joined to it: on 27 December
17:27Z it was compared with every `w-*` branch since 26 December, and no
finished part of step 2 was left out.

## The versions of core, newest last

Each stands on the one before. The lead read the difference of each whole.

| name | hash | what came in |
|---|---|---|
| V | 9b0640b4b6 | the join the long proof began on |
| W | cd25536aa3 | a film piece whose first picture was lost at sending |
| - | 26d2899fbf | the compare step of a website: a go-on starts it anew |
| X | ec167fe44f | a test of every paid step that fails for good |
| Y | 275d00a479 | test material without chance colours and noise |
| Z | 22babf55bf | Y + the lead's records; never meant for main |
| Z2 | 0ba5f9887d | the mends of GitHub's reds of Y, and two faults |

Z2 IS THE VERSION FOR MAIN. The lead read its whole difference on 27 December,
23:42Z: nothing deleted, no test loosened. By its worker's run 4509 of 4512
source and list tests passed: one red was mended in the head (4 of 4 after),
`entry-point-form` passes alone and meets the temporary folder of
`endless-loops` only when both run at once. What the worker ran and did not
run: `docs/verification/step2-core-state.md` on core.

## What Z2 mended

Reds of GitHub's run 52178547237 on Y (all tools tests, plus `quick`):

| test | what is wrong | mend |
|---|---|---|
| quick; rules-register-sweep; regen-text | rule lines file stale | gen:text |
| silent-row-clock | a listed row that is gone | list, sharper guard |
| option-keep | name `dropCompare` looks like a choice | renamed |
| kept-paid-guard | social-order-vet.mjs | only "no file" is absent |
| order-callers | compare-held.mjs | listed with its three writes |
| endless-loops | lost-still-kit.mjs | listed with what ends it |
| words-whole-tools | lost-still-kit.mjs | the cut goes or is listed |
| talk-channels | lost-still-kit.mjs | listed as a test kit |
| pool-audit-door; door-split | website digest over 33000 bytes | below |

- The last one was the lead's: ledger entry 5ei made the website digest too
  long. Mended on `claude/exciting-albattani-mxrvhs` 92a328cdf3 (one card
  for one rule); core merges that branch.
- `package-suites (10)` was cancelled: GitHub's own set-up took 33 of its 40
  minutes. The tests it had begun passed. No fault. Raise that limit, or run
  the part again on the next version.
- Two faults of the code, found on Y:
  1. `tools/social-order-vet.mjs`: a first picture that cannot be read was
     taken for one that is not there. Only a missing file may count so.
  2. `tools/lib/site-used.mjs`: the counter of its three askings was never
     set back by the row's go-on, so a paid website could stay stuck. New
     file `tools/lib/site-used-asks.mjs`; a test fails, lets go on, and
     asks again. The worker read every such counter in the code: only
     `comment-take` has the same gap (later list, not step 2).

## What is proven, on which version

The logs stand in `docs/verification/step2-proof/`, one folder a version.
A proof counts for a later version only where the later change cannot reach
it (ruling 20:12Z); on main the whole proof is run.

| proof | version | result |
|---|---|---|
| the table of all 60 kinds of talk | V | passed, 60 |
| six website orders, start to end | V | passed, 6 of 6 |
| the same six | X | passed, 6 of 6 |
| kills at random moments, 200 | V, X | passed, 10 of 10 tests |
| ten social orders, 40 days | X | passed, 10 of 10 |
| the same | V | failed in one case; mended in W |
| pictures and films, killed at each send, both roads | V, X | passed, 12 |
| social orders with a silent or failing seat | V | red, mended in W |
| the same | X | passed, 18 cases |
| the real server: kills, outage, deploy | X | passed, 32 of 32 |
| website with a failing seat, all 12 cases | V to X | passed |
| GitHub's whole check, 78 parts | Z2 | 78 of 78, run 52189576235 |
| types of all packages | Z2 | 0 errors |
| web build | Z2 | passed |
| host-prod, the server's own tests | Z2 | 1338 passed, 4 skipped |
| team page tests (apps/web) | X | 58 of 58 |
| paid steps that fail for good | X | 14 of 14, by core's test |

Website with a failing seat (days of the invented order at delivery):
none failing: delivered day 3. Builder: page answered, day 9; go-on, day 11;
nobody, held and the client told. Maker: go-on, day 9; nobody, held and told.
Judge: page answered, day 9; go-on, day 11; nobody, held and told. All twelve
passed, but not all on one version: the hours and versions stand in
`website-failing-seat.txt` in the folder. None of them ran on Z2: run all
twelve there, in pieces.

GitHub on Y: 68 parts passed, 9 failed, 1 cut by its time limit. By part:
 `docs/verification/step2-proof/github-run-Y.txt`.

NOT RUN on Z2: the parts of the proof that GitHub does not run (all passed on
V to X, the table above) and the extra list in the proof file.

What Z2 changed since X can reach: the website orders and the website with a
failing seat (`site-used`, the comparisons), and the social orders (the
film's still). Those three groups are run again on Z2. Kills at random
moments, the media rig and the real server: judge by the difference, or run
them too; on main all of it is run.

## The next steps, in this order

1. Read CLAUDE.md, HANDOVER.md, the four files of this folder. Make your own
   branch from `claude/exciting-albattani-mxrvhs`.
2. Run the three groups above on Z2 0ba5f9887d (`2-proof.md`), then the
   extra list. A red there: brief ONE worker (Sonnet, on
   `claude/w-closed-loop`), small commits, nothing else.
3. Merge your records branch into core. One file clashes,
   `docs/rules-register/lines.json`: it is generated, take either side and
   build it anew (`node tools/rules-register.mjs build`).
   `npm run gen:text` twice: the second run must change nothing.
   The last commit must NOT carry `[skip ci]`.
   The records change ledger and list files, so GitHub's check runs anew.
4. Before the push, on the worker's machine: every test that reads the
   source or a list (command in the proof file). Left out twice, it cost a
   whole round each time.
5. Open the pull request `claude/w-closed-loop` to `main`. Its check is the
   whole check, 78 parts, 1 h 10 to 1 h 20. Push nothing while it runs: a
   newer push cancels it. Z2 merges into main without a conflict.
6. Beside it, on your machine, the parts GitHub does not run (proof file).
   At most two heavy runs at once on 4 cores.
7. All green and proven on that exact hash: merge.
8. The whole proof again on main. Then one report to the owner: what was
   checked, the changed tests, what cannot be proven (a real card payment, a
   full real order).
9. Correct every line of `docs/owner-orders.md` against main, then the live
   page. Many notes there still say "being built" of things that are done.
10. Settle the ledger rows due 10 January 2027 (5df, 5dg, 5ea, 5eb, 5ed to
    5ek).

What may stop the merge: money lost or paid twice, a wrong thing reaching a
client, an order or a talk that ends or stays stuck in silence, a red check.
Anything else found is written down for later. The owner refused to close
step 2 to new finds (5ek): a real one of these kinds is always mended.

## Why it took so long: do not repeat it

- Everything was put in ONE merge of 3,323 changed files. Keep the next
  merges small: one matter, one branch, one proof.
- The long walks over whole orders were run last. They found the real
  faults. Run them FIRST on every new head, before the long checks.
- Versions were pushed before the list and source tests had run.
- Too many heavy runs at once gave false time-outs. A red that is only a
  time limit is run alone once more before it is believed.
- The live checklist got a new time every 30 minutes while no line changed.
  The owner saw it and was right. Its time is the time a line changed.
