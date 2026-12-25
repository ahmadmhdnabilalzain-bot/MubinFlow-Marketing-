# Agent work, stored figures

Read 2026-12-14. Use for part one of a quote
([two-part costing](two-part-costing.md)). Copy the figures; never
recount playbook characters per quote (LEDGER 4hg).

## The figures (USD, a month of four weeks)
**Provisional, dated 2026-12-14. To be replaced by the first
measured lean-flow log.** Counted, not measured (LEDGER 4he: every
agent plans everything down to the final prompts before the
proposal; 4hi, 4wn: two packages, 16 and 30 pieces).

| Package | One-off | Planning | After accept | Total |
|---|---|---|---|---|
| P1, 16 pieces | 11.29 | 17.33 | 16.48 | 45.10 |
| P2, 30 pieces | 11.29 | 32.74 | 31.78 | 75.81 |

P1 = 4 static posts, 4 carousels, 4 motion reels, 4 cinematic reels.
P2 = 6 static posts, 8 carousels and 16 videos (LEDGER 4wn). The
client picks the videos; the default, costed here, is 8 motion reels
and 8 cinematic reels. A different split is a new sheet.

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
- static n = 6: 1.64 x 3.5 = 5.74; carousels n = 8: 1.64 x 4.5 = 7.38;
- motion n = 8: 2.18 x 4.5 = 9.81; cinematic n = 8: 9.81.
- Planning of P2: 5.74 + 7.38 + 9.81 + 9.81 = 32.74, against 57.84
  planned piece by piece (14 x 1.64 + 16 x 2.18 = 22.96 + 34.88).

## Spreading rule
P2 is planned once, before the quote; P1 is a subset of its pieces
(LEDGER 4hi). Every chosen package needs the whole one-off work, so
each carries 11.29. Planning is spread over P2's pieces of each kind
at its batch cost: static 5.74 / 6 = 0.957 a piece, carousels 7.38 /
8 = 0.923, reels 9.81 / 8 = 1.226. A package takes the pieces it
holds: P1 = 4 x 0.957 + 4 x 0.923 + 8 x 1.226 = 3.83 + 3.69 + 9.81 =
17.33; P2 = 32.74. After-acceptance work is each package's own: P1 8
x 0.59 + 8 x 1.47 = 4.72 + 11.76 = 16.48; P2 14 x 0.59 + 16 x 1.47 =
8.26 + 23.52 = 31.78. Total = one-off + planning + after: P1 11.29 +
17.33 + 16.48 = 45.10; P2 11.29 + 32.74 + 31.78 = 75.81.

## Work weights (owner, LEDGER 4wn)
Static 1, carousel 1.5, motion 2, cinematic 6. They compare the
effort of two plans; they do not replace the counted figures above.
P1 = 4 x 1 + 4 x 1.5 + 4 x 2 + 4 x 6 = 4 + 6 + 8 + 24 = 42 units. P2
(default) = 6 + 8 x 1.5 + 8 x 2 + 8 x 6 = 6 + 12 + 16 + 48 = 82
units. Part one per unit: P1 45.10 / 42 = 1.07; P2 75.81 / 82 =
0.92 (the one-off is shared over more work).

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
