# The `order` group is ready to judge (LEDGER 4me, hold 4sm)

Group `order` of `org/client-arabic/` holds 27 lines a client of a
website order reads: the step names, "your turn", "we are working on",
the reminders, the pause, the five-minute lock and the closing line.

Done without the paid seats (nothing spent, no record filed):

- The free half of the gate finds nothing in it: the engine's checks,
  the bilingual-terms check, the house rules (spoken words, Latin
  punctuation), the dialect markers and slot parity. One finding was
  fixed first: `pick-locked` now keeps `UTC` as the English does.
- The same is true of the groups `refusal`, `rounds`, `zip`, `live`,
  `hosting`, `outside` and `delay` (the four file names in `zip` now
  start with a right-to-left mark).
- The test `packages/arabic-gate/tests/order-ready.test.ts` keeps it so,
  and shows a spoken word, a lost term and a Latin comma are caught.
- The English fallback is served until the record passes, so a client
  loses nothing while the gate is held.

When the hold on judging is lifted:

```
node tools/arabic-gate.mjs run client:order --job <job> \
  --jobs-root <dir>
```

then add `order` to `org/client-arabic/gated.json`. The record is filed
in `org/client-arabic/records/client_order.json`, and
`packages/arabic-gate/tests/client-arabic.test.ts` checks it against the
text. The lines, with the English beside them, are in
`docs/verification/arabic-gate-queue.md`; the free findings of every
other group are in `docs/verification/arabic-precheck.txt`.
