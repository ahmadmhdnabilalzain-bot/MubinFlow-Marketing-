# worker-service suite timing (W-A2)

Command: `cd packages/worker-service && npx vitest run --reporter=verbose`
Machine: the sandbox container, one run, files one at a time.

Result: 29 files passed, 1 skipped (load-30, which needs LOAD_TEST=1);
200 tests passed, 1 skipped. Duration 282.8 s (tests 83%, import 16%).

Before this work: the suite never ended inside 5 minutes when the
generated index was stale, and ran about 330 s when it was fresh.

Changes: fresh-setup guard (stops in 5 s when the index is stale);
the ranked knowledge index is built once per process (runner);
silence tests walk to the pieces once and copy the folder;
calendar-walk polls every 25 ms.

Seconds by file (tests only):
- tests/service.test.ts: 78
- tests/silence.test.ts: 56
- tests/kill.test.ts: 35
- tests/calendar-walk.test.ts: 19
- tests/timed-hook.test.ts: 17
- tests/support-answer.test.ts: 17
- tests/jobs.test.ts: 4
- tests/spend-gate.test.ts: 2
- tests/schedule-ports.test.ts: 1
- tests/figures-proof.test.ts: 1

Not reached: the 180 s target. What is left is real work: each walk
runs the real runner, tools and store for every step (service 78 s,
kill 37 s, calendar-walk 19 s). Next step would be a fake clock or a
cheaper stand-in store for those, or a split into a separate job.
