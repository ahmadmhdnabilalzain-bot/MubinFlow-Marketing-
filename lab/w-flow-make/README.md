# Live run: `make` and `signoff` (LEDGER 4kg, 4lc, 4jz, 4lm)

Run on 18 Dec 2026 by `run.sh` (every step is a command of
`tools/visual-flow.mjs`; nothing was written by hand). Unit: w-flow-make.

**The case.** A fictional UAE business, Nakhla Tea Rooms (a family tea
room and pastry kitchen in Sharjah, an upgrade of a one-page site). Its
signed intake `intake.json` is made with the repository's signed-intake
test kit, because the intake chat is not part of this unit. Its "current
site" is `https://example.com/`, so the assessment says that it is a
placeholder.

**What ran** (`output.txt`):

| Step | Who | Result |
|---|---|---|
| `init` | the flow tool | order opened from the signed intake |
| `make business-read` | marketing-strategist writes, account-manager signs | `docs/business-read.md`, five S-statements, on the order as `businessRead` |
| `make client-brief` | client-onboarding makes, account-manager signs | `docs/client-brief.json`, **awaiting** the client |
| `signoff client-brief --typed تم التأكيد` | the client's typed word | brief signed; the Arabic confirming word is taken as the intake's own confirm takes it |
| `make assessment-website` | web-developer makes, operations-manager signs | `docs/assessment-website.json`, signed |
| `council --preflight` | the flow tool | **refused by the owner's judging hold** (see below) |
| `next` | the flow tool | `council-record`: the chain a council needs is signed |

**Cost.** Six metered Claude calls, USD 1.2854 in all, in `usage.jsonl`:
each line carries the job `C-9999-J001`, the order `nakhla-site`, the
step, the role, `anthropic` and the model. The jobs folder is outside
the repository; `usage.jsonl` is copied from it. Earlier runs of the
same day, made while the code was built, are not filed (about USD 3).

**Models.** The agent files of account-manager and client-onboarding name
Opus; a worker runs Sonnet (LEDGER 4ge), so every call here was made with
`--model claude-sonnet-5-5`. The step records and usage lines name the
model that answered. The `start` event in `runs/*.jsonl` still shows the
agent file's own model: the runner writes it before the override.

**Where each thing is.**

- `order.json`: the order, with `businessRead`, `records` (one record
  for each run: make, sign-off, and the client's typed sign-off), `signed`.
- `order.json.store/`: the product store on disk (the same folder the
  delivery commands keep): the agents' documents, the intake and account
  facts the tool host judged them against, the job history, the audit.
- `docs/`: the business read and the two signed documents.
- `runs/`: every tool call of every run, scrubbed by the runner.
- `faults.md`: the planted faults and the tests that failed.

**What is not shown, and why.** `council --preflight` through `main` is
refused while the owner's judging hold is on (4oj, 4ok): `main` refuses
every command but `init`, `paid`, `next`, `reintake`, `make` and
`signoff`. It was not run around the hold. The preflight is proved by
`tools/visual-flow-make.test.mjs` (`council --preflight passes once the
three are made and signed, and refuses when any is missing`): before the
products it says "client-brief is not signed off" and "assessment-website
is not signed off"; while the brief awaits the client it still says
"client-brief is not signed off"; once all are made and signed none of
those reasons is left. The live `next` above shows the same chain.

**Limits.** The business read is a text product with no artifact in the
lifecycle: its writer and its signer are fixed in
`tools/lib/make-rules.mjs` (strategist, account manager). The assessment
of a site that does not exist is as thin as the site.

Note (lead, 2026-12-18): the run used job number C-0099-J001;
after the run every file here was renamed to C-9999-J001, the
number kept for fictional clients (LEDGER 4cg). Nothing else changed.
