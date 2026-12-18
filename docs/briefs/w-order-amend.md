ROLE: WORKER

# w-order-amend: a client amends an open order (LEDGER 4py)

## Goal

A client who changes facts after steps have begun (adds, removes,
renames or changes the status of products, pages or services) gets
the change registered in the order through code, for every client.
Today `reintake` only works before any step. The mubinflow.ae order
needs this now: its signed brief says "Six sector products (coming
soon, cards only)" and the owner, as our client, named the six on
14 December (LEDGER 4ir). The order must carry those names from the
order's own record, not from a special case for our site.

## Done when

1. `node tools/visual-flow.mjs amend <order.json> --said "<client
   words, verbatim>" --by "<name>" --changes <changes.json>` exists.
   Put the logic in a new `tools/lib/visual-flow-amend.mjs`;
   `tools/visual-flow.mjs` only gains the command's dispatch (it is
   over 300 lines: add no more than the dispatch lines; if you can,
   move something small out to bring it back under 300).
2. `changes.json` is `{ "changes": [ { "kind": "product" | "page" |
   "service", "action": "keep" | "change" | "remove" | "add",
   "name": "...", "was"?: "...", "status"?: "live" | "next" |
   "coming" } ] }`. Every change names its item; a change without a
   name, an unknown kind or action, an empty `--said` or `--by` is
   refused with a plain message. Refused input changes nothing.
3. The order records `amendments: [{ date (UAE), by, said, changes }]`
   in the order file, through the same order store and audit trail
   the other commands use (look at how `signoff`, `go` and
   `reintake` write the order; follow the same path, never a raw
   write that skips the audit). The client's words are kept verbatim.
4. `suiteRecordOf` (tools/lib/visual-flow-council.mjs) applies the
   order's amendments over the signed brief: a product `add` or
   `change` with a status puts it in live, next or coming by name; a
   `remove` takes it out. A counted service line ("Six ... (coming
   soon)") is no fault when the amendments name coming products; it
   still throws (am-13) when they do not. Remove the special case
   `order.job === 'agency-only' ? comingNames()`: our own order reads
   its six names from its amendment like any client. Keep
   `org/mubinflow-family.json` and `tools/lib/family.mjs` as they are
   (the 4is gate uses them).
5. Export `amendmentsText(order)` from the amend module: a short plain
   text of every amendment (date, by, said, changes) for the shared
   order context. Do not edit `tools/lib/order-context.mjs`; the lead
   wires it in.
6. Tests in a new `tools/order-amend.test.mjs`, each test name
   starting "4py:": the command records an amendment; each refusal;
   `suiteRecordOf` with add, remove and status change; the counted
   line resolved by an amendment; the counted line still throwing
   without one; our-site order getting its six names only from an
   amendment. Plant each guard (break it, see the test fail, restore)
   and list the plants in your report.
7. A dry run on a copy of the real order: copy
   `jobs/mubinflow-ae-site/` from branch `origin/claude/w-site-mubinflow`
   into a scratch folder outside the repo (git show / git archive,
   never check out that branch), run `amend` with the owner's words
   below and the six names as coming products, then print
   `suiteRecordOf` for the copy. File the command, its output and the
   printed record in `lab/w-order-amend/output.txt`. No paid call.

Owner's words for the dry run (`--by "MubinFlow owner"`): "6 coming
soon products and 2 live (mubinflow marketing and mubinflow for
insurance brokers)" plus the six names: MubinFlow - Projects
Management, MubinFlow - Legal, MubinFlow - F&B, MubinFlow - Event
Management, MubinFlow - Facilities Management, MubinFlow - Factories.
Take the exact names from `org/mubinflow-family.json`.

## Files

In scope: `tools/lib/visual-flow-amend.mjs` (new),
`tools/visual-flow.mjs` (dispatch only), `tools/lib/visual-flow-council.mjs`
(`suiteRecordOf` and its helper only), `tools/order-amend.test.mjs`
(new), `tools/council-flow.test.mjs` and `tools/family-suite.test.mjs`
(only where the removed special case changes an expectation; never
weaken a test, change it to the amended path), `lab/w-order-amend/`.

Out of scope: `tools/lib/make-concept*.mjs`, `tools/lib/order-context.mjs`,
`tools/lib/concept-facts.mjs`, `org/mistakes-of-agents.json`, the
contract package, anything on the real order. Another worker is
editing the make-concept files right now.

## Rules

- Lines at most 80 characters, functions about 30 lines, files about
  300. British spelling. No client names or figures beyond the trade
  name. No paid or network calls.
- Checks before you report: `node --test tools/*.test.mjs`,
  `node tools/check-lines.mjs`.
- Do not commit or push. The lead reviews and commits.
- Time limit: 45 minutes. If the order store makes point 3 harder than
  expected, stop and report what you found rather than write around it.

## Report

Files changed, what each does, the plants, the check output, the
dry-run record, and anything you could not do.
