# A legal must the client has none of (5dq)

Scenario run, 2026-12-31. No model is reachable: the real orchestrator
walk with scripted agents, one invented client, a website order.

The client answers "We have none." to the licence line:

```
WALK team row: ["the client has no licence. Nothing but the brief is made
until you answer this row. Their words: \"We have none.\""]
WALK waits: ["licence"]
WALK tasks run while waiting: 0
WALK team answers: true
WALK tasks run after the answer: 31
```

In the chat (`apps/web/tests/legal-must.test.ts`): a licence or permit
left unanswered keeps the brief not ready and payment shut; "none" is
taken and raises one row for our team; a licence number raises none.

Each part of the mend taken out turns its test red:

```
== A: engine hold removed
     × makes nothing while the row waits, then goes on 1879ms
      Tests  1 failed | 1 passed (2)
== B: chat no longer raises the row
      Tests  6 failed | 4 passed (10)
== C: mend back
      Tests  2 passed (2)
      Tests  10 passed (10)
```

The row holds everything but the client brief, for the whole client,
until the team answers it or the client gives the licence in the chat.
