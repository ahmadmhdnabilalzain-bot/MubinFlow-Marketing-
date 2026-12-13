ROLE: WORKER

# Brief U16b: the engine's calendar and rights data, UAE only

Owner direction, 13 December (`LEDGER.md` 4fq): UAE only.

Branch `claude/fix-u16b-engine-uae`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Report with
send_message to session_01MHFn2pwRS2woUkdnhv1mdf. Time limit: 2
hours. Open no pull request.


## Goal and done-when

The engine and contract hold UAE data only: the calendar knows the UAE
week, fixed and moving days, and the rights check knows the UAE
advertiser permit. Done when no source file under `packages/` holds
another country's week, holiday, licence or regulator, every test
still passes, and `npm run check` passes.


## Decided by the lead

- Keep the module, file, type and tool names (`gulf-calendar-*`,
  `GulfCountry` and so on): renaming is churn with no gain.
  `GULF_COUNTRIES` becomes `["ae"]`; the `country` field stays in every
  tool input so the shape does not change.
- Delete the Saudi, Kuwaiti, Qatari, Bahraini and Omani weeks, fixed
  days, moving-day rules and notes, and the Saudi Friday rule.
- Delete the `saudi-mawthooq` licence kind from the rights record and
  the rights gate, with its tests.
- Rewrite the source comments: `skills/gcc-markets` is retired; cite
  the UAE pages and `skills/uae-market` only.
- Tests that exercised another country are deleted, or rewritten for
  the UAE where they test behaviour (a weekend, a moved holiday) that
  the UAE also has. Never skip or weaken a test to get green.


## Files you own

- `packages/engine/src/marketing/gulf-calendar-*.ts`,
  `packages/engine/src/marketing/rights-*.ts`,
  `packages/engine/src/marketing/schedule-*.ts`,
  `packages/engine/src/marketing/agency-stats.ts` and their tests
- `packages/contract/src/marketing-rights-record.ts` and its tests
- any other `packages/` file the grep below finds, except
  `packages/contract/src/marketing-org.ts` (generated) and
  `packages/contract/src/index.ts` (touch only to drop a deleted
  export)

Out of scope: `skills/`, `org/`, `protocol/`, `tools/`.


## Grep

    grep -rnIiE "saudi|\bksa\b|kuwait|qatar|bahrain|oman|gcc|\
    mawthooq|riyadh|doha|muscat" packages --include=*.ts


## Checks

- `pnpm install --frozen-lockfile` if the tree has no node_modules
- `npm run gen`, `node tools/check-lines.mjs`
- `node --test tools/*.test.mjs` (two known failures: the web.mjs and
  capture.mjs "loads its package" tests; nothing else may fail)
- `npm run check`; report its result honestly, with any failure's
  first lines


## Report

The branch tip, what was removed per file, tests deleted or rewritten
(and why), and the check results.
