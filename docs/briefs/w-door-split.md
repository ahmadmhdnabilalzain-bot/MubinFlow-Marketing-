ROLE: WORKER

# W-DOOR-SPLIT: each service door carries only its own owner rules

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

Today every service's `order-steps` segment carries the same
`docs/ledger/rules-in-force.md`: every owner rule ever given, about
79,000 characters, in each of the six services. A website agent
reads social-campaigns pricing rules, session rules for the lead
("always use sub sessions"), roster history and repository rules.
The owner's rule (LEDGER 4vn): a service's door carries only the
owner rules that bind that service's client work, as short rule
cards. Lead and process rules never enter a door.

## Done when

1. `org/ledger-scope.json` gives every LEDGER id one scope:
   `"lead"` (session, repo, delegation, tooling, history: never in a
   door), `"all"` (binds client work in every service), or a list of
   service ids from `org/knowledge-map.json`. Every id in LEDGER.md
   has an entry; a test fails on a missing or unknown id or service.
2. The generator writes one digest per service,
   `pool/<service>/order-steps/docs/ledger/rules-in-force.md`, holding
   only `"all"` rules plus that service's own, in rule-card form:
   one line a rule, `- <id>: <imperative rule>` (do / never / check),
   no dates, no history, no titles that are not rules. The card text
   is generated from the entry's rule line; where an entry has none,
   `org/ledger-scope.json` may carry a `card` override (at most 160
   characters) written by you from the entry's own words only.
   Order: ambition and quality rules first, then honesty and limits
   (the door A/B showed the judge rewards that order, 4rb).
3. A check fails when a service door holds a rule scoped to another
   service or to `"lead"` (add it to `node tools/pool.mjs audit
   --full` as a new numbered check, PASS/FAIL like check 8).
4. The ingest gate (`pool.mjs ingest-check`) requires a scope entry
   for every new LEDGER id, so new rules enter cleanly (4uv).
5. Door sizes before and after, per service, are in
   `docs/verification/w-door-split.txt`; lower every ceiling in
   `org/door-size.json` to the new size plus 5 per cent.
6. Live proof, same day: reuse `tools/door-ab.mjs` (scope door-ab,
   4vh) with arm A = today's door and arm B = the split door, one
   brief per service (6), Sonnet makers, one Opus judge each. Cap
   USD 12. B must win or tie at least 4 of 6 and have no gate fault A
   lacks; if not, report the judge's reasons and stop without
   switching. File the result in the same verification file; briefs,
   answers and judge notes go to git-ignored `lab/private/door-split`.
7. `node --test tools/*.test.mjs` for the files you touched,
   `node tools/check-lines.mjs`, `node tools/build-pool.mjs --check`,
   `node tools/pool.mjs audit --full` and the ledger-map test pass.

## Files

In scope: `tools/lib/ledger-digest.mjs`, `tools/build-pool.mjs` and
its libs, `tools/lib/pool-audit*.mjs`, `tools/lib/pool-ingest-check.mjs`,
`tools/lib/door-ab*.mjs`, `org/ledger-scope.json` (new),
`org/door-size.json`, their tests, the verification file.
Out of scope: `LEDGER.md`, `HANDOVER.md`, `docs/briefs/`, packs under
`skills/`, app code. The whole-ledger `docs/ledger/rules-in-force.md`
stays for the lead and the pool audit; only the per-service copies
change.

## Decisions made

- When unsure whether a rule binds client work, scope it to the
  services it names; `"all"` only when it binds every deliverable
  (UAE only 4fq, British spelling, no compliance claims, honesty).
- Never shorten a rule's meaning to fit a card; use the override.
- No sub-sessions. No contact with anyone; no Anthropic API key or
  batch route (4us): calls go through the existing door as door-ab
  does.

Branch `claude/w-door-split`; push there only; no pull request. Time
limit 90 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: sizes before and after, the A/B totals and three judge
reasons, the checks run with their results, and anything left open.
