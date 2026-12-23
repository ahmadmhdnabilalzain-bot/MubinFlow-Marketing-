ROLE: WORKER

# W-CACHE: the pool is paid for once, not on every call

## Goal

Owner (LEDGER 4uq): "optimize the tokens usage without affecting the
output"; "isnt there a way to do prompt caching or any smart way?
Because this way the cost will go really high with customers".

Facts the lead measured (20 Dec): the committed `usage.jsonl` files
hold 6,753 finished Claude calls from 17 to 20 Dec with 1.05 billion
input tokens and **0 cache reads**. A W-STUDY run reports the door puts
about 172,000 input tokens of pool in front of a call. Every service's
`rules` segment (carried whole on every call) holds all of
`LEDGER.md` (about 45k tokens) and `docs/ledger/rules-in-force.md`
(about 14k tokens). `tools/lib/model-door.mjs` (`anthropicSystem`)
already marks a prefix with `cache_control`, and
`tools/door-cache.test.mjs` exists, so caching is designed but does not
show in the meters.

## Part A: caching that works on every call path (output unchanged)

1. Find every Claude call path (the door scan,
   `tools/lib/door-scan.mjs`, lists them; at least `claude-ask.mjs` and
   `packages/runner/src/sdk-session.ts`). For each, find out by a live
   call whether the cache is hit (cold call writes, a repeat within 5
   minutes reads) and whether the usage line records it.
2. Fix what stops it: a prefix that is not byte-identical between
   calls of one service (timestamps, ids, order data, unstable file
   order, the role text placed before the pool), a path that drops
   `cache_control`, a meter that drops the cache fields, a prefix
   shared by no two calls. Rule: the bytes before the cache mark are
   the same for every call of one service, whatever the role, order or
   step; everything that varies comes after it.
3. Every usage line records `cacheRead` and `cacheWrite`; the cost in
   `tools/lib/usage-meter.mjs` prices them from
   `tools/lib/usage-prices.json` (add the cache rows if absent, with
   their source and date).
4. Where calls of one service come more than 5 minutes apart (a
   client's order over a day), measure whether the 1-hour cache costs
   less than the 5-minute one for a realistic order (one order's steps
   from `jobs/mubinflow-ae-site` usage lines) and use the cheaper; say
   which and why in the report.
5. Tests with planted faults: a varying byte in the prefix fails; a
   call path without the cache mark fails the scan; a usage line
   without the cache fields fails.

## Part B: carry less, only when proven equal

6. Measure the door's size per service (rules whole + map). Then try
   one change: the rules segment carries `rules-in-force.md` and the
   full text of only the ledger entries that govern that service (the
   map's own service lists and `org/ledger-map/` say which), not the
   whole `LEDGER.md`; the rest stays reachable through the map and
   `pool.mjs read`. Lead-conduct entries (sessions, workers, the lead's
   own steps) are not carried to agents.
7. Accept Part B only on an A/B proof: 12 seat calls (4 each for
   website, logo-and-identity, social-content; real roles and real
   order text from `jobs/` or `lab/`), old door against new door, both
   judged by the existing bar judge (`tools/lib/bar-judge.mjs`) blind
   to which is which. Accept when the new door scores no lower on any
   call and no rule-bound fault appears (copy gate, ui bans, no "AI",
   no compliance claim). If it fails, leave Part B out and report the
   numbers.

## Done when

Part A done and tested; Part B either accepted with its A/B or left
out with its numbers; a live proof (4kg) filed in
`docs/verification/w-cache-run.txt`: for one service, 1 cold and 3 warm
calls on each call path with the cache read and write counts and the
cost from the meter, and the per-service door sizes before and after.
Keep the live spend small: no more than about 40 Claude calls in all.

## Scope

In: `tools/lib/model-door.mjs`, `tools/lib/claude-ask.mjs`,
`tools/lib/usage*.mjs`, `tools/lib/usage-prices.json`,
`packages/runner/src/sdk-session.ts` (and its tests),
`tools/door-cache.test.mjs` and new tests, `org/knowledge-map.json`
(Part B only), generated pool files, `docs/verification/w-cache-run.txt`.
Out: packs, `LEDGER.md`, `HANDOVER.md`, `CLAUDE.md`,
`tools/lib/build-role.mjs`, `skills/*/owner-terms.md` (another unit is
merging them).

## Rules you need

- Copy and follow `docs/briefs/attachments/lean-rules.md`.
- Lines at most 80 characters; files under about 300 lines; functions
  under about 30; British spelling; public repository.
- The door stays the only way to a model (4tz): no call path around it.
- No claim of compliance or certification anywhere; UAE only (4fq).

## Branch and report

Branch `claude/w-cache` from the lead commit named in your prompt;
push only there; no pull request. Time limit 120 minutes. Report:
commit id; per call path, what was wrong and the fix; the cache
numbers of the live proof; Part B's A/B table and verdict; test totals.
