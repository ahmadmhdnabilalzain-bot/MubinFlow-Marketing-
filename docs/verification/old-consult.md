# Consults written before the talk rule (25 December 2026)

A record from before talks had channels and turns is read as it was,
and is never written that way again. The journal is not rewritten.

- Read: the store's one upgrade step (`stored-upgrade.ts`), run on every
  read and on replay, gives it the channel `consult` and no turns.
- A talk with no turns: nothing waits on it, no move is made in it, it
  confirms nothing. Open or answered, its asker never confirmed. An
  answered one's new talk carries the question and answer as an event.
- One that names a delivered or closed job is free. One with no job
  number is the client's: it holds every order not delivered, now or
  later, until asked anew and confirmed.
- A missing asker task frees nothing: the same seat asks anew. A seat
  no roster holds is kept under `was`, never asks, and the talk stays
  held. No successor is mapped. Either way the operations manager is
  told once, by talk and order, with a task.
- Tests: `tools/old-consult.test.mjs`, `old-consult-ruling.test.mjs`,
  `packages/host-pg/tests/old-consult.test.ts`.

## Walk on a copy of the site order (25 December 2026, no paid call)

```
opened: true
before: not delivered: 2 talk(s) not confirmed:
      51a09cff-b0de-4715-863a-c17b334f6c50 (operations-manager with
      account-manager, job not told, waits for operations-manager to ask it
      anew)
  678b2721-76a1-4aa8-84f6-fee3f47dccd9 (account-manager with web-developer,
      job not told, waits for account-manager to ask it anew)
asked anew: 2
after: not delivered: 2 talk(s) not confirmed:
      143c5688-9c8a-4742-89d5-800ca9eaa299 (operations-manager with
      account-manager, job not told, waits for account-manager)
  734601e5-3207-4470-8d01-a7ca03545648 (account-manager with web-developer,
      job not told, waits for web-developer)
again: 0
reopened: true
```

## The cards command, unpaid preflight, on the same order

Before (the branch's base): exit 2, `product store: damaged: ... line
425: does not play again (invalid-record)`. After: exit 0, the preflight
prints its call list and costs.
