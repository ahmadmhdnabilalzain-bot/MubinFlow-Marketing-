ROLE: WORKER

# W-COST-TRUTH: every Claude spend line names its service and cache;
# the door's size has a ceiling

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner asked for maximum token saving without lowering quality
(LEDGER 4uq, 4ur, 4vb). Two measurements are missing, so savings and
regressions cannot be seen:

1. In spend/*.jsonl, about half the Claude lines have `service: null`
   and only a few carry the cache fields (cache read tokens, cache
   write tokens). Cost per order and per service cannot be read.
2. The door's stable prefix is about 83,000 to 116,000 tokens per
   service (`node tools/pool.mjs audit --full`, check 8, INFO only).
   Nothing fails when it grows, so one more rule file can push a call
   toward the context limit unnoticed.

## Goal

A. Every new Claude spend line carries `service` (one of the six
   services, or "internal" for INT- jobs that are not a service's) and
   the cache fields (`cacheRead`, `cacheWrite`, zero when the answer
   had none). A line without them is refused at write time with a
   plain message, in the code that writes spend lines (tools/lib/
   spend.mjs and the callers in tools/lib/usage.mjs that build the
   line). Old lines are not rewritten.
B. `node tools/spend.mjs report [--since date]` prints cost per
   service, per order and per model, the cache hit share per service
   (cacheRead / (cacheRead + cacheWrite + input)), and the count of
   lines with no service (old lines).
C. Audit check 8 gets a ceiling: org/door-size.json holds a ceiling
   in tokens per service (set each to today's size plus 10 per cent,
   rounded up to the next 1,000). Check 8 then passes or fails like
   the others, and the failure names the service, its size and the
   ceiling. Raising a ceiling is a one-line edit of that file, which
   the lead reviews.

## Done when

- New tests (node --test) prove: a line without service is refused;
  a line without cache fields is refused; the report sums a fixture
  log correctly; check 8 fails over a ceiling and passes under it.
- `node --test tools/spend*.test.mjs tools/pool-*.test.mjs` pass;
  `node tools/pool.mjs audit --full` shows check 8 PASS; check-lines
  ok.
- Live proof (4kg): run `node tools/spend.mjs report --since
  2026-12-20` on the real spend log and file the output, plus one real
  seat call through the door (any small INT- job, for example a
  one-line pool read) whose new spend line shows service and cache
  fields. File both in docs/verification/w-cost-truth.txt. Make no
  call through the Anthropic API (4us): the seat (CLI) only.

## Files

In scope: tools/lib/spend.mjs, tools/spend.mjs, the line-building
part of tools/lib/usage.mjs, tools/lib/pool-audit-full.mjs (check 8
only), new org/door-size.json, their tests, the proof file. Out of
scope: tools/lib/model-door.mjs, tools/lib/pool-exam*.mjs,
tools/pool-exam.mjs, LEDGER.md, HANDOVER.md, docs/briefs, spend/*.jsonl
(append only, through the code).

## Branch and report

Branch `claude/w-cost-truth`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 60 minutes. Report: files changed, test outputs,
the report's per-service lines.
