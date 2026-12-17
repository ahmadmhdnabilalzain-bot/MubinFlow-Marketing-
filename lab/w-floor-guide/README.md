# w-floor-guide: floor study into guidelines (LEDGER 4mj)

Date: 2026-12-17. Branch claude/w-floor-guide.

## What is in

- Contract: `packages/contract/src/marketing-floor-guidelines.ts` (ten
  points, four gates, the guideline, the draft, the twin file, and the
  gates that need no judgement).
- Step: `packages/marketing/src/marketing/services/floor-guide*.ts`,
  entry `marketingFloorGuidelines`; `marketingFloorGuidelinesFor(sector)`
  returns the general set plus the sector's own.
- Seats: `packages/runner/src/floor-seats.ts` (Gemini 4 Carbon through
  the relay, metered by usage.mjs under an internal job; the web
  developer on Sonnet as checker).
- Tool: `node --import tsx tools/floor-guidelines.mjs` (the flow entry;
  nothing is written by hand).
- Ledger map: `org/ledger-map/4mj-floor-guide.json` (partial until
  Goal 2).

## Proof

- `planted-faults.md`: eight faults planted, each caught, each removed.
- Tests: packages/marketing/tests/marketing/floor-guide.test.ts (30),
  tools/floor-guidelines.test.mjs (2). They use three real study files
  from craft/ and scripted seats; nothing is paid in a test.

## Goal 2 (done, unpaid proof)

- The packet: `MarketingCouncilFloor.guidelines` (pending until written);
  the council packet lists each guideline; a stale set is refused.
- The gate: the judge marks ours on each guideline of the sector (a
  picture only on those checked by picture); an unmarked one throws; a
  verdict lists each, and one not met sends the work back like a low
  score (`marketingFloorOutcome` takes the count not met).
- Planted faults G1 to G3 in `planted-faults.md`.

## Live run

Waits for the lead's approval and an open relay (cap USD 2.00). The
earlier attempts on carbon are in `attempts/` (relay HTTP 524 on long
revisions; the revision is now short). Run, once, on the runtime model:

    export NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=$PWD/lab/w-floor-guide/jobs
    node --import tsx tools/floor-guidelines.mjs \
      --job INT-floor-guidelines --out lab/w-floor-guide/run.json
