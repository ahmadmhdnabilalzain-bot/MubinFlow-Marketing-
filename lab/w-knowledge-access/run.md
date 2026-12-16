# Knowledge run: agents reach their knowledge (16 Dec 2026)

Unit: `docs/briefs/w-knowledge-access.md` (LEDGER 4lp, 4ln, 4kg).
Script: `run.ts`, questions from `../flow-map/knowledge-questions.ts`
(ten, one per website-path role) and `questions.ts` (five reworded).
Each role runs through the real runner (`createRunner` with
`sdkSession`) from its own `agents/<role>/agent.md`, task job
`INT-knowledge-access` (the new contract form). Costs are the SDK's
own figure (Anthropic calls are not metered by `usage.mjs`).

## Result against the pass bar

| bar | result |
|---|---|
| at least 9 of 10 roles answer correctly, citing the file | 10 of 10 |
| at least 4 of 5 reworded answer correctly, citing the file | 4 of 5 by the script's strict rule; 5 of 5 answers were right |
| packFilesRead or knowledge_search hits recorded per role | yes, in `calls-after.md` |
| cost cap 2.00 USD in total | proof runs 1.79 USD; with three probe runs 2.14 USD (see below) |

The reworded miss: creative-director, "the longest, counted in words,
that the single promise of a creative brief may run". It answered 20
words, correct, citing `creative-director/frameworks/
single-minded-proposition.md` (which says "At most 20 words"), a real
file of its own pack. The script counts it a miss only because it
looks for `checklists/pre-handoff.md`, the file the question was
written from. It is reported as a miss, not changed.

## Tables

- `table-after.md`: the 15 runs on the new code (answers, files,
  verdicts, cost).
- `table-before.md`: the ten asked questions on the earlier prompt.
- `costs.md`: before and after per role.
- `calls-after.md`, `calls-before.md`: for every run the prompt size,
  the turns, the files read, the files `knowledge_search` returned and
  each call made.

## Before and after, per role (USD, the ten asked questions)

| role | before USD | after USD | ratio | before verdict | after verdict |
|---|---|---|---|---|---|
| account-manager | 0.2234 | 0.0836 | 2.7x | pass | pass |
| client-onboarding | 0.1685 | 0.0537 | 3.1x | pass | pass |
| copywriter | 0.0684 | 0.0295 | 2.3x | pass | pass |
| creative-director | 0.0772 | 0.0330 | 2.3x | fail | pass |
| generation-specialist | 0.1788 | 0.0563 | 3.2x | pass | pass |
| graphic-designer | 0.2074 | 0.0589 | 3.5x | pass | pass |
| marketing-strategist | 0.0697 | 0.0316 | 2.2x | pass | pass |
| operations-manager | 0.0602 | 0.0277 | 2.2x | fail | pass |
| project-manager | 0.0598 | 0.0164 | 3.6x | pass | pass |
| web-developer | 0.0736 | 0.0366 | 2.0x | pass | pass |
| total | 1.1870 | 0.4273 | 2.8x | | |

"Before" is the earlier code path: the whole agent file plus the
skills list as the system prompt, no preload (`buildFullSystemPrompt`,
kept in `prompt.ts` to measure against), with the same tools shown to
the model. Two roles did not reach their file before (creative-director,
operations-manager: right number, no file read and no search) and do
now.

## How the proof was run, and what it hides

- The model was shown five tools only (`read`, `glob`, `grep`,
  `knowledge_search`, `task_update`), the same before and after. The
  agent files carry 41 custom tools whose schemas are 114 KB
  (about 38,000 tokens) sent on every turn, 20 times the new system
  prompt. With them, one probe run on a Sonnet role (project-manager,
  new prompt) cost 0.2505 USD and was stopped by its limit on the first
  turn; with five tools it cost 0.0386 USD. Fifteen runs at the first
  price would have been about 4 USD, over the cap. The tool schemas
  are the main cost of a real turn and are not touched by this unit
  (see the report).
- The runner's own tool list and checks are unchanged by the trim:
  the trim is in the proof script's session wrapper only.
- Models are the ones in `org/runtime.json`: four of the ten roles
  (account-manager, client-onboarding, generation-specialist,
  graphic-designer) run Opus, the rest Sonnet.

## Spend

| runs | USD |
|---|---|
| 15 runs, new code (`table-after.md`) | 0.6057 |
| 10 runs, earlier prompt (`table-before.md`) | 1.1870 |
| proof runs | 1.7927 |
| 3 probe runs while building (project-manager: full tools 0.2505, five tools new 0.0386, five tools old 0.0605) | 0.3496 |
| all | 2.1423 |

The cap of 2.00 USD holds for the proof runs and is passed by 0.14 USD
once the three probe runs are counted. No further paid call was made.

## What the runs show of the code

- Lean prompt: 4,152 to 5,521 characters against 20,557 to 39,669
  (4.9 to 7.9 times smaller, every agent).
- Every run began with `task_update`, then asked `knowledge_search`
  in its own words (or grepped); six of the ten asked then read the
  file, four answered from the search result alone (client-onboarding,
  generation-specialist, graphic-designer, operations-manager), and
  were right and cited the file.
- The first message carried the step's rule sections, labelled by
  file (the whole first message was 2,800 to 4,500 characters).
- No run was stopped by a limit; the estimate check is proved by the
  tests in `packages/runner/tests/budget.test.ts` and `proofs.md`.
