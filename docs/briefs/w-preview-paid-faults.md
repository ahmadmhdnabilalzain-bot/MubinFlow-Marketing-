ROLE: WORKER

# Brief: faults of the first paid preview run (am-31 to am-34)

Branch: claude/keen-hawking-l3f8cw (in-session worker: do not commit,
stash, push, `git add` or `git mv`). Report to the lead in this session.
Coded flow: `visual-flow make <order> concept-preview` (the 4qf step).
Time limit: 60 minutes. No paid or network call of any kind.

## What happened (the real order, job INT-mubinflow-ae-site)

The free preflight said "5 of 5 ready". The paid run then wrote the
five prompts (eight Claude calls, about USD 0.44 each, USD 3.53 in
usage.jsonl), and every image call was refused by the gateway before it
was sent: "usage refused: job INT-mubinflow-ae-site: its order file
holds no cap (order-file/cap.json)". All five were held with the reason
"image call failed: fal: the submit went out and no answer came;
whether it was accepted is not known", and the step printed
"0 of 5 passed (USD 0.0000)". The order holds the owner's rule
`spend: {cap: 'none', until: 'order-finished', by, said, date}`
(LEDGER 4qb, tools/lib/spend-rule.mjs), which the gateway ignores.

## Decisions (made; do not reopen)

1. am-31, the gateway ignores the owner's no-cap rule (4qb).
   `tools/lib/usage.mjs`: the usage context may carry `spend` (the
   order's spend rule, as recorded). In `checkCap`, a context whose
   `spend.cap === 'none'` and `spend.until === 'order-finished'` with a
   non-empty `by` and `said` is not held to a cap: skip the cap test,
   keep metering and the usage line exactly as now. A numeric
   `spend.cap` acts as the cap when no cap.json exists (cap.json and a
   recorded cap still win, as now). Everything else unchanged.
   `tools/lib/make-preview.mjs` passes `spend: order.spend` into every
   `withUsage` it opens. Check whether `tools/lib/visual-flow-make.mjs`
   and `tools/lib/make-host.mjs` open `withUsage` for paid non-Claude
   calls and pass `spend` there too in the same way (one shared helper
   is fine).
2. am-32, the preflight did not ask the gateway. Export from usage.mjs
   a free `capRefusal(ctx, provider)` that returns the reason
   `checkCap` would refuse with (or null), sending nothing and writing
   no line. `tools/lib/preview-preflight.mjs` calls it for the fal
   provider of the image call and the judge's provider, with the same
   context make-preview uses; a reason holds the concept at preflight
   ("the gateway would refuse the image call: ..."). The preflight
   also fails when no MF_JOBS_ROOT / job folder is found, as the real
   call would.
3. am-33, a refusal reported as a lost submit. Where the image call's
   error becomes the held reason (tools/lib/preview-image.mjs and/or
   the fal seam it calls; `packages/media-gen/src/queue-film.ts` line
   ~79 writes the words), a `UsageRefusal` (or `lastRefusal()` set by
   this call) is reported as "usage refused: <reason>; nothing was
   sent", never as "the submit went out". Do not change what the seam
   does for a real lost submit.
4. am-34, the money figures are wrong. (a) The step's RECORDED line
   and the concept-preview record's cost sum every usage line of the
   job with step concept-preview written during this run, Claude's
   prompt calls included (they are metered, only not capped). (b) The
   ESTIMATE's prompt figure is worked out from the real writer task:
   its characters / 4 as input tokens, plus the output limit, at the
   writer model's row in tools/lib/usage-prices.json, not a constant.
   The worst-case total follows from it. Read tools/lib/preview-cost.mjs.
5. Each fault gets an entry in `org/mistakes-of-agents.json`
   (am-31..am-34; same shape as am-30: seen 2026-12-19, order
   mubinflow-ae-site, agent "lead", what, fix files, test) and a test
   whose title starts with its id, in tools/usage.test.mjs (or the
   file that tests usage.mjs) and tools/concept-preview*.test.mjs.
   Required tests: am-31 a no-cap spend rule lets a fal call through
   with no cap.json and still writes its usage line; a spend rule
   missing `by` or `said` does not; am-32 preflight holds a concept
   when the gateway would refuse, and passes with the no-cap rule;
   am-33 the held reason of a refused call says "usage refused" and
   not "submit went out"; am-34 RECORDED counts the prompt calls.

## Out of scope

The prompt rules, the judge, the ratio, `go`, the concept step. Do not
touch jobs/ or lab/.

## Checks (all must pass; paste the summary lines)

- `node --test tools/*.test.mjs`
- `node tools/check-lines.mjs`
- `npm run gen:chk && npm run gen:chkf && npm run gen:chka`
- `cd packages/media-gen && npx vitest run` if you touch media-gen
- `node --test tools/ledger-map.test.mjs tools/rules-u*.test.mjs`
- `node tools/check-org.mjs`

## Report

Files changed, the check lines, and anything in the brief that was
wrong or impossible. Stop rather than guess.
