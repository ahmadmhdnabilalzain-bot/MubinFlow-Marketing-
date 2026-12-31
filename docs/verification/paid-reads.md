# A paid read before any order's job (31 December 2026)

A client sends a file, or gives a link, in the first chat. The sheet is
bought through the app's real door and model gateway; only the Claude
command under it and the page's download are stand-ins, and the host's
release gate is stood in open. No model, no money. Test:
`apps/web/tests/intake-paid-reads.test.ts`.

The fault: the talk on the sheet's points is a call nested in the same
job, and lost the intake's list of services and the mark that no brief
stands yet. It was refused and the whole sheet was lost.

With the mend (`tools/lib/usage.mjs`), the usage lines and the fact:

```
USAGE a file INT-intake-demo-bakery fact-sheet client-onboarding ok
USAGE a file INT-intake-demo-bakery fact-sheet account-manager ok
USAGE a file INT-intake-demo-bakery talk-points account-manager ok
BRIEF a file The bakery delivers in Dubai every morning. from document; opened
USAGE a link INT-intake-demo-florist fact-sheet client-onboarding ok
USAGE a link INT-intake-demo-florist fact-sheet account-manager ok
USAGE a link INT-intake-demo-florist talk-points account-manager ok
BRIEF a link The bakery delivers in Dubai every morning. from link; opened
  https://example.com/leaflet
```

Without the mend, the file's run (the link's is refused the same way):

```
usage refused: job INT-intake-demo-bakery: door refused: the call names no 
service
+   "the sheet was not made: usage refused: job INT-intake-demo-bakery: door 
refused: the call names no service",
```

`apps/web/tests/model-door-callers.test.ts` names every web file that
reaches the model door and every seat it hands out; a new caller, or a
seat taken somewhere new, turns it red.
