# Phase 5, started early: the agency that never stops

ROLE: WORKER

Branch `claude/p5-worker`. Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4k, 4an, 4az, 4bd, 4be; `packages/pilot/` whole (its
README, `driver.ts`, `host.ts`, `enter.ts`, the tests): the driver
that takes one client as far as a decisions file allows;
`packages/marketing/src/marketing/services/orchestrator*.ts`
(the walk, leases, `only`), `worker*.ts` (the action worker),
`sync*.ts`, `queue*.ts`; `packages/runner/README.md`; the ports
`store.ts`, `people.ts`, `clock.ts`, `notify.ts`.

## Why

A fully automated agency works without anyone starting it. Today
a person runs the pilot's driver for one client and one folder,
and a client's decisions come from a file. With the application
(`docs/briefs/p4-client-app.md`) people decide in the product;
something must do everything else, for every client, all the time.

## Goal

A new package `packages/worker-service`: one long-running process
that takes every client forward whenever an agent's step is open
or a time has come, never does a person's part, survives being
killed, and can run as several processes without two of them
doing the same thing.

## Decisions already made

1. **Agents' steps for every client.** The service asks the host
   which clients have open steps and walks each with the
   orchestrator, the steps of one client side by side as the
   pilot does, the clients in turn so that none starves. Limits
   are settings: steps at once for a client (6), in all (12),
   and agent runs a day for a client; past a limit the rest
   waits and the reason is recorded.
2. **Never a person's part.** The service enters no approval, no
   choice and no release that belongs to a person. The one
   exception is decision 4.
3. **Leases make it safe.** A step is held by a lease that is
   renewed while it runs; a second process finds it held and
   leaves it; a lease whose holder died is taken after it
   lapses. Prove with tests: two services on one host never run
   one step twice; a service killed in mid-step is replaced and
   the step runs once more from its start.
4. **Silence approves a piece** (`LEDGER.md` 4bd, 4be): when a
   piece's preview has waited for the client longer than the
   client's own window (a setting in hours, 24 unless the client
   changed it, and "never" is allowed), the piece is approved by
   the rule, recorded as approved by silence with the window and
   the hours waited, and the client is told. Never by silence:
   the agency's recommendation, a budget, the plan, a document
   that is not a piece, and any piece of a client whose public
   pieces a person must release. The rule is a pure function in
   the engine with property tests; the move is the queue's.
5. **Things that come by the clock**, each a row of data (what,
   how often, at what hour of the client's own time zone): read
   each linked platform's figures of the day before; read a
   post's figures 72 hours after it went out; start the weekly
   trend watch; refresh the rivals' study each quarter; run what
   the action worker has due. A job that fails is tried again
   later with a growing wait and is reported after the third
   failure. Where a record a job needs does not exist yet (the
   store of daily figures is another unit), write the job
   against a small interface of your own and say what must be
   joined.
6. **The agents' model** is reached as the runner reaches it; the
   key comes from the environment through the runner's own list.
7. **It can be watched.** A heartbeat record, what is running,
   what waits and why, the last error of each job: as records
   the operator's console can show.
8. **Proof with scripted agents and a clock that the test
   moves**: two made-up clients go forward side by side from a
   signed brief; a piece left unanswered for the window is
   approved by silence and one of a regulated client is not; a
   daily read happens at its hour; a killed service is replaced.

## Out of scope

The application; the connections; the store of daily figures;
the pilot's own driver (leave it working as it is);
`HANDOVER.md`, `LEDGER.md`.
