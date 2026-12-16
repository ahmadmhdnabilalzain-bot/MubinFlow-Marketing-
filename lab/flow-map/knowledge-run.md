# Knowledge run: each role answers from its own pack (16 Dec 2026)

Script: `lab/flow-map/knowledge-run.ts` (questions in
`knowledge-questions.ts`). Each role runs through the real runner
(`createRunner` with `sdkSession`, from `agents/<role>/agent.md`),
internal job INT-flow-map. Anthropic calls are not metered by
`usage.mjs`: the cost below is the SDK's own figure, not a gateway
line. The lead's cap was about 1.00 USD in total.

## Result: the run could not be completed inside the cap

Three roles ran, none got to answer, and the cap was spent. The other
seven were not run. This is reported, not fixed.

- account-manager: question on the dashboard-review checklist (expected
  10 seconds, `checklists/dashboard-review.md`). Ended `limit: past the
  cost limit` after 3 turns, cost 0.5608 USD. One `grep` of the pack
  for "seconds", no file opened, no answer. FAIL (no answer).
- client-onboarding: question on `checklists/onboarding-metrics.md`
  (expected daily, 14 days). Cost 0.1084 USD, 2 tool calls, ended on
  the cost limit. It grepped for "client-action log" (no match) and
  said it ran out of budget; it named SKILL.md as its next read and
  gave no figure. FAIL (no answer; it did not guess).
- copywriter: question on `checklists/arabic-text-hygiene.md`
  (expected 18 characters). Cost 0.2708 USD, one `grep`, ended on the
  cost limit. FAIL (no answer).
- creative-director, generation-specialist, graphic-designer,
  marketing-strategist, operations-manager, project-manager,
  web-developer: not run (the cap was reached).

Total spent: 0.9400 USD. `packFilesRead` was empty for all three.

## Why it did not fit, and what it means

- The system prompt of each agent is the whole agent.md (about 72 KB
  for account-manager, roughly 56,000 tokens cached on the second
  call). One turn costs about 0.1 to 0.5 USD, so a role needs about
  4 turns (grep, read, answer) of 0.4 to 1.5 USD. Ten roles cost
  roughly 5 to 15 USD, not 1.00 USD. The per-run limit of 0.09 USD that
  the script set was passed by the first turn alone: the runner checks
  the limit after a turn, so it cannot stop the first turn early.
- The pack search is by regular expression over lines: a question that
  names a concept in other words than the file (client-action log) finds
  nothing and costs a turn. That is a knowledge-reach finding in
  itself, but one run does not prove it.
- `MarketingTask.jobNumber` accepts only `C-0000-J000`; an internal job
  `INT-<name>` is refused ("does not match its schema at jobNumber").
  The run names the internal job through `MF_USAGE_JOB` instead.

## To finish

Needs a decision from the lead: raise the cap to about 10 to 15 USD for
ten roles (or run three or four roles for 3 to 5 USD), and run
`cd packages/runner && node --import tsx
../../lab/flow-map/knowledge-run.ts`. The script stops by itself when
the total reaches `TOTAL_MICROS`.
