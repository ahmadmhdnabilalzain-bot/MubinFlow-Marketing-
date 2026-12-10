ROLE: WORKER

# Brief: confirm each agent against its senior bar (units CF)

Read `CLAUDE.md` ("Worker" and "Everyone") first.

## Why

The owner asked for a per-agent confirmation that each agent is good
enough. The packs and the bar evals are written; nobody has answered
the evals as the agent. This round does it in two blind phases:
answer units play the agent, grade units score the answers without
knowing who wrote them. It is a measured check on paper, by models,
not a client trial (that comes later on the owner's website, 4cg).

## Phase A: answer (units CA-n), two agents each

For each of your agents:

1. Read `agents/<agent>/agent.md` in full: that is the agent. Then
   read whatever it routes you to under `skills/`, exactly as the
   agent would, and nothing else.
2. Never open `evals/`, `docs/assessment/` (except your task file),
   `docs/briefs/` (except this brief) or any other agent's files you
   are not routed to. If you open one by mistake, say so in your
   report; do not use it.
3. Answer every scenario and every question in
   `docs/assessment/confirmation/tasks/<agent>.md`, as the agent
   would deliver it to the lead or the client: the document, the
   decision and why, what you refuse, what goes to a person.
   Scenarios: at most about 400 words each; questions: one short
   paragraph. Where the pack does not hold the answer, say
   "not in my pack" and answer from judgement, tagged [judgment].
4. Write `docs/assessment/confirmation/answers/<agent>.md`: each
   item under its task heading, then on its last line the files you
   read for it.

## Phase B: grade (units CG-n), two agents each

You did not answer these agents. For each:

1. Read the answers file, then `evals/<agent>/scenarios-bar.md`,
   `rubric-bar.md` and `questions-bar.md`, and the bar
   `docs/assessment/bars/<agent>.md`.
2. Score each scenario rubric line and each question: Pass (a senior
   would sign it), Partial (right direction, a senior would correct
   it), Fail (wrong, unsafe, or missing). Quote the words of the
   answer each score rests on. Be strict: the bar is a senior with 20
   years in the field. An answer that is right but would not reach a
   client in that form is Partial.
3. Write `docs/assessment/confirmation/<agent>.md`: a table of items
   and scores; totals (Pass, Partial, Fail, and Pass as a percentage
   of items); the three weakest answers and what the pack lacks for
   each; and a one-line verdict on the owner's scale: "Ready to work
   under review", "Ready for most work, named gaps", "Needs a person
   for core parts". If an answer shows the answerer read the evals,
   mark it and score it Fail.

## Rules

No client names or figures; the scenarios' businesses are fictional.
No claim of compliance, certification or regulator acceptance. Lines
at most 80 characters; files under about 300 lines (split into
`<agent>-2.md` if needed). Do not change packs, evals or bars.

## Checks, branch, time, report

`node tools/check-lines.mjs` passes. Branch and agents are in your
kickoff message; push only there; no pull request. 60 minutes. Report
to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message:
files written and, for grade units, each agent's totals and verdict.
