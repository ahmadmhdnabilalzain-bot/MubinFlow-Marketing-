ROLE: WORKER

# HELD (LEDGER 4wg), do not start

# W-E2E: one real order through the whole flow, per service

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Goal

The launch is Wednesday 23 December. Before then, each launch service
must take one realistic UAE client order through the coded flow and
reach delivery with no step stood in by hand. Your kickoff names the
service. Find every break on the way and fix it in that service's own
code.

The flow: sign-up, service chat (intake), brief, read-back and the
client's confirm, payment (Stripe test mode, a signed test event),
concepts, the pick, making, senior approval, the preview e-mail (test
mailer), revision, delivery and the zip with guides.

## How

1. Read `org/workflow-gaps.json` for your journey, and
   `tools/journeys-run.mjs` with `vitest.journeys.config.ts` for the
   journey tests that run on stand-ins today.
2. Run the real thing. Real agents go through the model door on the
   session seat (`tools/lib/model-door.mjs`; no API key: LEDGER 4us).
   Use the jobs root and the job number scheme the existing live
   scripts use (`tools/*-live.mjs`, `tools/live/`). Use a made-up UAE
   business, never a real one.
3. Steps held by the owner may stop the run with their hold named:
   the creative director's judging (4sm, 4ts) and an empty price table
   (4ro). Record such a stop as "held: <rule>" and carry the run on
   past it the way the journey test does. It is not a bug.
4. Every other stop is a bug. Fix its cause in code with a test that
   fails before the fix, then run again from the start. Keep going
   until the order is delivered or only held steps remain.
5. File the whole run in `docs/verification/e2e-<service>.txt`: each
   step, pass, held or fixed, the spend, and the paths of what was
   made.

## Scope

Change only the files of your service's flow and their tests. Shared
files (packages/contract, tools/lib/model-door.mjs, the runner core,
anything used by two services) you may read but not change: report
the needed change to the lead with the exact diff. Four other workers
run the other services at the same time.

## Rules

Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling. UAE only. Contact nobody: no real
e-mail, no real payment, no real post. Never weaken a test, a gate or
a UI ban. Workers never call visuals good (4tr). Spend limit USD 25 of
model steps; stop and report if you reach it.

## Branch and report

Branch `claude/w-e2e-<service>`, from `claude/magical-wright-yhgtbn`.
Merge it often. Push only to your branch; open no pull request. Time
limit 2 hours; push every 40 minutes. Report to the lead with
send_message: each step's status, the bugs fixed (cause, fix, test),
the shared-file changes needed, the spend and the run file.
