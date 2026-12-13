ROLE: WORKER

# Brief U01: Protocol and generated router

Exam 1 fixes, wave 1.

Branch `claude/fix-u01-protocol`, created from `claude/optimistic-curie-ohnre9`
at its current tip. Make every agent read a file to its end, find the right file
from the words of the task, and finish each answer with the check that its shape
needs. These are rules of the house, so they live in the operating protocol and
the generated agent file, not in packs.


## The cause, and what it means for the fix

Review of agent runs found the same three habits across many roles. (1) Files
were read in part: a byte cut, the first lines only, several files through one
command whose output was cut, or a keyword search standing in for reading. (2)
The right file was never opened because nothing in the agent file or the pack
router carried the words of the task: the generated `Pack router` is six lines,
and it sits about forty lines from the end of a file of more than three thousand
lines, behind a long tool block. (3) Answers were correct and then stopped: a
result without the change to the plan, a diagnosis without owner, record and
date, a plan without the windows restated, a limit on length not counted, one
clause of a many-part ask unanswered, a fact added that the brief did not hold.


## Files you own

- protocol/operating-protocol.md
- tools/lib/build-role.mjs
- tools/build-agents.test.mjs
- tools/protocol-refs.test.mjs
- docs/standards/knowledge-pack.md (the router and long-file rules only)
- evals/protocol/ (new: your practice tasks, cases and rubric)


## Files you must not touch

- every skills/<pack>/ folder
- generated files under agents/, packages/ and org/ (run `npm run gen` to check,
  then restore them with git; the lead regenerates once)


## Topics to build or fix


**Protocol**

- Reading discipline: one file per call; read to the last line; check the output
  for a cut or truncation marker before relying on it and read the rest if
  present; no byte or line cut on a file you will quote; a keyword search finds
  the place to read, it is not the reading; re-open a file for each question
  that needs it.
- Routing: how the generated router should lead from the words of a task to a
  pack and a file, and where in the agent file it should sit so it is not behind
  the tool block. The source of truth is each pack `SKILL.md` router; decide
  whether the generator draws task words from it. Keep the generated text short:
  a longer protocol is itself a distraction.
- Closing check by answer shape, each a short block the agent can apply: after a
  number, say what changes in the plan; after a diagnosis, give next action,
  owner, record and date; before computing over a period, restate every window
  and date range; for a limit, count against it; for a many-part ask, list the
  clauses and answer each; before a recommendation, say how it is tested, who
  bears the cost and what is monitored.
- Source discipline: use only the facts in the brief and the signed sheets; add
  no channel, claim, offer or figure; keep figures from one task out of another;
  give a date to any ranking or named version used in a method answer, or leave
  it out.
- Consistency pass before sending: recompute each figure from the stated inputs,
  check each recommendation against the rules the answer itself states and
  against the pack, and tag or drop any figure or threshold with no source.
- Conflicts: when a pack, a brief and a platform source disagree, name the
  conflict, say which source governs and why, and offer options when two
  instructions pull apart.

**Standard**

- In `docs/standards/knowledge-pack.md`: a rule that every router line names the
  task words that should lead to the file, and a rule for files over a hundred
  lines (a short "when you need X, read from the line of Y" map at the top).
  State both as a recipe to follow, not a prohibition.


## Primary sources required

Anthropic and published research on long-context placement; the repo `protocol/`
and `tools/lib/build-role.mjs`, read in full before editing. Every fact you
write or change needs a source you opened.


## Test first

Practice tasks here are behaviours, not facts: tasks that tempt a cut read, a
skipped file, a missing closing step, an invented channel. Run each on a
subagent given only the agent file with and without your change, five runs each,
and read every flagged result by hand. Keep the change only where the
with-change runs converge on the stated shape. A prohibition list is the wrong
form for a shaping fault; use a recipe.

1. Before you change any file, write 8 to 12 new practice tasks of your own on
   this unit's topics. Phrase them as a client or colleague would, unlike any
   task you have been shown (you have been shown none; look for none).
2. Set up an in-session subagent as the agent: give it only its
   `agents/<id>/agent.md` and the packs that file lists, nothing from this
   brief. Run every task. Record, per task: the answer, what it missed, which
   file it opened and which it should have opened.
3. Make the fix. Change the cause the records show, not the task wording you
   tested with.
4. Re-run the same tasks and a fresh set of 8 written after the fix. Keep both
   sets as cases in `evals/<pack>/scenarios.md` and `rubric.md` (for a unit
   without a pack, `evals/<unit>/`).
5. For a route fix the test is retrieval: given a task in a client's words, does
   the agent open the right file, and does it use the line that matters? Score
   both. Test the trigger words and `description` with skill-creator.
6. If a fresh task still misses after two rounds, stop and report it; do not add
   text to chase it. Shorter and sharper beats longer.


## Checks to run before you push

- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/<pack>` for each pack you own
- `node --test tools/*.test.mjs`
- `npm run gen`, then `node tools/check-org.mjs`; then restore the paths `npm
  run gen` rewrote with git (`git status`; keep only the files you own). The
  lead regenerates once on main.
- After editing `tools/lib/build-role.mjs`, run `npm run gen`, read three
  generated `agent.md` heads and the router lines of two agents, then restore
  the generated paths with git.


## Skills to load first

Use the same-named skill under whatever plugin prefix your session lists.

`superpowers:writing-skills` (the test-first method below),
`anthropic-skills:skill-creator` (trigger and description tests),
`context-degradation` and `context-optimization` (long files, placement),
`superpowers:verification-before-completion`.


## Rules

- Follow `docs/standards/knowledge-pack.md`: at most 300 lines a file,
  `SKILL.md` at most 250, every line at most 80 characters, router lines in the
  form `- [title](dir/file.md): read when ...` with the task words that should
  lead to the file, British spelling, fictional clients only, no placeholders. A
  role pack never links into another role pack; name the artifact id.
- Primary sources for every fact: open the page, read the statement, tag it
  `[S#]` with a block in `sources.md` (title, publisher, url, date read). A fact
  you could not confirm is tagged `[unverified]`; your own rule of thumb is
  `[judgment]`. Quote at most 25 words.
- Nothing claims compliance, certification or legal clearance. A legal topic
  ends with the line the standard gives. No penalty figure unless the source you
  read states it.
- Never print a price, rate or fee as current unless it is dated and marked
  "read the rate card that day".
- You are given no exam paper, key, mark or result and you must not look for
  one. If you find one, stop reading it and say so in your report. Do not shape
  a pack around any single question; write the rule and the reason it holds,
  with worked cases that are yours.
- Work on your branch, push as you go, open no pull request, start no
  sub-sessions beyond the in-session test subagents. Time limit about 3 hours.


## Dependencies

None. Others read your merged protocol; do not wait for them.


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
