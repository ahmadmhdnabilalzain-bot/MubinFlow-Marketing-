# Template: cro-audit

Artifact id `cro-audit`. Producer: `cro-specialist`. Sign-off:
`performance-lead`. Read the [audit playbook](../playbooks/cro-audit.md)
first.

```
# Page check (`cro-audit`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `marketing-strategy` v<n>, the built site
- Sign-off: `performance-lead`, YYYY-MM-DD

## Scope

- Site: URL or build.
- Action wanted: enquire | book | buy.
- Pages checked: every page, with its languages and devices.

## Verdict

pass | fail, with one sentence why.

## Findings

One block each: Id; Page; Language; Device; What is there (quoted); Fix;
Owner (`web-developer` or `copywriter`); Status (open or confirmed).
"None" only with the verdict pass.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| risk, decision or dependency | agent id or role | date |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | fixes build faults | date |
| `copywriter` | fixes word faults | date |
| `graphic-designer` | changes a picture a finding names | date |
```
