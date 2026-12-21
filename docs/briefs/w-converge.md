ROLE: WORKER

# W-CONVERGE: a gated step passes its gates in one submission

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
The owner asked for this unit to run on Fable (LEDGER 4xz).

## Why

The owner has waited about four hours for five written concepts. The
step `tools/visual-flow.mjs make <order> website-concept`
(tools/lib/make-concept-run.mjs and its gates) loops: the creative
director submits, the host's code gates refuse (field lengths,
sector-pattern list, corrections format, language switch, whole
offer, headline overlap with the council idea), it repairs, it
resubmits. Each round is 5 to 7 minutes; order mubinflow-ae-site has
seen 12+ attempts and about USD 80. Earlier fixes patched one rule
each (am-17, am-18, am-19, am-39): the agent keeps learning a rule
only when it is refused for it. That is the fault: the agent cannot
see the gates before it submits.

Read first: jobs/mubinflow-ae-site/runs/website-concept-refusal.txt
(all versions in git history of claude/w-own-site-3),
lab/w-site-mubinflow/preview/concept-make1*.txt, the make code, the
agent tool server that offers mcp__agent__artifact_submit, and
tools/gate-lists-fed.test.mjs (am-39).

## Goal (root cause, every client, every gated step)

1. One source of truth. Each gate a step applies exposes its rule as
   data (what it checks, every limit and list, the exact refusal
   text). The step's task text for the maker AND the reviewer is
   generated from that data, never restated by hand.
2. A pre-submit check for the agent: a tool beside artifact_submit
   (for example `artifact_check`) that runs the exact same gate code
   on a draft and returns every fault at once, without filing a
   version or counting a revision. The task text tells the agent to
   run it until clean before submitting. Same code path as the host
   gate: a test proves they cannot disagree.
3. All faults at once: a refusal lists every fault in one pass, never
   one gate at a time.
4. A test that fails if any gate of any gated step is not surfaced in
   that step's generated task text and in the check tool.
5. Proof on a FIXTURE copy of the order with recorded stand-ins
   (4sm): replay attempt 11 and 12's submissions through the check
   tool and show every refusal reason would have been caught before
   submit. No paid call: the lead runs the live order.
6. Record the fault in org/mistakes-of-agents.json (next am-id) with
   a test titled with it (4pt).

No gate is loosened, removed or skipped (4lc, 4xx). The repair keeps
passed parts and resends only faults (4xx).

## Out of scope

jobs/**, spend/, lab/w-site-mubinflow/** (the lead's live run uses
them), LEDGER.md, HANDOVER.md, apps/web.

## Checks

Your tests and the narrow ones you touch; at the end
`node --test tools/*.test.mjs` (summary only), vitest and
`tsc --noEmit` in any package you touch, `node tools/check-lines.mjs`.

## Branch and report

Branch `claude/w-converge` from `origin/claude/w-own-site-3` (it holds
the latest concept code). Push there only; no pull request. Push at
least every 30 minutes. Time limit 2 hours; send the lead a short
progress line every 30 minutes. Stop and report when blocked.

Report: docs/verification/w-converge.txt (root cause, design, files,
tests with counts, the replay result, anything not done), then
send_message it to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`.
