ROLE: WORKER

# FIX-COUNCIL-SPEED: a council call does not spend seconds preparing

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Where it stands

packages/runner tests/council-metering-timing.test.ts, "logs each
ask of each seat, every phase, step council, its role and model",
times out at 60 s even when run alone (`npx vitest run
tests/council-metering-timing.test.ts`). The model session is mocked,
so the 15 asks (3 seats x 5 phases) spend their time before the model:
about 11 s each in one worker's run. In production that is latency on
every council call of every order.

## Work

1. Profile one ask (packages/runner/src/council-members.ts,
   council-member.ts, floor-seats.ts, and what they call: pool or
   pack loading, prefix building, ceilings, temp folders). File the
   time per stage in docs/verification/fix-council-speed.txt.
2. Fix the cause without changing what the model receives: the
   prefix bytes and their hash stay identical (LEDGER 4ut cache, 4vc
   same knowledge for maker and judge). A per-process cache keyed by
   service and the pool's build hash is the expected shape; it must
   refresh when the pool changes.
3. Tests: the metering test passes well inside its limit; a new test
   shows the prefix and its hash are byte-identical with and without
   the cache, and that a pool change refreshes it.
4. Live (4kg): one real council sitting on the session (no API key,
   LEDGER 4us) for the website service, before and after, with the
   time to first model call and the cache figures from its usage
   lines.

Scope: packages/runner council and seat files and their tests, and
the pool or door loader they call if the cause is there. Not
LEDGER.md, HANDOVER.md, org/rival-gaps, pool content.

Rules: UAE only (4fq). British spelling.

Merge origin/claude/magical-wright-yhgtbn first and before you push.
Branch `claude/fix-council-speed`; push there only; no pull request;
no sub-sessions. Time limit 90 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: the profile, the
fix, tests, the live before and after, spend.
