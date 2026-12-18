# Planted faults (LEDGER 4kg): w-flow-make

Each fault was planted in the code (the rule line made inert), the test
file `tools/visual-flow-make.test.mjs` was run and had to fail, then the
fault was removed and the file run again (15 pass, 0 fail). Run on
18 Dec 2026.

| Fault planted | Tests that failed |
|---|---|
| F1 unknown artifact accepted | the rules: an artifact the command does not make is refused with a cod; make is refused for an unknown artifact and for one it does not make;  |
| F2 unsupported artifact accepted | the rules: an artifact the command does not make is refused with a cod; make is refused for an unknown artifact and for one it does not make;  |
| F3 second business read allowed | the business read is made once: allowed only when the order has none |
| F4 sign-off without the typed word | the rules: a business read has five statements, a verdict is the first; the brief waits for the client: the typed word signs, nothing else, an |
| F5 wrong word signs | the rules: a business read has five statements, a verdict is the first; the brief waits for the client: the typed word signs, nothing else, an |
| F6 an agent signs for the client | the rules: a business read has five statements, a verdict is the first; the brief waits for the client: the typed word signs, nothing else, an |
| F7 brief signed without the client | the brief waits for the client: the typed word signs, nothing else, an; the Arabic confirming word signs, as the intake's own confirm takes it; council --preflight passes once the three are made and signed, and ref |
| F8 no work without a signed business read | no client work without a signed business read |
| F9 usage metered under the wrong job | each agent call is metered under the order's job number and the order |
| F10 a non-Claude model accepted | a trial may run the agents on one named Claude model, and no other ven |
| F11 a read with too few statements accepted | the rules: a business read has five statements, a verdict is the first; a read the account manager returns, or one that is too short, is not f |
| F12 a verdict anywhere in the reply | the rules: a business read has five statements, a verdict is the first |
| F13 no Arabic name needed | a model call needs the order's job number and folder; the Arabic name  |
| F14 assessment before the signed brief | the brief waits for the client: the typed word signs, nothing else, an |
| F15 no limit on returns | a document returned past the run limit is not filed, and a person deci |

After the last fault was removed: `# pass 15`, `# fail 0`.
