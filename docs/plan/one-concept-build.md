# One concept through sign-off and build (card path, 4yg)

Places that count, index or wait for five concepts, or for a separate
pick. "1" is what happens today to a one-concept (`cardPick`) order.

## Blocks the card path (fixed here)

| Place | With one concept today |
|---|---|
| contract `…website-concept-pictures.ts:216,258` | refused: five |
| `tools/lib/brand-source.mjs:199,206` | waits for a preview |
| lifecycle pictures row, `order-wiring.mjs:21` | needs preview signed |
| `tools/visual-flow.mjs:219` `conceptProblems(…)` | "has 5" |
| `tools/visual-flow.mjs:257` pictures filed | no pick: asks twice |
| `tools/lib/website-state.mjs:40` | stands at `pick` |
| `step-loop.mjs:249` `pickProblems` | five pictures, order of 5 |
| `visual-flow-moves.mjs:36` `pick` | a second pick is taken |
| `card-pick.mjs:35` | a re-pick after filing is taken |
| `website-makers.mjs:74` `conceptOf` | falls back to `all[0]` |

`pickProblems` keeps its five rule: a card order has its pick on file, so
`pick-lock.mjs:34` answers `had` and never reaches it. FIX-SUITE-6 changes
that file; it is not touched.

## Already right with one concept

- `concept-expand.mjs:19` `countsOf`: 1 and 1 (gates, sign-off loop).
- `marketing-landing-concepts.ts:246` `checkConceptLoop(picked)`.
- `preview-flow.mjs:102`: the card picture is the preview at sign-off.
- `gate-rules-concept.mjs:57`: no distinctness judge; bench is skipped on
  owner-judged orders (`visual-flow.mjs:210`).
- `MarketingConceptPick`: `order` is 1 to 5.
- `designBuildProblems`: reads `picks`, no count.
- `keepShown`: one option or more.
- Motion concepts (min 2) are not landing concepts.

## Not on the card path

- `marketing-art-council-record.ts:58`, `order-wiring.mjs:50`,
  `make-concept.mjs:52`: the council's five, made before the cards.
- `make-preview.mjs`, `concept-bench.mjs`, `concept-more.mjs`: the five's
  preview, bench and second set.
- `concept-chat.ts`: the app's chat on five pictures (W-CARDS-APP).

## The one helper

`tools/lib/concept-set.mjs` (contract twin:
`marketing-concept-set.ts`): from the order or document with `cardPick`,
which concepts must be here. Five when there is none.

## `statement`

Fixed to S1 on the card path. Readers: the breadth count (skipped for one
concept), the fingerprint (identity only) and the council's own gates,
which the card path does not run. `conceptText`, the only concept text the
makers get, does not include it. It changes nothing in the design.

## Proof (lab/w-cards-4/rehearsal.txt)

Stand-ins only, on the merge of fix-suite-6 and w-build-precheck.
`pick` and `motion` ran as commands. Not proved: the `step` sign-off (held
by 4oj; its gate and filing functions ran instead); website copy (no
make step on any path); concept pictures made by the pictures maker (the
document is the pack's example cut to the card); the Arabic editor (a
stand-in gate); the owner's approval of the built page. The real order
names no `screensDir` or `brandDir`: the build refuses until both are set.
