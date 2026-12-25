# Usage report: what a job's paid calls cost (`usage-report`)

- Client: Nakhla Bakery (fictional)
- Version: v1, 2027-03-04
- Author: `operations-manager`
- Status: draft
- Built from: none (the job's `usage.jsonl` is the source)
- Sign-off: `managing-director`, 2027-03-05

## Scope

- Job: C-0001-J001
- At: step
- Step: website-copy
- From: 2027-03-02 09:00 (UAE time)
- To: 2027-03-04 17:30 (UAE time)

## Totals

- Calls: 6
- Cost (USD): 0.118
- Unknown calls: 1
- Cap (USD): 5

## By step

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| website-concept | 2 | 0.042 | 0 |
| website-copy | 4 | 0.076 | 1 |

## By role

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| creative-director | 2 | 0.042 | 0 |
| copywriter | 3 | 0.06 | 1 |
| arabic-editor | 1 | 0.016 | 0 |

## By provider

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| google | 5 | 0.102 | 1 |
| elevenlabs | 1 | 0.016 | 0 |

## By model

| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| gemini-4-carbon | 5 | 0.102 | 1 |
| eleven_v4 | 1 | 0.016 | 0 |

## Unknown cost

| Request id | Step | Provider | Outcome | Reason |
|------------|------|----------|---------|--------|
| local-3f2a91c4 | website-copy | google | timeout | No answer; may be charged |

## Balance check

| Provider | Our total (USD) | Provider reading | Match | Note |
|----------|-----------------|------------------|-------|------|
| google | 0.102 | the relay shows none | not-exposed | Check at delivery |
| elevenlabs | 0.016 | 200 characters used | matches | 200 at 0.00008 each |

## Verdict

- Within cap: yes
- Unknown to resolve: 1
- Note: Spend is far under the cap. Ask the copywriter to repeat the
  timed-out review only if the reviewer needs it.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Ask Google if the timeout was charged | `operations-manager` | 2027-03-08 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `managing-director` | Sign off the report | 2027-03-05 |
| `project-manager` | Read the spend before the next step starts | 2027-03-05 |
| `project-manager` | Set the spend against the cost model | 2027-03-08 |
| `account-manager` | No change of price to tell the client | 2027-03-05 |
