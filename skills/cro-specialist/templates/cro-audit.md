# Template: cro-audit

Artifact id `cro-audit`. Producer: `cro-specialist`. Sign-off:
`creative-director`. One job: every page of the built site, in every
language, leads a visitor to contact or buy. Read before the client's
approval. Nothing else is judged here: no look, speed or search.

```
# Contact and buy check (`cro-audit`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `website-build` v<n>
- Sign-off: `creative-director`, YYYY-MM-DD

## Scope
- Business: one line.
- Build: the build the pages were read from.
- Pages: every page read, by its file.

## Verdict
- Result: pass | fail. Fail exactly when a finding is listed.
- Summary: one or two sentences.

## Findings
- One block per fault: Id; Page; Problem; Evidence (what the page holds);
  Recommendation; Owner: `web-developer` for structure, buttons, links and
  forms, `copywriter` for the words of the call.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| risk, decision or dependency | agent id or role | date |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | fixes build faults | date |
| `copywriter` | fixes the words of the call | date |
```
