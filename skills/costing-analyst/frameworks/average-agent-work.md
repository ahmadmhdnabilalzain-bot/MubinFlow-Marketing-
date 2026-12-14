# Agent work, stored figures

Read 2026-12-14. Use for part one of a quote
([two-part costing](two-part-costing.md)). Copy the figures; never
recount playbook characters per quote (LEDGER 4hg).

## The figures (USD)
**Provisional, dated 2026-12-14. To be replaced by the first
measured lean-flow run.** Counted with the token-count method, not
measured in a log (LEDGER 4he, amended: every agent the service needs
plans before the proposal, down to the final generation prompts).
- **Per package, base: 2.00** (understanding to sign-off).
- **Per video piece, planning: 1.87.**
- **Per carousel piece, planning: 1.28.** A static post takes this
  figure too, the upper bound [judgment].

Package agent work = base + pieces x their figure. The largest
package is planned once; a smaller one is a subset of its pieces
and takes only its own ([two-part costing](two-part-costing.md)).

## How they were counted
Runs of [token counts](token-budgets.md), tokens as counted on
2026-12-10, repriced at the model each agent runs after LEDGER 4hg
(`org/runtime.json`): Sonnet 5.5 USD 2 in, 10 out per million;
Opus 5.5 4 / 20 [S1], read 2026-12-14 ([rate card](rate-card.md)).
No cache or batch credit. Where no run was counted, the nearest
counted run stands in, tagged [judgment].

### Base, 1.998
| Step (run used) | Model | USD |
|---|---|---|
| Site, profile, social reads (3 x Analyst run) | Sonnet | 0.464 |
| Competitors, stored top five (Analyst run) | Sonnet | 0.155 |
| Intake questions (Account Manager run) | Sonnet | 0.106 |
| Strategy, three packages (Strategist) | Sonnet | 0.176 |
| Creative direction (Creative Director) | Sonnet | 0.326 |
| Costing (Operations Manager cost control) | Sonnet | 0.164 |
| Schedule (Social Media Manager calendar) | Sonnet | 0.212 |
| Proposal (Account Manager report run) | Sonnet | 0.106 |
| Sign-off (review-decision run) | Opus | 0.290 |

### Per video, 1.869
Copywriter reel script 0.267, Arabic Editor written 0.090 and voice
0.069, Gulf Reader 0.112, Creative Director review 0.145 (all
Sonnet); shots, Film Producer at the Generation Specialist film-run
size 0.198 (Sonnet); final prompts, Generation Specialist film 0.397
and sound plan, Sound Designer 0.330 (Opus); Quality Reviewer film
0.261 (Sonnet).

### Per carousel, 1.275
Copywriter captions 0.216, Arabic Editor 0.090, Gulf Reader 0.112,
Creative Director review 0.145, Quality Reviewer picture 0.124
(Sonnet); Graphic Designer carousel 0.262 and Generation
Specialist picture prompts 0.325 (Opus).

## Gap to the lead's rough estimate
The lead's rough figure is about 3.5 base, 0.65 a video, 0.35 a
carousel. This count is lower on the base (2.00) and 2 to 4 times
higher per piece (1.87, 1.28). Reasons:
- Each counted run reads its whole pack again every turn, with no
  cache credit: 40,000 to 125,000 input tokens a run, 7 to 9 runs a
  piece. A rough figure per piece assumes far fewer tokens.
- The base has no count of web fetches or search results; the page
  and post reads the lean flow will make are the likely reason the
  real base is nearer 3.5. Search results re-read each turn are
  about 95% of that cost ([overhead](token-budgets.md)).
- A cache hit costs 0.025 x input; the log may show it. Until it
  does, the sheet takes none, so these per-piece figures are likely
  high. Replace all three from the log.

## Not counted
- Production runs after acceptance (editor, colourist, compositor).
- The exam-3 loop runs: their extra rounds inflate an average.
- An extra round the client asks for: a change order.

## Refresh from run logs
1. Source: the run log of lean-flow quotes, read by the Operations
   Manager's cost control ([tools](../tools.md), "Run log").
2. For each logged package take every agent's input and output
   tokens, priced at the model that agent ran, at the card rate.
3. Average the last 20 packages, or all of them if fewer: base per
   package; planning per video and per carousel. Keep the old
   figure, dated, under the new one.
4. Replace this figure at the first measured lean-flow run; refresh
   with the variance check ([monthly check](
   ../playbooks/monthly-variance-check.md)) and when a model or rate
   on the card changes.
5. A measured figure more than 20% from this one goes to the
   Operations Manager with the date.
