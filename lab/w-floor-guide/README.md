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

## Live run

Not yet: the floor study files are not in keen-hawking. When the lead
says they are, merge keen-hawking and run:

    export NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=$PWD/lab/w-floor-guide/jobs
    node --import tsx tools/floor-guidelines.mjs \
      --job INT-floor-guidelines --out lab/w-floor-guide/run.json

## Goal 2

Waits for w-floor-gate: the makers' packet carries
`marketingFloorGuidelinesFor(sector)` and the gate's verdict lists each
guideline as met or not met.
