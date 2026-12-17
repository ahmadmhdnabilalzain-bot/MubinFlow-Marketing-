# w-no-refunds (LEDGER 4no, 4ea), run on 2026-12-17

- `live.ts`, `live-run.txt`: the real billing service and sign-up flow on
  the real memory host and the real terms file. A logo order is paid and
  sealed; the sealed record cannot be edited or removed; delivery is held
  when the order's lines no longer match it; a provider reversal is only
  a notice; billing has no refund method; the terms hold every point.
- `planted-faults.txt`: each rule broken on purpose, the test that failed,
  the fault removed, the test passing again.
- No paid model call was made. Cost: none.
- Not run here: the Arabic gate for `signup.terms` (LanguageTool and CAMeL
  are not on this machine). Its Arabic shows in English until a record is
  filed (`apps/web/src/i18n/arabic-gate.ts`, `ARABIC_PENDING`).
