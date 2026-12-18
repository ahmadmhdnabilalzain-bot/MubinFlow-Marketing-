# Live run: `make` checks the document against the intake record

Run on 18 Dec 2026 (LEDGER 4kg, 4pt: am-4 and am-5). Unit: w-make-facts.

**The case.** A fictional UAE business, Sahra Date Kitchen (a family
date and pastry kitchen in Sharjah, an upgrade of a one-page site), job
`C-9999-J002`, order `sahra-site`. Its signed intake `intake.json` is
the repository's signed-intake test kit with **eight uploads, all read**,
a `Favicon 32px PNG` among them. The real order
`jobs/mubinflow-ae-site` was not touched.

**What ran** (`output.txt`, steps of `tools/visual-flow.mjs`, agents on
`--model claude-sonnet-5-5`):

| Step | Result |
|---|---|
| `init` | order opened from the signed intake |
| `make business-read` (1st, 2nd try) | refused by the shape rule: the strategist wrote its statements as `**S1.**` in bold; nothing filed |
| `make business-read` (after the todo asked for plain `S1`..`S5`) | filed and signed, USD 0.0997 |
| `make client-brief` | made by client-onboarding, signed by account-manager, **awaiting** the client, USD 0.7157 |

**What the run shows.** `runs/client-brief-client-onboarding-start.jsonl`
holds the shared material the maker was given: `Files the client
uploaded (the signed intake's record): 8 sent, 8 read, 0 could not be
read. Each: ... Favicon 32px PNG (read) ...` and the line that a filed
document says nothing of tools or session. The brief it made states no
wrong count and calls no file unread, so the new check passed it
without a revision: the revision path is proved by the tests
(`tools/visual-flow-make-facts.test.mjs`), where the fault is scripted;
a live model does not make the same slip on demand.

**Cost.** Six metered Claude calls in `usage.jsonl`, USD 0.9078 in all
(three strategist tries on the read 0.0603 + 0.0320 + 0.0390, the
account manager's read review 0.0607, the brief 0.5937 and its
sign-off 0.1220).

**Change made while running.** The first two tries showed the strategist
bolding `**S1.**`, which `readShapeProblems` refuses. The business-read
todo (`tools/lib/make-text.mjs`) now asks for plain `S1`..`S5`, no bold,
no list mark. The third try passed.

**Where each thing is.** `order.json`: the order (`businessRead`,
`records`, `awaiting`). `order.json.store/`: the product store.
`docs/`: the business read and the brief. `runs/`: every tool call
of every run (the first two business-read tries were overwritten by the
third; their cost is in `usage.jsonl`). `usage.jsonl`: copied from the
jobs folder, outside the repository.
