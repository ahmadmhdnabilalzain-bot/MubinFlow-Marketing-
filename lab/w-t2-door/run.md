# W-T2 door trace, 2026-12-20 (LEDGER 4sk)

## Live run (real maker calls, LEDGER 4sm)

`lab/w-t2-door/live.mjs` made two real Claude calls (cap USD 2) through
the door: a website first screen by the creative-director and a social
caption by the copywriter. `live-trace.jsonl` shows, per call, the agent,
model, cost, pack ids with hashes and the rules version. No paid judge
ran: the output judge step is held (4oj). The deterministic rule check
(ambition) ran on both answers and passed.

## Scripted trace

`node lab/w-t2-door/run.mjs` sends three agent calls and one refused
call through the real knowledge door and usage gateway. The model's
answer is scripted: the owner's judging hold (4oj, 4ok) refuses a real
Claude call (`ensureReferences` is not run, only the owner lifts the
hold), so no paid call was made and no cap was spent.

`trace.jsonl`: one line a call, with the agent, the pack ids and
content hashes, and the rules version it carried.

- website-first-screen: creative-director, 21 packs, rules 598ec78060cb
  (carries the UI bans module whole): ok.
- social-piece: copywriter, 15 packs, rules 17e05c1ce69a: ok.
- planted-breach: copywriter; the output judge (the ambition rule,
  4rb) stopped it and the call is filed as outcome "breach".
- planted-no-agent: a role that is not a roster agent was refused,
  unsent, and logged in door-refusals.jsonl.
