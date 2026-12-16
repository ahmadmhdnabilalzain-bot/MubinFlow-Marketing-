# Live run: each step is shown its own tools (16 Dec 2026)

Unit: `docs/briefs/w-tool-subsets.md` (LEDGER 4kg, 4lm, 4lo, 4lc).
Script: `run.ts` (this folder), questions from
`../flow-map/knowledge-questions.ts`. Each role runs through the real
runner (`createRunner` with `sdkSession`) from its own `agents/<role>/
agent.md`, task job `INT-tool-subsets`, step `start`, with the real tool
set of that step: no trimming wrapper (the earlier proof showed the model
five tools only). Costs are the SDK's own figure (Anthropic calls are not
metered by `usage.mjs`). Raw runs: `runs/*.json` (every event, and the
per-turn figures the script took from the session).

## Cost per turn, before and after (same role, same question)

`project-manager`, artifact `website-launch`, Sonnet, same question,
4 turns each. "Before" shows the model all 41 custom tools the file
lists (what the code did until this unit; the script puts them back in
the session request, nothing else differs). "After" is the step's subset.

| | custom tools shown | cache written (tokens) | turn 1 USD | turns 2 to 4 USD each | total USD |
|---|---|---|---|---|---|
| before | 41 | 52,542 | 0.1945 | 0.0179, 0.0175 (turn 2 is merged) | 0.2251 |
| after | 13 | 28,705 | 0.1056 | 0.0095, 0.0096, 0.0106 | 0.1282 |

43% less for the run, 46% less on the first turn, 47% less on each later
turn. The first turn is the cache write; the later turns read it.

The same role and step run twice in a row share a prefix that is
byte-for-byte the same (system prompt, tool list), so the second run
reads it from the cache: `copywriter` the first time wrote 22,138 tokens
and cost 0.0975 USD; run again a few minutes later (debug run, not in
the table below) it read 86,588 tokens, wrote 1,604 and cost 0.0208 USD.

## The roles (after, real tool set)

| role | model | custom tools | turns | USD | cache read tok | cache write tok | end | answer |
|---|---|---|---|---|---|---|---|---|
| project-manager | sonnet | 13 | 4 | 0.1282 | 84,821 | 28,705 | finished | right, file named |
| copywriter | sonnet | 11 | 4 | 0.0975 | 43,060 | 22,138 | finished | right, file named |
| creative-director | sonnet | 14 | 3 | 0.1378 | 28,818 | 32,495 | finished | right, file named |
| marketing-strategist | sonnet | 15 | 4 | 0.1287 | 57,347 | 29,768 | finished | right, file named |
| operations-manager | sonnet | 14 | 4 | 0.1116 | 48,822 | 25,502 | finished | right, file named |
| web-developer | sonnet | 16 | 6 | 0.1255 | 103,896 | 27,018 | finished | right, file named |

## The four Opus roles (run without any cost cap)

| role | model | custom tools | turns | USD | cache read tok | cache write tok | end | answer |
|---|---|---|---|---|---|---|---|---|
| client-onboarding | opus | 13 | 4 | 0.0389 | 81,069 | 1,677 | finished | right (daily, 14 days) |
| account-manager | opus | 16 | 5 | 0.2796 | 90,812 | 31,138 | finished | right, file named |
| generation-specialist | opus | 13 | 4 | 0.2181 | 48,050 | 24,770 | finished | right, file named |
| graphic-designer | opus | 14 | 4 | 0.2187 | 48,023 | 24,723 | finished | right, file named |

A role that writes about 25,000 tokens to the cache costs about 0.22 USD
for a four-turn run on Opus; client-onboarding cost 0.0389 because it
read the prefix the earlier, stopped attempt had already written.

Correction to the earlier figure: the first client-onboarding attempt
was recorded as 0.4518 USD. That number was not what was paid. The run
was stopped by my own per-run limit before the SDK reported a cost, and
the runner then records its own estimate, which prices a model it does
not know at the top rate (`budget.ts`). The real cost of that attempt
was about one cache write of 26.8k tokens, roughly 0.17 USD (estimate;
the SDK gave no figure). Opus is therefore not three times a Sonnet turn
in practice; it is about 1.7 times (0.22 against 0.13 for a comparable
prefix).

## The three-turn run

`creative-director`, one task with three lookups (`runs/multi-*.json`,
`TS_MODE=multi`): 8 model messages, 0.0613 USD, answered all three from
three files of its own pack (right). Its first turn read 27,070 tokens
from the cache (the prefix written by the earlier `creative-director`
run, about four minutes before) and wrote none for the tools; later turns
read 28,899 and 33,311. Turn costs (script estimate): 0.0152, 0.0256,
0.0249 USD; total from the SDK 0.0613.

## What the models saw, and one thing to look at

- Every run's `start` event lists the subset; for the "before" run the
  `start` event still lists 19 (the runner's own list): the script gave
  the session all 41 afterwards, and counts them in the table's
  "custom tools" column.
- The model told us in the multi-turn run that `task_update` "returned
  No such tool available". No call reached the host (no event, no
  `unreached`), and a second run of a role with a debug line showed
  `mcp__agent__task_update` accepted both times. Not reproduced; if the
  model sometimes calls the bare name, the tool server would never see
  it. Worth one look by whoever owns the model session.
- The cost floor of a turn is the prefix. By subtraction (not measured
  directly) the Claude client adds roughly 10,000 tokens of its own to
  what the runner sends (system prompt about 1,500, the step's tools
  6,000 to 15,000, the first message about 1,000). The subsets cut what
  the runner controls.

## Spend

| run | USD |
|---|---|
| after, six Sonnet roles | 0.7293 |
| before, project-manager | 0.2251 |
| three-turn run | 0.0613 |
| debug re-run, copywriter | 0.0208 |
| client-onboarding first attempt, stopped by my limit (estimate, not an SDK figure) | about 0.17 |
| four Opus roles | 0.7553 |
| total | about 1.96 |

The 1.50 USD cap in the brief was passed on the owner's instruction
to see the actual cost; the stop in the first Opus attempt came from a
per-run limit I chose, not from the brief.
