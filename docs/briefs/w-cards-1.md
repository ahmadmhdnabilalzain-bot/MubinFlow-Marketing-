ROLE: WORKER

# W-CARDS-1: the card concept path, stage 1 (text cards)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The website concept step is slow, costly and weak: each concept call
reads about 1.3M tokens, a council freezes a metaphor first, eight
27-field concepts are written and repaired field by field. A plain
chat made better first ideas in a minute. The owner approved a new
path (rule 4yg): short cards from a one-page sheet, many drafted and
few shown, facts set by code. Its design and evidence are in
`docs/plan/concept-path-review.md` on branch `claude/w-concept-path`
(read sections 0 to 3 and 5). You build stage 1: its build steps 1 to
4, plus the free rehearsal of step 5. The lead runs the paid text run.

## Decisions already made (do not reopen)

- Scope: order `mubinflow-ae-site` first; nothing is built or run for
  other orders. The path must not be special to this order.
- The order now shows only two live products (MubinFlow - Insurance
  Brokers, MubinFlow - Marketing): no "coming soon", roadmap or
  "+N" anywhere (Amendments 11 and 12 on claude/w-own-site-3; gate
  tools/lib/live-only.mjs). Where the review says "Live and Coming
  soon marks", read "Live marks only, from the suite record".
- AI wording: tools/lib/ai-word.mjs (refused in headline and lead).
- No model types a fact: product names, status, licence, domain,
  year, footer and actions are slots (`{product:1}`, `{action:primary}`)
  filled by code from the order's records.
- The idea step reads the sheet only: no packs, lessons, rival
  libraries, ban lists or earlier versions. A test fails if a draft
  call's input passes 20,000 tokens or the sheet passes 8 KB.
- Three writers in parallel, one call each, four cards each, lenses
  product-led, sector-led, brand-led; models: the creative director's
  for one, Sonnet for two. A card is seven fields, about 150 words.
- Card gates drop a failing card (or one field-level patch through
  artifact_check); no gate is loosened or removed.
- Choice: a blind ranking by the creative director's seat on the
  rubric (reads as this business in 3 seconds, product is the hero,
  whole offer there, differs on the first screen, buildable) plus
  the fresh reader (fresh-eyes.mjs); keep six; fewer than five
  surviving re-runs drafting once, then holds with reasons.
- The council, WRITTEN_MIN = 8 and the three set reviews are not run
  on this path. Do not delete them in this unit; the switch
  (`conceptPath` on the order) comes in stage 2.

## Goal (build steps 1 to 4 of the review, then rehearse step 5)

1. `tools/lib/concept-sheet.mjs` (pure) and test: the sheet from an
   order, reusing order-context.mjs, brief-coverage.mjs,
   sector-notes.mjs and gateBrief (claude/w-converge). Proved on the
   stored own-site order; prove it carries every brief item once.
2. Card contract `packages/contract/src/marketing-concept-card.ts` and
   slot filler `tools/lib/concept-slots.mjs`. Test: a card with a
   typed product name, licence or year is refused.
3. `tools/lib/gate-rules-card.mjs`: the applicable subset of the
   concept gate list, registered so artifact_check serves cards.
   Prove by replaying version 30's five cut down to cards (fixture
   from claude/w-own-site-3 at e547bd619).
4. `tools/lib/concept-cards.mjs` (three seats, parallel, models and
   network passed in) and `tools/lib/concept-select.mjs` (blind
   ranking; reuse fresh-eyes.mjs). Tests with recorded stand-ins
   (4sm). Spend steps `concept-cards` and `concept-select`.
5. A `cards` command in tools/visual-flow.mjs with `--preflight`
   (cost estimate) and `--rehearse` (stand-ins, USD 0). Run both on
   mubinflow-ae-site and file the output. Do NOT make any paid call:
   give the lead the exact paid command.

## Out of scope

jobs/** (except reading), spend/, LEDGER.md, HANDOVER.md, apps/web,
the build path, tools/lib/artifact-patch* and the patch work of
W-CONVERGE-APPLY (another worker; do not edit its files).

## Checks

Your tests; then `node --test tools/*.test.mjs` (summary; name any
failure that also fails on the base), vitest and `tsc --noEmit` in
packages/contract, `node tools/check-lines.mjs`.

## Branch and report

New branch `claude/w-cards-1` from `origin/claude/w-converge`, then
merge `origin/claude/w-own-site-3` once at the start (amendments, gates
for two products, AI wording). Push there only; no pull request. Push
at least every 30 minutes. Time limit 2 hours. Stop and report when
blocked. Report: docs/verification/w-cards-1.txt (files, tests with
counts, the preflight and rehearsal output, the sheet's size in bytes,
the paid command), then send_message to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`.
