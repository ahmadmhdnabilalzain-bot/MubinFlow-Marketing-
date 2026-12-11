ROLE: WORKER

# Round 42: the client journey under load

Read `CLAUDE.md` first, then `docs/briefs/round-36.md` ("Rules for
every unit" apply here too). Your unit is named in the message that
started you. Branch `claude/r42-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, and anything the brief got wrong.

## Why

A load test (branch `claude/r35-lt1`, `docs/plan/load-30.md` there)
drove 30 invented clients through the production host. 2191 agent
runs finished with none failed, but no client reached the content
calendar: every client stopped after 73 runs with nothing waiting,
though all the calendar's inputs existed. A client who never gets a
calendar is a broken service, so this comes first.

## CS1. Why no client reaches the calendar

Start from `claude/r35-lt1` merged into your branch
(`git merge origin/claude/r35-lt1`), so you have its harness
(`packages/worker-service/tests/load-30.test.ts`, `load-kit.ts`).
Files: whatever the cause needs, in `packages/marketing`,
`packages/engine`, `packages/worker-service`, `packages/contract`
and `org/`; name every file you change and why.

1. Reproduce with one client (`LOAD_TEST=1 LOAD_CLIENTS=1`), find the
   step after which nothing is queued, and read why the next task
   (the content calendar or what gates it) is not made ready: the
   `needsWhen` or `needs` shape, a missing field, an approval the
   harness never gives, or an order list that contradicts the needs
   (a known follow-up from round 35 says org lifecycle order lists
   contradict needs).
2. Fix the cause in the product, not in the harness, unless the
   harness skips a step a real client takes; then fix the harness
   and say which step.
3. Add a fast test (not behind `LOAD_TEST`) that walks one client
   from intake to an approved content calendar with the stand-in
   model, and fails if the walk stalls.
4. Re-run the 1-client and then the 30-client load test and report
   how many reach the calendar.

Done when: the new test passes; `pnpm -r typecheck` exits 0; the
vitest suites of every package you touched pass; `npm run gen` leaves
no diff; `node tools/check-lines.mjs` passes. 150 minutes.

## RT1. Two runtime defects the proof builders found

Files: `packages/site-runtime/src/scroll/clip-reveal.ts`, its tests,
and `packages/site-judge/src/cli.ts` with its tests.

1. `mountClipReveal` never fires: an element clipped to
   `inset(100% 0 0)` is never reported as intersecting, even 1.6 s
   after being scrolled into view (a clipped box has no visible area
   for IntersectionObserver). Observe an unclipped wrapper or the
   layout box instead, keep the still form under reduced motion, and
   add a browser test that scrolls to the element and sees it reveal,
   in English and Arabic.
2. `site-judge --out <relative path>` resolves against the
   site-judge folder, not the caller's folder. Resolve relative build
   and output paths against the directory the command was started
   from (`INIT_CWD` under pnpm, else `process.cwd()`), with a test.

Done when typecheck and vitest of both packages pass and
`node tools/check-lines.mjs` passes. 60 minutes.
