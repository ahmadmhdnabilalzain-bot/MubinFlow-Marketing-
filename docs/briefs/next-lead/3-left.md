# For the next lead, 3: what is left, in order

Written 2 January 2027. It replaces the list of 27 December: its fourth
merge is on main (task 3, pull request 72) and its task 4 is in the joined
version. HANDOVER.md wins where the two differ. Faults with their places are
in the private file, never here.

## The five tasks and their true state

- **1. 23 agents**: DONE: on main, proven before and after.
- **2. closed loops** and **3. five services**: on main, nine proofs passed
  there. Not done until the mends in `claude/w-join-4` are merged and proven.
- **4. an agent for every task**: whole in `claude/w-join-4`, not on main.
- **5. clean-up**: prepared on `claude/w-clean-join`, nothing deleted on main.

The owner wants ONE confirmation for each task, only when it is on main with
proof.

## Steps 2 to 4: the last merge

The steps are in HANDOVER.md, "NEXT". How each was done until now:

- a mend is made on its own branch by one worker, red test first; the lead
  reads it, joins it, reruns the near tests and the tests that scan the whole
  tree, runs `npm run gen:text`, checks the lines, pushes with [skip ci];
- before the long check: types of every package, the web build, `check:a2`,
  `check:size`, `noes`, `gen:check`, the packs, the scanning tests;
- the proofs run on the very commit that is merged, and again on main. A
  merge to main may start two runs, "check" and "gpu-studio-image": never
  cancel "check".

## Task 5: the clean-up, last

- `claude/w-clean-join`. It takes the final version after steps 2 to 4 are on
  main; on a clash take its side and run its delete tool again. Then a short
  last look by a worker, the long check, the proofs, the merge, the proofs on
  main. At the very end `tools/unused` and the papers of `tools/clean-up` go.
- Rules, the owner's own words: `docs/handover/2026-12-26-decisions.md`,
  "Clean-up". Kept: the app screens of Insurance Brokers and Projects only
  (5do), the study of the 53 websites, `spend/`, LEDGER, the chat history,
  all of docs/owner. skills/ is not touched.
- A thing goes unless it has a live caller, a sold line or an order. Where no
  living check does a thing's job it is neither deleted nor wired: it goes on
  the list for the owner (private file).
- Proof after: a test that refuses each removed thing; counts and size before
  and after; the same on main.
- Then the merged branches go, each checked again as an ancestor of main.
  The 233 old ones are never touched (5ec).

## After the five: small tests, one at a time

Directed by the owner (5dn): fix, clear the log, run the same test again.
First every line of `docs/owner-orders.md` is confirmed, and the owner opens
the locks in `org/gate.json`: `ownerSiteFirst`, `paidGeneration`, `goLive`.
For our own site's order, first `tools/intake-refile.mjs`.

Then what waits longer: the 53 studies, the knowledge pool, prices, the new
look of the apps, the owner's own website. Do not raise them earlier.

## Going live

The list of what must be there before a real client is in the private file.
In short, it covers: the path from sign-up to a first order, prices,
payments, the client's signed brief, mail, one server at a time, the paid
check of new Arabic lines, and the ads doors.
