ROLE: WORKER

# w-upload-kinds: a count of one kind of upload is judged by that kind

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 60 minutes.

The coded flow this serves: `tools/visual-flow.mjs make <order>
website-concept` and its upload-facts gate (tools/lib/make-facts.mjs
`producedFaults`, which uses `marketingUploadFaults` in
packages/marketing/src/marketing/services/intake-chat-facts.ts).

## Fault (am-25)

The client uploaded 14 distinct files: two wordmark SVGs, a favicon
SVG, a 32 px favicon PNG, an app icon PNG, a source.js, and eight
screenshots (`*.webp` under a `screens/` folder). The creative
director wrote "eight supplied screenshots", which is true. The gate
compares any count of screens or screenshots with the count of ALL
files (14), so it refused a true sentence twice and the run ended
with nothing filed. The agents' fact text (`uploadFactsText`) also
gives only the total, so an agent cannot know the true count of a kind.

## Decisions (made; do not reopen)

- A group of uploads is: the files sharing a file extension, and the
  files sharing a folder (the path before the last `/`, when the name
  has one). Group counts are computed from the distinct files.
- A stated count is accepted when it equals the total, the read count,
  the unread count (as now) OR the size of any group. Add an optional
  `groups?: number[]` argument to `marketingUploadFaults` that extends
  the accepted set for counts of files, screens, screenshots or images
  (not for counts of uploads or sends, which stay as now). Old callers
  that pass no groups behave exactly as now; keep its existing tests
  green and add one in the package test for groups.
- `producedFaults` passes the group counts. `uploadFactsText` adds one
  line naming each group and its count (for example "8 .webp files in
  screens/"), so the agents state counts the record holds.
- A count that matches nothing is still refused, as now (for example
  "twelve screenshots" against these 14 files).
- Add `tools/concept-gates.mjs <order.json>`: with no model call and
  no spend, it reads the order's last website-concept submission (the
  latest record in `runs/website-concept-creative-director-submit.jsonl`
  beside the order; find the exact shape in tools/lib/make-concept-run.mjs)
  and runs on it every gate the step runs before filing (signed facts,
  design, upload facts, meta talk, stale read, anything else the step
  checks), printing each fault, or "gates: pass". It must call the same
  functions the step calls, never copies of them. Add a test with a
  fixture order.
- Add am-25 to org/mistakes-of-agents.json in the existing shape, with
  a test naming am-25 that uses the 14 file names above: "eight
  supplied screenshots" passes, "fourteen files" passes, "twelve
  screenshots" is refused.
- No live call, no spend.

## Done when

`node --test tools/*.test.mjs` all pass (paste the counts), the
marketing package tests for intake-chat-facts pass (paste the command
and counts), `npm run gen` or the repository's generated-file check
passes if you touched anything it covers, and `node
tools/check-lines.mjs` passes. Lines at most 80 characters, functions
about 30 lines, British spelling.

## Report

Files changed, how concept-gates finds the submission and which gate
functions it calls, test counts.
