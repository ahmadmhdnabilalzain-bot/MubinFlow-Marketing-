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
| live-review-call | 1 | 0.016292 | 0 |
| live-voice-call | 1 | 0.00004 | 0 |

## By role

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| operations-manager | 3 | 0.016332 | 1 |

## By provider

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| elevenlabs | 1 | 0.00004 | 0 |
| google | 2 | 0.016292 | 1 |

## By model

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| eleven_v4_turbo | 1 | 0.00004 | 0 |
| gemini-4-carbon | 1 | 0.016292 | 0 |
| gemini-no-such-model | 1 | 0 | 1 |

## Unknown cost

| Request id | Step | Provider | Outcome | Reason |
|------------|------|----------|---------|--------|
| local-095ef31b-3bbb-4610-a2c2-90046aa634bb | live-failing-call | google | error | status 404; turned away before any work, nothing held |

## Balance check

| Provider | Our total (USD) | Provider reading | Match | Note |
|----------|-----------------|------------------|-------|------|
| elevenlabs | 0.00004 | HTTP 401: the key reads no account | not-exposed | - |
| google | 0.016292 | the provider shows no balance to this tool | not-exposed | - |

## Verdict

- Within cap: yes
- Unknown to resolve: 1
- Note: written from the usage file; no line was left out.
