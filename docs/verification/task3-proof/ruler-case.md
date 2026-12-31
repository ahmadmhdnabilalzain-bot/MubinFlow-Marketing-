# A manager's ruling: the whole case, on the ruling model

Each road was run green, then with its product line undone for a moment
(red), then restored. No model was called: before every command

    export ANTHROPIC_BASE_URL=http://127.0.0.1:9 \
      HTTPS_PROXY=http://127.0.0.1:9 NO_PROXY=127.0.0.1,localhost

`vitest` commands run in the package named; `node` commands at the root.

## Search take-back

    cd packages/worker-service && npx vitest run search-talk-ruling
    cd packages/host-prod && npx vitest run search-doors

- Green: 9 passed; 8 passed.
- Undone, `search-talk.ts` hands `takeBack` no `seen`: 1 failed, 8
  passed (`expected undefined to match object { brief ... }`).
- Undone, `search-doors.ts` leaves `seen` out of the task: 1 failed,
  7 passed (`to contain 'THE BRIEF'`).

## The runner's `ruling` flag

    cd packages/runner && npx vitest run ruling-task

- Green: 2 passed.
- Undone, `runner.ts` ignores `t.ruling`: 1 failed, 1 passed (the
  call went out on the seat's own model, unmarked).

## Gate take-up wrapper

    cd packages/marketing && npx vitest run talk-gate-woken

- Green: 1 passed.
- Undone, `talks-gate-take-up.ts` calls `seats.rule(t)`: 1 failed
  (`expected [ undefined ] to deeply equal [ { brief ... } ]`).

## The three direct asks in the tools

    node --import tsx --test tools/ruling-asks-own.test.mjs \
      tools/adjust-check.test.mjs

- Green: 6 passed.
- Undone, `asRuling` made a plain call, one file at a time:
  - `adjust-check.mjs`: 1 failed ("a ruler that never says whether it
    stands is asked twice");
  - `build-talk.mjs`: 1 failed ("the ruler's yes or no on a changed
    build is a ruling");
  - `contact-talk.mjs`: 1 failed ("a released finding is ruled again
    as a ruling").

## A team matter with nothing sold

    cd packages/host-prod && npx vitest run team-talk-case

- Green: 5 passed. A matter with no order, and one on an order never
  paid for, are ruled at once. An order whose job is opened still waits
  for its signed brief.
- Undone, `team-talk.ts` asks for the brief of any order named: 1
  failed ("is ruled with an order never paid for").
