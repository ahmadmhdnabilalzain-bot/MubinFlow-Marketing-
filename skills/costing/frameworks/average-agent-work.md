# Agent work, stored figures

Read 2026-12-14. Use for part one of a quote
([two-part costing](two-part-costing.md)). Copy the figures; never
recount playbook characters per quote (LEDGER 4hg).

## The figures (USD, a month of four weeks)
**Provisional, dated 2026-12-14. To be replaced by the first
measured lean-flow log.** Counted, not measured (LEDGER 4he: every
agent plans everything down to the final prompts before the
proposal; 4hi, 4wn: two packages, 12 and 24 pieces).

| Package | One-off | Planning | After accept | Total |
|---|---|---|---|---|
| P1, 12 pieces | 11.29 | 13.37 | 12.36 | 37.02 |
| P2, 24 pieces | 11.29 | 26.74 | 24.72 | 62.75 |

P1 = 3 static posts, 3 carousels, 3 motion reels, 3 cinematic reels.
P2 = 6 static posts, 6 carousels and 12 videos (LEDGER 5dj). The
client picks the videos; the default, costed here, is 6 motion reels
and 6 cinematic reels. A different split is a new sheet.

## Where the numbers come from
Section D of `docs/plan/quote-flow-design.md` (the counted runs of
[token counts](token-budgets.md), repriced to the models of
`org/runtime.json`: Sonnet 5.6 USD 2 in, 10 out per million; Opus
5.6 4 / 20 [S1], counted on the Managing Director and three prompt
writers only; `org/runtime.json` now seats more on Opus, so these are
low until re-priced; no cache or batch credit):
- **One-off per client: 11.29** (36 runs, 320 calls): brief, study,
  sign-offs, strategy, direction, calendar, cost model, the
  recommendation and their reviews.
- **Planning of one piece, run alone**: carousel 1.64 (54 calls),
  film 2.18 (73 calls). A static post takes the carousel's;
  a motion or cinematic reel takes the film's [judgment].
- **After acceptance, a piece**: carousel 0.59 (25 calls), film 1.47
  (56 calls): finishing, passes, QC and the last steps. A post takes the
  carousel's. Not batched.

## Batching, assumed [estimate, to be replaced by the first
lean-flow log]
The agents plan a month's pieces of one kind in one run, not one run
a piece. The pack, client digest and calendar are read once for the
run; only each piece's own text work repeats. Assumed: the first
piece costs its full figure and each further piece of that kind
half of it: kind cost = figure x (1 + 0.5 x (n - 1)). P2's month:
- static n = 6: 1.64 x 3.5 = 5.74; carousels n = 6: 1.64 x 3.5 = 5.74;
- motion n = 6: 2.18 x 3.5 = 7.63; cinematic n = 6: 7.63.
- Planning of P2: 5.74 + 5.74 + 7.63 + 7.63 = 26.74, against 45.84
  planned piece by piece (12 x 1.64 + 12 x 2.18 = 19.68 + 26.16).

## Spreading rule
P2 is planned once, before the quote; P1 is a subset of its pieces
(LEDGER 4hi). Every chosen package needs the whole one-off work, so
each carries 11.29. Planning is spread over P2's pieces of each kind
at its batch cost: static 5.74 / 6 = 0.957 a piece, carousels 5.74 /
6 = 0.957, reels 7.63 / 6 = 1.272. A package takes the pieces it
holds: P1 = 3 x 0.957 + 3 x 0.957 + 6 x 1.272 = 2.87 + 2.87 + 7.63 =
13.37; P2 = 26.74. After-acceptance work is each package's own: P1 6
x 0.59 + 6 x 1.47 = 3.54 + 8.82 = 12.36; P2 12 x 0.59 + 12 x 1.47 =
7.08 + 17.64 = 24.72. Total = one-off + planning + after: P1 11.29 +
13.37 + 12.36 = 37.02; P2 11.29 + 26.74 + 24.72 = 62.75.

## Work weights (owner, LEDGER 4wn)
Static 1, carousel 1.5, motion 2, cinematic 6. They compare the
effort of two plans; they do not replace the counted figures above.
P1 = 3 x 1 + 3 x 1.5 + 3 x 2 + 3 x 6 = 3 + 4.5 + 6 + 18 = 31.5
units. P2 (default) = 6 + 6 x 1.5 + 6 x 2 + 6 x 6 = 6 + 9 + 12 + 36 =
63 units. Part one per unit: P1 37.02 / 31.5 = 1.18; P2 62.75 / 63 =
1.00 (the one-off is shared over more work).

## Not counted
- Web fetch and search results re-read each turn: the real one-off
  may be higher. The first log decides.
- Cache hits (0.025 x input), a new order, the exam-3 loop runs.
- Opus has no counted run of its own; the Fable run is repriced.

## Refresh from run logs
1. Source: the run log of lean-flow quotes, read by the Operations
   Manager's cost control ([tools](../tools.md), "Run log").
2. For each logged package take every agent's input and output
   tokens, priced at the model that agent ran, at the card rate.
3. Average the last 20 packages, or all if fewer: one-off, planning
   per kind in a batch, after acceptance per kind. Keep the old
   figure, dated, under the new one; replace the batching
   assumption with the measured saving.
4. Refresh monthly with the variance check ([monthly check](
   ../playbooks/monthly-variance-check.md)) and when a model or rate
   on the card changes.
5. A measured figure more than 20% from this one goes to the
   Operations Manager with the date.
