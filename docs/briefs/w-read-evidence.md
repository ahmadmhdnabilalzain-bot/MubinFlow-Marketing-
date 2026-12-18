ROLE: WORKER

# w-read-evidence: a read made before am-22 is judged by its evidence

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 40 minutes.

The coded flow this serves: `tools/visual-flow.mjs make <order>
website-concept` and its stale-read gate (tools/lib/read-brief.mjs,
`staleReadProblems`, am-22).

## Fault (am-24)

am-22 made a business read with no `briefVersion` count as stale. A
read made before am-22 records none, so every such order is refused
at the concept step, and `make business-read` cannot remake it once
the council has run (`readExistsProblems` in tools/lib/make-rules.mjs,
which stays as it is). The real order is stuck between the two rules,
though its read was in fact made on the signed intake: the intake (v2)
was signed at 07:34 UTC on 18 Dec and the read was remade and signed at
about 11:34 UTC the same day.

## Decisions (made; do not reopen)

- When `briefVersion` is missing, `staleReadProblems` judges the read
  by recorded evidence: the time the business read was signed (the
  `sign-off` event `makeRead` logs through `logEvent`, in the order's
  job history; find where those events are kept) against the time the
  signed intake was signed (the intake file's own signed time field).
  Signed after the intake: not stale, and the gate says nothing. Signed
  before, or either time missing: stale, as now. Never use file
  modification times or git history.
- A recorded `briefVersion` is judged as now.
- `readExistsProblems` is unchanged: a used read is not remade.
- Add am-24 to org/mistakes-of-agents.json in the existing shape, with
  a test naming am-24: a read signed after the intake passes, one
  signed before is refused, one with no recorded sign-off is refused,
  and a recorded older `briefVersion` is still refused.
- No live call, no spend.

## Done when

`node --test tools/*.test.mjs` all pass (paste the counts) and
`node tools/check-lines.mjs` passes. Lines at most 80 characters,
functions about 30 lines, British spelling.

## Report

Where the sign-off events live, the fields used, files changed, test
counts.
