# Usage report: what a job's paid calls cost (`usage-report`)

- Client: Internal lab job (no client)
- Version: v1, 2026-12-16
- Author: `operations-manager`
- Status: draft
- Built from: none (the job's `usage.jsonl` is the source)
- Sign-off: `managing-director`, 2026-12-17

## Scope

- Job: INT-usage-ledger-lab
- At: delivery
- Step: delivery
- From: 2026-12-16 21:21 (UAE time)
- To: 2026-12-16 21:21 (UAE time)

## Totals

- Calls: 3
- Cost (USD): 0.016332
- Unknown calls: 1
- Cap (USD): 0.1

## By step

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| live-failing-call | 1 | 0 | 1 |
| live-voice-call | 1 | 0.00004 | 0 |
| live-review-call | 1 | 0.016292 | 0 |

## By role

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| operations-manager | 3 | 0.016332 | 1 |

## By provider

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| google | 2 | 0.016292 | 1 |
| elevenlabs | 1 | 0.00004 | 0 |

## By model

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| gemini-no-such-model | 1 | 0 | 1 |
| eleven_v4_turbo | 1 | 0.00004 | 0 |
| gemini-4-carbon | 1 | 0.016292 | 0 |

## Unknown cost

| Request id | Step | Provider | Outcome | Reason |
|------------|------|----------|---------|--------|
| local-095ef31b-... | live-failing-call | google | error | 404; unpriced |

## Balance check

| Provider | Our total (USD) | Provider reading | Match | Note |
|----------|-----------------|------------------|-------|------|
| google | 0.016292 | relay shows none | not-exposed | Nothing to compare |
| elevenlabs | 0.00004 | HTTP 401, no reading | not-exposed | Shows nothing |

## Verdict

- Within cap: yes
- Unknown to resolve: 1
- Note: 0.016332 of the 0.1 cap used (about 16%). Even if the 404 call
  were charged at its 0.05 estimate, the total stays under the cap.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Ask Google if the 404 was charged | `operations-manager` | 2026-12-23 |
| Tool output checked: no figure differs | `operations-manager` | 2026-12-17 |
| Rerun ElevenLabs read with a valid key | `operations-manager` | 2026-12-23 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `managing-director` | Sign off the report | 2026-12-17 |
| `project-manager` | Read the spend before the next step starts | 2026-12-17 |
| `project-manager (costing)` | Set the spend against the cost model | 2026-12-23 |
| `account-manager` | No client; no change of price to tell | 2026-12-17 |
