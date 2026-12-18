ROLE: WORKER

# w-live-mark: Live mark, signed names, amendments in the order context

Branch: claude/keen-hawking-l3f8cw (working tree only; the lead
commits). Report to the lead in this session.

## Goal

Three small owner rules land in code, for every order:

1. **4qa, Live mark.** Every product whose status in the order is
   live shows a visible "Live" mark, just as coming-soon products show
   "Coming soon" (4is). A product that is not live (next or coming)
   never shows a Live mark. Status comes from the order's suite record
   (`suiteRecordOf`: signed brief plus amendments), never from memory.
2. **4qa, names.** Live products keep the names the order's record
   gives them. In `org/mubinflow-family.json` the two live entries take
   the signed names "MubinFlow for Insurance Brokers" and "MubinFlow
   Marketing"; the six coming-soon names stay as they are. Marketing's
   `state` there becomes "next" (the signed brief has it not live yet),
   and the file's note keeps saying the order's record wins on status.
3. **4py (c), amendments shared.** `orderContext(order)` in
   `tools/lib/order-context.mjs` adds the order's amendments, using
   `amendmentsText(order)` from `tools/lib/visual-flow-amend.mjs`
   ("none recorded" when there are none).

## Done when

- `tools/lib/concept-facts.mjs` gains a live-mark check reached
  through `suiteProblems` the same way `comingProblems` is: refuse a
  concept where a product the record has as live lacks a Live mark,
  and one where a not-live product carries it. First read how the
  concept describes its suite (`suite.live`, `suite.next`,
  `suite.coming`, `suite.how`, and the website-concept document shape
  in `skills/document-shapes/website-concept.json` and the contract
  `packages/contract/src/marketing-landing-concepts.ts`). If the shape
  holds no place where a mark can be stated, report that and stop:
  do not change the contract or the shape.
- The concept maker's rule text (`KEEP_NOTE` in
  `tools/lib/make-concept.mjs`) and the council's facts line name the
  Live mark rule, so agents are told before the gate checks.
  The council prompt is in `packages/marketing/src/services/`: find
  where the coming-soon display rule is stated to the council (grep
  "Coming soon") and state the Live mark there the same way; if it is
  nowhere, say so in the report and touch only the maker text.
- Tests, names starting "4qa:" or "4py:", each planted (break, see
  fail, restore): live without mark refused; next with mark refused;
  coming with mark refused; amended status change moves the mark
  requirement; family file names; amendments in the order context.
- Checks pass: `node --test tools/*.test.mjs`,
  `node tools/check-lines.mjs`, `npm run -s gen:check`, and if you
  touch packages/marketing: `npx tsc --noEmit -p .` and
  `npx tsc --noEmit -p tsconfig.test.json` there plus its council
  vitest (`npx vitest run tests/marketing/council`).
- Update `org/ledger-map/4lc-4mx.json` row 4qa to enforced with the
  test file as evidence, and remove the 4qa entry from
  `org/ledger-debt.json` (read and rewrite with indent=1,
  ensure_ascii=False). Run `node --test tools/ledger-map.test.mjs`.

## Out of scope

The real order under jobs/, LEDGER.md, the store, the amend command
itself, anything paid. No commits, no pushes. Lines at most 80
characters; functions about 30 lines; files about 300. British
spelling. Time limit 40 minutes.

## Report

Files changed and why, the plants, check output, anything you could
not do.
