ROLE: WORKER

# Round 43

Branch base: `claude/gallant-ptolemy-ow2xx9`. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: what changed,
checks run with their results, anything left open.

## LK2. vector-kit: what a real logo test found

Files: `packages/vector-kit/**` only.
A three-route logo test with the kit found these gaps. Fix each, with
tests:

1. `smallSizeCheck` takes heights only. Add a `widths` option so a
   lockup can be tested at 80 px wide; report both.
2. Its gap measure takes the 3rd percentile of paper runs, so round
   counters read far thinner than they are and a normal bold sans
   fails at 80 px wide. Measure the gap the way an eye sees it: the
   smallest run that is not an anti-aliasing edge (for example the
   median of each counter's narrowest run, or ignore runs of one
   pixel at round edges). Keep the stem measure unchanged. Add a
   test with a bold round letter that should pass and a fused mark
   that should fail.
3. Add `offsetOutline(path, units)` (grow or shrink an outline by a
   distance, with a negative value eroding) so weights can be matched
   without hand-written code. A permissively licensed (MIT, ISC, BSD,
   Apache-2.0) library such as clipper-lib style offsetting is fine;
   no GPL or AGPL code.
4. `matchWeights` must state, and check, that both outlines use the
   same em; add an `em` option that scales one to the other.

Update the package README. Done when typecheck, vitest and
`node tools/check-lines.mjs` pass. 90 minutes. Branch
`claude/r43-lk2`.

## CS2. A queued run is not a failed run

Files: `packages/host-prod/**`, `packages/worker-service/**`.
Start from `claude/r42-cs1` merged (it is, in your base).
Round 42 (CS1) found that `queuedRunner` in
`packages/host-prod/src/queue.ts` gives up after 30 minutes with
"the run is still waiting in the queue" and records a failed run;
after retries the task is blocked. A unit still waiting for a slot
has not failed. Decided: a run that never left the queue is recorded
as "not started" (not failed, not counted against retries) and stays
queued; `waitMs` becomes a host setting with the current default; a
run that started and then exceeded its time is still a failure.
Then find why 3 of 30 clients in the 30-client load test did not
reach the content calendar, fix the cause if it is in the product,
and re-run the 30-client test (speed 400, 4 slots) and the
`calendar-walk` test. Report reached-calendar count and p50/p95.
Done when typecheck and vitest pass in both packages, `npm run gen`
leaves no diff, and check-lines passes. 90 minutes. Branch
`claude/r43-cs2`.

## BK1. brand-kit: drawn wordmarks and size masters

Files: `packages/brand-kit/**` only.
A real logo built with the kit found two gaps. (1) Wordmarks are
accepted only as text in a registered font; a hand-drawn wordmark
(SVG paths, Latin and Arabic) cannot go in, so every lockup and the
guide showed stand-in fonts. Add a path wordmark input that every
lockup, guide page and check uses in place of set text. (2) One mark
per identity: a logo with separate drawn masters for small sizes
(for example a 16 px master and a 24 px master) needed two kits. Add
size masters: the kit picks the master drawn for each output size
(favicon, app icons, avatars) and records which it used. Tests for
both. README. Done when typecheck, vitest and check-lines pass.
90 minutes. Branch `claude/r43-bk1`.

## BK2. brand-kit: master sizes, optional type, arcs

Files: `packages/brand-kit/**` only. Sent to the worker in its
prompt: a `serves` list per master, vector masters for the SVG
favicon and icon layers, an optional `type`, and SVG arcs accepted
as cubics. Branch `claude/r43-bk2`.

## LT2. Load: fewer queries per run, a tick that does not wait

Files: `packages/worker-service/**`, `packages/host-prod/**` and
the store code in `packages/marketing/**` the cause needs. Sent to
the worker in its prompt: count queries per agent run and cut them
below 100; hand units to the queue without waiting; then run the
load test at speed 100. Branch `claude/r43-lt2`.
