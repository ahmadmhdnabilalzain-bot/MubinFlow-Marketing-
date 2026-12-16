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

Six of the ten roles ran. The four Opus roles (account-manager,
client-onboarding, generation-specialist, graphic-designer) were not run
as a set: one attempt, `client-onboarding` (13 custom tools), spent
0.4518 USD on its first turn alone (26,788 tokens written to the cache at
the Opus price) and was stopped by the run's own 0.50 USD cost guard
before it answered (`runs/opus-client-onboarding-asked.json`). With
1.4880 USD spent against the 1.50 USD cap, the other three were not
started. This is a gap, not a pass: the Opus roles are not proven live
by this run.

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
| after, project-manager | 0.1282 |
| before, project-manager | 0.2251 |
| after, copywriter, creative-director, marketing-strategist | 0.3639 |
| after, operations-manager, web-developer | 0.2371 |
| three-turn run | 0.0613 |
| debug re-run, copywriter | 0.0208 |
| client-onboarding (Opus), stopped by its guard | 0.4518 |
| total | 1.4882 |
