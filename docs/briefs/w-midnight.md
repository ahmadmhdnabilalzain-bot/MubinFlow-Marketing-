ROLE: WORKER

# w-midnight: concept tests fail after midnight UAE time

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 40 minutes.

The coded flow this serves: `tools/visual-flow.mjs make <order>
website-concept` and the step loop (tools/lib/step-loop.mjs
startProblems and whoever builds its `signed` list).

## Fault (am-20)

The same tree passed CI at 19:54 UTC on 18 Dec and fails from 20:00 UTC
(00:00 in the UAE, 19 Dec). `node --test tools/make-concept-review.test.mjs`
now fails 3 of 9 with
`REFUSED make-needs: website-concept: client-brief is not signed off`
(and assessment-website). CI also fails tests 1942-1973 in
make-concept-budget, make-concept and nearby. Something compares a
date: most likely the test kit writes sign-offs dated by one clock (UTC
or UAE) and the code reads "signed" by another, or keeps only
sign-offs from "today".

## Decisions

- Find the root cause. If it is in shared code (how sign-offs are read
  or dated), fix the code so a sign-off counts whatever the clock says,
  for every client; a real order signed yesterday must still be signed
  today. If it is only in the test kit, fix the kit. Say which.
- Add a test that fails on the old behaviour at any hour: set the clock
  (or the dates) so one side is before UAE midnight and the other after.
  Name am-20 in it, and add am-20 to org/mistakes-of-agents.json in the
  existing shape.
- No live call, no spend.

## Done when

`node --test tools/*.test.mjs` all pass (paste the counts), and
`node tools/check-lines.mjs` passes. Lines at most 80 characters,
functions about 30 lines, British spelling.

## Report

The root cause in one paragraph, files changed, test counts, and
whether a real order (signed on an earlier day) was affected.
