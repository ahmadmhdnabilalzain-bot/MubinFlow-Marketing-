# Template: usage-report

Artifact id `usage-report`. Producer: `operations-manager`, the usage
recorder (LEDGER 4la). Reviewer: `quality-reviewer`. Sign-off:
`managing-director`. Readers: `managing-director`, `project-manager`,
`costing-analyst`, `account-manager`. Written at each signed step of a
job and again at final delivery, from the job's `usage.jsonl` (the
gateway's record of every paid call) and never from memory. A
`website-launch` needs it signed off. Times are UAE time (GST, UTC+4);
money is US dollars, as the providers bill it.

```
# Usage report: what a job's paid calls cost (`usage-report`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Author: `operations-manager`
- Status: draft | in review | changes requested | signed off
- Built from: none (the job's `usage.jsonl` is the source)
- Sign-off: `managing-director`, YYYY-MM-DD

## Scope
- Job: the job number, for example C-0001-J001
- At: step or delivery
- Step: the artifact just signed, or "delivery"
- From: YYYY-MM-DD HH:MM (UAE time), the first call counted
- To: YYYY-MM-DD HH:MM (UAE time), the last call counted

## Totals
- Calls: every line of the usage file in the scope, a whole number
- Cost (USD): the sum of the known costs
- Unknown calls: lines whose cost is "unknown", a whole number
- Cap (USD): the cap in the job's order file

## By step
| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| artifact id | n | 0.0000 | n |
- One row for each step; the calls add up to the total

## By role
| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| agent id | n | 0.0000 | n |
- One row for each role; the calls add up to the total

## By provider
| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| provider | n | 0.0000 | n |
- One row for each provider; the calls add up to the total

## By model
| Name | Calls | Cost (USD) | Unknown calls |
|------|-------|------------|---------------|
| model | n | 0.0000 | n |
- One row for each model; the calls add up to the total

## Unknown cost
| Request id | Step | Provider | Outcome | Reason |
|------------|------|----------|---------|--------|
| id | artifact id | provider | error, timeout or unknown | known |
- One row for each call whose cost is unknown; never left out

## Balance check
| Provider | Our total (USD) | Provider reading | Match | Note |
|----------|-----------------|------------------|-------|------|
| provider | 0.0000 | its reading | matches, differs or not-exposed | the gap |
- One row for each provider used; "not-exposed" where the provider
  shows no balance

## Verdict
- Within cap: yes or no
- Unknown to resolve: a whole number, no more than the unknown calls
- Note: one or two lines: what the reader should do next

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row for each open item; Owner is an agent id or a named person
  with a role; Due is YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `managing-director` | sign off, or ask for a rerun | YYYY-MM-DD |
| `project-manager` | read the spend before the next step starts | YYYY-MM-DD |
| `costing-analyst` | set the spend against the cost model | YYYY-MM-DD |
| `account-manager` | tell the client of any change of price | YYYY-MM-DD |
```
