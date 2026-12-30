# Join: one area of the fourth merge

Goal: the owner's orders of 25 December (LEDGER 5br, 5dp, 5dq, 5dr, 5dt,
5dv, 5dw, 5dy: read them in LEDGER.md) stand in one version with step 2.

`claude/w-fourth-parts` (abb8c5a28e) is the merge already made, with the
clash marks still IN the files (`<<<<<<<`, `|||||||` the common text,
`=======`, `>>>>>>>`). "HEAD" is step 2, "w-fourth-join" the orders of 25
December. Your message names your area. Work on your own branch made from
it; edit ONLY files of your area, so that all areas join without a clash.

Find yours: `git grep -l '^<<<<<<< ' -- <your paths>`, and the files one
side deleted, listed at the end of this brief.

## Who wins

1. Machinery of talks, held rows, clocks, silence, locks, stores, a release,
   what was paid already, messages, "still finishing": STEP 2.
2. What a client is asked, examples, when payment opens, what starts after
   it, accounts after payment, what an agent reads: the ORDERS OF 25
   DECEMBER.
3. Mostly both are wanted: keep both. Read the commit of each side
   (`git log -3 --format='%h %s' HEAD^1 -- <file>`, `HEAD^2`), join the
   meaning, never the text blindly.
4. The old knowledge pool is read by nobody (5dt): a file or line that reads
   it goes, whichever side changed it. Its folder `skills/` stays.
5. The floor-guide writer, the read-back after payment and the old plan
   approval are gone: one yes to the whole brief, then the paid order. Step
   2's changes to them go with them. If one of them held a rule that still
   has a home elsewhere, put it there.
6. Payment words. Paid money that waits: step 2's ONE sentence on every
   screen, never "unpaid". Under it the reason and the link to the chat,
   from the orders of 25 December. One reader of the state feeds both.
7. Words of clients and agents are never cut or bound by a length.
8. Generated files (`agents/`, `docs/flow-map/`, `docs/pool-report/`,
   `docs/rules-register/`, `docs/api/`, `knowledge-index/`,
   `org/knowledge-pool.json`, `org/pool-ingests.json`): leave them, the lead
   makes them again.
9. Tests: keep the checks of both sides. A test of something gone by rule 4
   or 5 goes, and is named in the report.

## Then

- No mark left in your area. Push at once and tell the lead: the areas are
  joined as soon as they arrive.
- After that: `pnpm install --frozen-lockfile`, typecheck of your packages
  and their tests as far as they run while other areas are open. Mend what
  is your area's; tell a red that belongs to another area.
- The lead then gives you the joined head and your part of its reds.

## Files one side deleted (the other changed them)

Delete, by rules 4 and 5: `org/pack-script-gates.json`; host-prod
`src/read-back-{order,talk,wiring}.ts` with `tests/read-back-*.test.ts` and
`tests/review-today-{page-once,read-back}.test.ts`; marketing
`services/floor-guide*.ts`, `services/plan.ts`, `services/plan-settle.ts`,
`tests/marketing/floor-guide-kit.ts`; runner `src/{floor-seats,pack-scope,
packs}.ts`, `tests/pack-scope.test.ts`; in tools the 17 files that
`w-fourth-join` deleted (compare `git ls-tree`).
Delete, step 2 replaced them: `apps/web/tests/words-whole.test.ts`,
marketing `services/told-cut.ts`, `tests/limits/no-count-end.test.ts`,
`tests/marketing/services/intake-replay-nothing.test.ts`, runner
`src/quiet.ts`, `tests/no-cut.test.ts`.
First look at what still imports each, and at what the other side added to
it; a rule in it that is still in force gets its place in what stays.
