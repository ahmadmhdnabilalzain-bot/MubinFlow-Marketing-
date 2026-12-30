ROLE: WORKER

# Every road from the server to a seat really reaches the seat

Read `docs/briefs/day-30/0-common.md` first. Branch: the one you were
started on. Start from `claude/adoring-rubin-ijyjx6`.

## Why

The proof of step 2 stood the seats in above the model door. Below it a
real fault was found on 30 December: `claudeSeatDrafter`
(`packages/worker-service/src/support-draft.ts`) starts
`tools/claude-seat.mjs` with no service, so the door refuses the call
("the call names no service") before any seat is asked. No message a
client sends to support would be answered.

Repeat it: put a stand-in `claude` first on PATH (a script that notes it
was called and prints a result), unset `MF_USAGE_SERVICE`,
`MF_ORDER_FILE` and `MF_USAGE_ORDER`, and call the drafter.

## Do

1. **List every road** from `packages/host-prod/src`,
   `packages/worker-service/src`, `packages/runner/src` and
   `packages/arabic-gate/src` to a model: each spawn of a tool under
   `tools/`, each call through `tools/lib/claude-ask.mjs`, the usage
   gateway or a maker's API. Table: road, who asks, which seat, where
   its service, order file, job and role come from in production.
2. **One test that walks them all** with the REAL door and only the last
   program or the network stood in: `claude` on PATH, and the makers'
   HTTP at a local server. The environment is the server's own: none of
   the variables above set by the test. It fails where the seat is not
   reached. Name any road it cannot walk, with the reason; it goes red
   for a new road that is not in the list.
3. **Mend each refused road** at its cause, test first. The caller names
   what it knows; nothing is guessed and no door is loosened.
   - Support: the ask carries `order`. With an order, the service and
     the order file are that order's own. With none, the client asks
     something general: name all the services the client has bought, or
     where they bought none, all five of the agency. A website call
     needs its order file; a question with no order is no work on a
     website, so find how the door already says that (`preBrief`,
     scopes in `tools/lib/sector-bar-door.mjs`) and stop and report if
     it has no honest way.
   - `workServices.reply` in `org/gen-loop.json` says "website" for
     every reply: remove it once each reply names its own.
4. A refusal by the door on the server is our own fault, never the
   seat's silence and never the client's wait without a word: check that
   each road then raises one row to the team and tells the client of the
   delay as every other late work does.

## Out of scope

Paid calls (none, ever), `packages/marketing/src/marketing/services/
council-*`, the readers of verdicts, anything of tasks 3 to 5.

## Done when

The walk is green with every road reached, the suites of the touched
packages pass (in parts), types are clean, the table is in
`docs/verification/step2-proof/seat-roads.txt`, all is pushed. Report
within 30 minutes with the table even if not finished, then at the end:
roads found, refused before, mended, not walkable.
