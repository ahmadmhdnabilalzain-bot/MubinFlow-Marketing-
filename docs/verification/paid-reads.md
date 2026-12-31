# A paid read before any order's job (31 December 2026)

A client sends a file in the first chat. The sheet is bought through the
app's real door and model gateway; only the Claude command under it is a
stand-in, and the host's release gate is stood in open. No model, no
money. Test: `apps/web/tests/intake-paid-reads.test.ts`.

The fault: the talk on the sheet's points is a call nested in the same
job, and lost the intake's list of services and the mark that no brief
stands yet. It was refused and the whole sheet was lost.

With the mend (`tools/lib/usage.mjs`), the usage lines and the fact:

```
USAGE INT-intake-demo-bakery fact-sheet client-onboarding ok
USAGE INT-intake-demo-bakery fact-sheet account-manager ok
USAGE INT-intake-demo-bakery talk-points account-manager ok
FACT The bakery delivers in Dubai every morning. from document
Tests  11 passed (11)
```

Without the mend, the same run:

```
usage refused: job INT-intake-demo-bakery: door refused: the call names no 
service
+   "the sheet was not made: usage refused: job INT-intake-demo-bakery: door 
refused: the call names no service",
```

`apps/web/tests/model-door-callers.test.ts` names every web file that
reaches the model door and every seat it hands out; a new caller, or a
seat taken somewhere new, turns it red.
