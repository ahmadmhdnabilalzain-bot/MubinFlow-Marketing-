# Agent work, stored average per package

Read 2026-12-14. Use it for part one of a quote
([two-part costing](two-part-costing.md)). One figure a package; the
agent copies it and never recounts playbook characters per quote
(LEDGER 4hg).

## The figure
- **Provisional estimate, USD 0.88 a package, dated 2026-12-14.**
  To be replaced by the first measured lean-flow run.
- Status: provisional. It is not a measurement. It comes from the
  token-count method, not from a log of the lean flow (LEDGER 4he).

## How it was made
1. Took the counted runs of [token counts](token-budgets.md) that
   reach a quote and make the package: planning runs only, not the
   production of a piece.
2. Re-priced their counted tokens at the models of `org/runtime.json`
   after LEDGER 4hg: Sonnet 5.5, USD 2 in and 10 out per million
   [S1], read 2026-12-14 ([rate card](rate-card.md)). These four
   agents run Sonnet, so no Opus rate enters the figure.
3. Summed. No cache or batch credit, as in the method.

| Run (counted 2026-12-10) | In | Out | USD |
|---|---|---|---|
| Strategist, content pillars | 84,085 | 771 | 0.176 |
| Creative Director, direction | 157,682 | 1,066 | 0.326 |
| Social Media Manager, calendar | 97,763 | 1,626 | 0.212 |
| Operations Manager, cost control | 75,767 | 1,265 | 0.164 |
| **Package** | | | **0.878** |

Rounded to USD 0.88 on the sheet, then converted at the stated AED
rate ([currency](currency-and-rounding.md)) and added to part two.

## What it leaves out
- Production runs of one piece (copy, design, edit, sound). They sit
  in [token counts](token-budgets.md), "Posts and months built from
  the runs", and are not in this figure. The first lean-flow log
  decides whether they fold into it; until then the Operations
  Manager is told the gap on every sheet.
- Tool and server-tool overhead, and any extra round: a change order.
- The Managing Director's quote sign-off (Opus, LEDGER 4hg): no run
  of it is counted yet, so it adds no tokens here; the first
  lean-flow log supplies it.
- The Opus runs (Generation Specialist, Sound Designer, Graphic
  Designer, LEDGER 4hg): at Opus 5.5, USD 4 in and 20 out per million
  [S1], a counted film run is USD 0.397 and a picture run 0.325.
  These are reference, not in the figure.

## Not used
The exam-3 loop runs: their extra review rounds would inflate the
average (LEDGER 4hg).

## Refresh from run logs
1. Source: the run log of lean-flow quotes, read by the Operations
   Manager's cost control ([tools](../tools.md), "Run log").
2. For each logged package take every agent's input and output
   tokens, price them at the model that agent ran, at the card rate.
3. Average over the last 20 packages, or all of them if fewer. Keep
   the old line, dated, under this one.
4. Replace this figure at the first measured lean-flow run; refresh
   it each month with the variance check
   ([monthly check](../playbooks/monthly-variance-check.md)), and
   when a model or a rate on the card changes.
5. A measured figure that differs from this one by more than 20%
   goes to the Operations Manager with the date.
