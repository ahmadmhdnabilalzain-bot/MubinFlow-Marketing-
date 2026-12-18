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

## Second run: a file sent again, and a read and a brief made again

Run on 18 Dec 2026 (LEDGER 4kg, 4pt: am-6 and am-7), `run2.sh`.

**The case.** The same fictional order, but its signed intake now holds
`Favicon 32px PNG` **four times** (the first send unread, three later
sends read): 12 sends, 8 distinct files, all read. This is the shape of
the real order (a favicon sent four times, read=false on the first
send). The order was opened again, so `order.json`, `order.json.store/`,
`docs/` and `runs/` are now this run's (the first run's are in git
history; its `output.txt` section and `usage.jsonl` stay).

| Step | Result |
|---|---|
| `init`, `make business-read` | filed and signed, USD 0.1104 (plain `S1`..`S5` first time) |
| `make client-brief` | made, signed by account-manager, awaiting the client, USD 0.8312 |
| `make business-read` (again) | allowed, nothing downstream had used it: the old read kept in `superseded/`, logged in `order.remakes`, USD 0.1632 |
| `make client-brief` (again) | made again, the old brief and its records kept in `superseded/`, USD 0.7510 |

**What the run shows.** The shared material the client-onboarding agent
was given (`runs/client-brief-client-onboarding-start.jsonl`) says
`8 sent, 8 read, 0 could not be read`, lists `Favicon 32px PNG (read)`
once, and says `Some files were sent more than once (12 sends in
all); a file is read when any send of it was read, and a count of
sends is not a count of files.` No line says `NOT read`. Neither brief
calls the favicon unreadable or states a wrong count, so no revision was
needed; the revision path is proved by
`tools/visual-flow-make-am6.test.mjs`, where the fault is scripted.
`order.json` holds two `remakes`: the business read and the brief.

**Cost.** Eight metered Claude calls in `usage-2.jsonl` (the `unknown`
lines are the pending marks written before each call; the call's line
follows it): USD 1.8559 in all.

**Store numbers.** The product store assigned `C-0001` to the client
file; it is written `C-9999` in `order.json.store/store/` here and the
line checksums were recomputed, so the store still reads (41 lines
checked).

## Third run: a contradiction in the signed intake (am-8)

Run on 18 Dec 2026 (LEDGER 4kg, 4pt: am-8), `run3.sh`, agents on
`--model claude-sonnet-5-5`. Its order is `order-3.json` (the earlier
runs' files are untouched); its read is `docs/business-read-3.md`, the
two agent runs are `runs-3/`, the cost is in `usage-3.jsonl`.

**The case.** The same fictional order, `intake-3.json`: the signed
intake now holds an early line, `Early offer line`: "The Sahra gift box
subscription is live now and taking orders.", and a later one,
`Corrected later`: "Correction from the client: the gift box
subscription is not live yet; it launches after Ramadan 2027, so the
website must not say it is live."

| Step | Result |
|---|---|
| `init` | order opened from the contradicting intake |
| `make business-read` | filed and signed, USD 0.1299 |

**What the run shows.** The filed read does not state the product as
live. It says `Offer status: the Sahra gift box subscription is not
live. It launches after Ramadan 2027, and the site must not say it is
live. The client's correction replaces the earlier line.` and S4 says
it is "never as live". The read's todo now says the latest client
statement wins. The account manager signed the first version, so the
live run did not need a revision; the revision path (reviewer asks for
changes, strategist revises with the words, signed; refused after three
versions with the last words; a failed remake keeps the filed read) is
proved by `tools/visual-flow-make-am8.test.mjs`.

**Cost.** Two metered calls in `usage-3.jsonl`: USD 0.1299 in all
(strategist 0.0588, account manager's review 0.0711).

**Store numbers.** The store assigned `C-0001`; it is written `C-9999`
in `order-3.json.store/store/` and the line checksums were recomputed
(sha256 of the line without `sum`, first 32 hex digits), as before.
