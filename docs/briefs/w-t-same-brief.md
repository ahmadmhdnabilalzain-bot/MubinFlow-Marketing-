ROLE: WORKER

# W-T3: one rule set and one brief for every agent (LEDGER 4su)

Branch: claude/w-t-cost (yours), merge origin/claude/keen-hawking-l3f8cw
first. Push only there. No pull request. Time limit: 3 hours.
Report to the lead session session_01CnH9worjd2ZkRvrkfhLwFb.

## Goal

Owner: "its not just who makes the design. everyone involved need to
have the same guidelines and brief". Every agent that touches an
order carries the same full rule set and the same signed brief.

## Done when

1. The agent door (tools/lib/agent-door.mjs, org/agent-door.json)
   attaches to every model call:
   - the FULL rule set: docs/standards/ui-bans.md, ui-bans-2.md and
     ui-bans-3 text once W-K lands them (read whatever of these exists
     on keen; a test lists the expected files and fails while one is
     missing, so the gap stays visible), plus the rules module W-K
     builds, for every role, not a per-role slice;
   - when the call names an order (job), that order's signed brief
     with every amendment (the client-brief.json and amendments the
     flow files), in full.
2. The door refuses the call if the call names an order and the brief
   is missing, unsigned, or older than its latest amendment; and
   refuses any call without the rule set.
3. The usage trace adds `brief sha256` and keeps `rules version`.
4. `tools/lib/order-consistency.mjs` + test: given an order's trace,
   fail if two calls show different rules versions or brief hashes
   (unless an amendment between them explains the brief change).
   Planted faults: a seat with an old brief, a seat with no rules,
   a seat with a sliced rule set.
5. Door scan still finds no bypass anywhere (seats used by intake,
   adjust chat in apps/web/src/server/chat-people.ts must go through
   the door too: they use sdkSession directly today; wrap them with
   packages/runner/src/door-session.ts).
6. Live run (4kg), cap USD 1: one scratch order copied from a lab
   fixture (never jobs/mubinflow-ae-site), three different seats
   (writer, account-manager, web-developer) each make one real
   Sonnet call; file the trace and the consistency check output at
   docs/verification/w-t3-same-brief.txt.

## Out of scope

LEDGER.md, HANDOVER.md, org/ledger-*, docs/standards/*,
tools/check-ui-bans.mjs (W-K owns it), the judging hold.

## Checks

- node tools/check-lines.mjs
- node --test tools/agent-door.test.mjs tools/order-consistency.test.mjs
  tools/done-gate.test.mjs
- packages/runner vitest; apps/web tsc

## Report (LEDGER 4st)

Per claim: the command, its filed output path, the live run path,
every gap. Any gap means "not done".
