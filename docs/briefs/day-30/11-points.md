ROLE: WORKER

# The owner's orders, each point read in the code

You check, you change no product code. Version: `claude/w-fourth-with-2` at
87fa3b8402 (tasks 1 to 3 joined). The list: `docs/owner-orders.md`; the
owner's own words behind each point: LEDGER.md (search the point's subject,
rows 5db to 5eo). The lead's message names your sections.

For each point that is not `yyyy`:

1. The rule in one line, from the owner's words, not from the list's note.
2. Where the code does it: file and line, on every road that can reach it
   (web app, API, worker, tools, each of the five services).
3. The test that turns red without it: name it, run it. No such test: say so.
4. A search for anything against it: old roads, copies, prompts, texts.
5. A verdict: DONE (all of 2 to 4 hold), GAP (what is missing, file and line,
   the smallest mend), or OWNER (only the owner can say).

- Doubt is a GAP. A comment, a brief or a report is no evidence; code and a
  run are. Never weaken a rule to call it done.
- No model is reachable: `ANTHROPIC_BASE_URL=http://127.0.0.1:9
  NO_PROXY=127.0.0.1,localhost`. Never run host-prod six-orders.test.ts.
- `skills/` (the old pool) and the knowledge work are outside: name them
  LATER, not GAP.
- Send each GAP the moment it is found, one message, with its mend. The lead
  hands it to a builder.
- Report: a table in `docs/verification/task3-proof/points-<sections>.md`
  on your own branch, 80 characters a line, no client name, no figure of a
  client. Then a message: counts, the GAPs, the OWNER lines. Limit 100
  minutes; the first GAPs within 30.
