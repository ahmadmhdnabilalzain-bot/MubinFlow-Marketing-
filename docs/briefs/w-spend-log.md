ROLE: WORKER

# W-SPEND-LOG: every paid call recorded where the owner can see it

## Goal

The owner's fal balance (USD 10) emptied, and the repository's usage
lines account for only about USD 1.50 of it: runs in other sessions
never committed their `usage.jsonl`. Owner (4ur, 4uq): maximum
optimisation; nothing spent that cannot be traced.

## Done when

1. Every gated call (the usage gateway: `gatedFetch` and `withUsage`
   in `tools/lib/`, the door, the SDK paths) appends one line to a
   repository-level spend ledger `spend/<YYYY-MM-DD>.jsonl` (UTC date)
   as well as to the job's own `usage.jsonl`: time, job, step, role,
   service, provider, model, outcome, units (cache fields included),
   cost (reported or priced), session id (`CLAUDE_CODE_SESSION_ID` if
   set) and git branch. The `spend/` folder is committed, never
   git-ignored. Tests write to a temp root, never to `spend/`.
2. `node tools/spend.mjs report [--from d] [--to d]` sums by day,
   provider, job and model; `node tools/spend.mjs check` fails when a
   committed `usage.jsonl` line has no matching spend line (match on
   `callId`). Wire `check` into `npm run check`.
3. Backfill: import every committed `usage.jsonl` line into `spend/`
   once (by callId, no duplicates), so the report covers 17 to 20 Dec.
4. fal reconciliation, read only: find out from fal's public docs
   whether an account usage or billing endpoint exists. If it does, add
   `node tools/spend.mjs fal [--from d]` that reads it through the
   gateway's proxy (the key is injected by the network proxy for
   queue.fal.run; if another host is needed, report it and stop: do not
   ask for keys) and lists each fal charge beside the matching spend
   line, flagging charges with no line. If none exists, say so.
5. Tests with planted faults: a gated call without a spend line fails;
   a usage line missing from spend fails `check`; a duplicate import
   adds nothing.
6. Live proof (4kg): one cheap real Claude call through the door (no
   fal: its balance is empty) shows its line in `spend/` and in the
   report; the backfilled report for 17 to 20 Dec, totals only, filed
   in `docs/verification/w-spend-log.txt`.

## Scope

In: `tools/lib/usage*.mjs`, the gateway's write path, `tools/spend.mjs`
(new), `tools/lib/spend*.mjs` (new), `spend/`, `package.json` (the
check script), tests, `docs/verification/w-spend-log.txt`.
Out: `tools/lib/model-door.mjs` except the one write hook if the
gateway write lives there; `org/knowledge-map.json`, pool files, packs,
`docs/briefs/`.

## Rules you need

Read `docs/briefs/lean-rules.md` (or `docs/briefs/attachments/
lean-rules.md` if it has moved) and follow it. Lines at most 80
characters; files under about 300 lines; functions under about 30.
Public repository: spend lines carry no client names (jobs are ids)
and no secrets. No Anthropic API key (4us). The door stays the only
way to a model (4tz).

## Branch and report

Branch `claude/w-spend-log` from the lead commit named in your prompt;
push only there; no pull request. Time limit 90 minutes. Report:
commit id, the report totals for 17 to 20 Dec by provider, the fal
reconciliation finding, test totals.
