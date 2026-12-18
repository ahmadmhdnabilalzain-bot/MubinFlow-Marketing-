ROLE: WORKER

# w-counted-gate: the counted-group rule at the gates, not the store

## Goal

The am-13 rule (a brief may not count products or services without
naming them) was put into the client-brief zod schema
(`packages/contract/src/marketing-art-client-brief.ts`, `namedText`).
The schema is also what replays an order's stored records, so every
existing order whose signed brief holds a counted line now opens as
"product store: damaged". A rule tightened today must never break a
record signed earlier. Move the rule to where new documents are made
and signed, and add a guard so no future schema change can break
stored orders unnoticed.

## Done when

1. The client-brief schema no longer refuses a counted line:
   `serviceLines` and `heroStock.product` go back to plain text
   fields. Keep `packages/contract/src/marketing-counted-group.ts`
   (`isCountedGroup`, still exported from the contract index).
2. A newly made or revised client brief with a counted line is
   refused at make time. Find where the client-brief document's own
   faults are checked when the step runs (start from
   `tools/lib/make-rules.mjs`, `tools/lib/visual-flow-make.mjs` and
   the make gates they call; follow how other client-brief content
   faults are reported) and add the counted-line fault there, with a
   message that asks the client for the names (am-13). The intake
   gate check (`tools/lib/intake-gate.mjs`, `countedGroupProblems`)
   stays as it is.
3. The contract tests that expected the schema to refuse a counted
   line move to the make gate: same cases, same strength, now on the
   gate. Names keep "am-13".
4. A new guard test, `tools/store-replay.test.mjs`, name starting
   "schema change:": every order store committed in this repository
   (each `jobs/*/order.json.store` and any test fixture store you find)
   opens and replays without a damaged record under the current
   contract. Prove it: put the counted rule back in the schema, see
   the guard fail on a fixture holding a counted line (add such a
   fixture store if none exists, built the way existing test stores
   are built), restore.
5. Checks pass: `node --test tools/*.test.mjs`, contract
   `npx tsc --noEmit -p .` and `npx vitest run` in
   `packages/contract`, `node tools/check-lines.mjs`,
   `npm run -s gen:check` (run `pnpm gen` if the index changes).

## Files

In scope: the contract client-brief schema and its test, the contract
index if gen changes it, the make-gate file(s) you identify for the
client-brief, `tools/store-replay.test.mjs` (new), a fixture store if
needed.

Out of scope: `tools/lib/visual-flow-council.mjs`,
`tools/lib/visual-flow-amend.mjs`, `tools/lib/make-concept*.mjs`,
`tools/lib/order-context.mjs`, `tools/lib/concept-facts.mjs`,
`org/`, anything under `jobs/` (read only), `LEDGER.md`.

## Rules

- Branch: claude/keen-hawking-l3f8cw (working tree only; the lead
  commits). Report to the lead in this session.

- Lines at most 80 characters, functions about 30 lines, files about
  300. British spelling. No paid or network calls.
- Never weaken a test: a case removed from one place is added, as
  strong, in the other.
- Do not commit or push. The lead reviews and commits.
- Time limit: 40 minutes. If the make gate for client-brief content
  cannot be found or is not where faults are checked, stop and report
  what you found.

## Report

Files changed and why, where the gate lives, the guard's plant, the
check output, anything you could not do.
