# w-pay-hold-monthly (LEDGER 4nq, 4nr), run on 2026-12-17

- `live.ts`, `live-run.txt`: the real billing service on the real memory
  host takes a UGC request through every state (held, taken on a
  creator's acceptance, quiet creator warned and the request reopened,
  nobody by the deadline so the hold is let go, money taken 0). The
  real Stripe and Telr adapters make their calls against a recorded
  seam: no network, no real money.
- `part2-run.txt`: the real price rows (the same figures, now per
  package) and the 4nr test passing on the real pages.
- `planted-faults.txt`: each rule broken on purpose, the test that
  failed, the fault removed, the test passing again.
- No paid model call was made. Cost: none.
