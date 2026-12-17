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

## LEDGER 4mq: no paid run until it cannot be interrupted

- `--rehearse`: scripted seats, the real study and questions, no network.
  It meets a slip of shape (repaired in a short turn), a call with no
  answer (the run is held, answered parts kept), a resume, a checker that
  slips then refuses (a revision) and the filing. A pass writes
  `rehearsal.json`, which names the inputs it was for.
- Live: refuses to start unless the preflight passes (study, seats, job,
  cap against the worst case and what is spent, relay, folders, no Arabic
  script sent, every answer timed against the relay's limit) and a
  rehearsal of the same inputs passed within the hour.
- Every writer answer is limited to 1.5 times what it is expected to be
  (never past 12,000 tokens, about 80 s at the measured 150 tokens a
  second), so none can run past the relay's 100 s. A cut-off answer is a
  shape slip and gets a repair turn.
- One failure budget of 2 for the whole run, shared by every call and
  both seats: any 5xx, timeout or repair takes one; the third holds the
  run, with its answered parts kept. The Gemini member's own retry is off.
- The checker reads less: each guideline is checked against the section of
  each site it cites (an item is a guideline and one site), the sites packed
  into batches of about 60,000 characters, each section read once; a round
  back reads only guidelines that changed (at most 12, citing at most 4
  sites each). It is metered through `usage.mjs` (`gatedCommand`) in the
  same job, against the same cap, each call held at its ceiling.
- Worst case, one total in `--preflight`: every planned writer call at its
  limit, every planned checker call at its ceiling, the revision once for
  each round back, plus 2 calls at the dearest call of either
  (`plan-calls.txt`).

- Proofs: `planted-faults.md` H1 to H9, I1 to I8 and J1 to J7; `plan-calls.txt`.

## Live run

Waits for the lead's GO and a cap that covers the worst case (the
preflight prints it). Order of work:

    node --import tsx tools/floor-guidelines.mjs --rehearse
    export NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=$PWD/lab/w-floor-guide/jobs
    node --import tsx tools/floor-guidelines.mjs --preflight \
      --job INT-floor-guidelines-3
    node --import tsx tools/floor-guidelines.mjs \
      --job INT-floor-guidelines-3 --out lab/w-floor-guide/run.json
