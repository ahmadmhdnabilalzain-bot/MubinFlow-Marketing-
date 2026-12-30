# Owner's orders, sections 5 and 6: each point read in the code

Code read and run at `33bc8ff01` (newest head of
`claude/w-fourth-with-2`). No model was reachable and no service was
started. `skills/` and knowledge work: LATER.

## Verdicts

| Point | Verdict | What decided it (test or finding)            |
|-------|---------|----------------------------------------------|
| 5.1   | DONE    | leftover sets removed after the reading (A)  |
| 5.7   | DONE    | code and tests only; nothing started         |
| 5.8   | GAP     | web tests red here, green on main (B)        |
| 6.1   | DONE    | `mayConnect` opened: 25 tests red            |
| 6.2   | GAP     | answers that drop required lines (C)         |
| 6.3   | GAP     | 500 played clients pass; (C) is unplayed     |
| 6.4   | DONE    | floor refusals, then a line by line reader   |
| 6.5   | GAP     | two roads ask after payment (D, E)           |
| 6.6   | GAP     | browser wired; app road test is red (B)      |
| 6.7   | GAP     | as 6.6                                       |
| 6.8   | GAP     | made-up pages only, no real page             |
| 6.9   | GAP     | as 6.8                                       |
| 6.10  | GAP     | as 6.8                                       |
| 6.11  | GAP     | prompt line only, no test turns red (F)      |
| 6.12  | GAP     | the list shown can lack lines (C)            |
| 6.13  | DONE    | list check emptied: 19 tests red             |
| 6.14  | GAP     | (C) and (E) both reach the logo              |
| 6.15  | DONE    | intake-replay-nothing, all five sets         |
| 6.16  | DONE    | service-order, order-ask, licence-only       |
| 6.17  | DONE    | intake-every-line: `references` in each      |
| 6.18  | DONE    | client-examples: makers choose and say why   |
| 6.19  | DONE    | client-examples-steps: every seat reads them |
| 6.20  | GAP     | (C)                                          |
| 6.21  | DONE    | filled lines leave the missing list          |
| 6.22  | DONE    | floor, reader; intake-closing-read           |
| 6.23  | GAP     | link can be offered with lines skipped (C)   |
| 6.24  | DONE    | paid gate removed: 2 tests red; unpaid-doors |
| 6.25  | DONE    | start after payment removed: 5 tests red     |

Counts: 14 DONE, 14 GAP, 0 OWNER. No line is for the owner.

Limits of the DONE lines: 6.4, 6.18, 6.19 and 6.22 rest partly on what
a model is told or judges; no live model ran. 6.25 needs the host's
settings (order folder, search folder, jobs root, model) and has not
run on a real host. `order-machines.ts:97` still says logo making waits
for 4tr, which 4vp lifted.

Not confirmed: the list's note on 6.23, "two ways to pay with a list
not whole". I did not identify them.

## Gaps and the smallest mend

**(A) 5.1, 6.2. Mended after the reading, on this branch.** `paid`,
`paid-search` and `search-keywords` were question sets no chat starts.
`paid-search` and `search-keywords` are deleted with their Arabic.
`paid.json` stays as the lines the paid ads set is built from. The one
Google question that set lacked, the campaign types, is added there;
its Arabic is held in English. The landing page was already asked. The
five-services and parity tests refuse a set no chat starts.

**(B) 5.8, 6.6, 6.7.** Whole `apps/web` suite: 38 of 333 files fail,
16 tests red, 155 skipped. `ads-pages-ar`, `chat-silent-walk`,
`costs`, `demo-seed`, `first-shot` and `study` fail here (11 red) and
pass 35 of 35 on main `97cef1d34`. `chat-web` fails too; it is not on
main. The e2e files were not compared. Cause not traced. Merge proof
and proof on main are not done. Mend: trace and fix before the merge.

**(C) 6.2, 6.3, 6.12, 6.14, 6.20, 6.23.** `marketingLineSkipped`
(`marketing/src/marketing/services/intake-lines.ts`) matches words.
"Both please" for language skips the Arabic lines; "all of them" for
brand kit pieces skips licence, stamp and stationery lines; "all
platforms" skips each platform's account lines; "the bigger one" for
the package skips the video split. No test covers this. Mend: a line
that such a rule reads accepts only its named values or "none"; one
red test for each case.

**(D) 6.5.** A second review can choose to ask the client
(`tools/lib/second-read.mjs:23`, `approval-run.mjs:113`,
`visual-flow-make.mjs:238`, `worker-service/src/stops.ts:78-96`).
Mend: remove that road and its code.

**(E) 6.5, 6.14.** The logo order asks for a missing fact after payment
(`host-prod/src/logo-host.ts:95-105`). Payment does not run that check
(`logo-sheet.ts:56-75`). A public email answered "none, we use
WhatsApp" comes out missing. Mend: run the check before payment, then
remove the asking step.

**(F) 6.11.** The rule is one prompt line
(`runner/src/intake-stages.ts:219`). Replaced by "Ask everything at
once", the runner and marketing intake tests stay green. Mend: a test
that pins the rule, and a check that returns a reply listing several
questions.

## Runs

- `packages/signup`: 206 passed.
- `packages/marketing` intake, examples, consent, billing: 821 passed.
- `packages/host-prod` order and payment files: 36 passed.
- `apps/web` connect, paid and rights files: 148 passed.
- tools, five services and no email marketing: 72 passed.
- tools, client examples: 11 passed.

Every deliberate break was restored. The reading changed no product code. Mend (A) did; its runs:

- `packages/contract` 3807 passed; `packages/runner` 339 passed.
- `packages/marketing` 5136 passed, 4 failed (`chat-silence-order`,
  `client-act-5`); the same 4 fail without the change.
- `packages/host-prod` order, payment and intake files: 256 passed.
- `apps/web` pay, connect and chat files: 11 files pass.
- tools: chat, client, intake, Arabic and service files: 6 fail, the
  same 6 as without the change.
- every changed package type-checks.
- a stray set file, and the campaign line removed, each turn tests red.
