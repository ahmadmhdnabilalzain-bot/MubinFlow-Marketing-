ROLE: WORKER

# Brief U09: Delivery management and review

Exam 1 fixes, wave 2.

Branch `claude/fix-u09-delivery-review`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Add the quantitative method
and reporting-culture rules the project, operations and review packs lack.


## The cause, and what it means for the fix

The project-manager pack holds almost no quantitative method (progress rules,
flow caveats) and no rule on reporting culture; answers supplied the method from
general knowledge and lost judgement steps. Two files were read whole and a step
passed over.


## Files you own

- skills/project-manager/
- skills/operations-manager/
- skills/quality-reviewer/
- and their evals folders


## Files you must not touch

- skills/quality-reviewer/uae.md (U04)
- VAT lines (U03)
- subtitle-rate lines (U04)


## Topics to build or fix


**Depth**

- Progress measurement rules for earned value when acceptance is conditional.
- Why status stays green until launch day, and making red safe to raise.
- Change control: options, ownership of risk, contract clauses on instructing a
  change, document precedence, classifying ambiguous requests.
- Flow time with rework and blocked items; the limits of Little's law.
- Production verification after a staging gate and launch metrics on small
  counts (name the web-developer artifact; do not link across role packs).
- Launches with creator waves.
- Scheduling a part-time shared resource the tool cannot see.
- Operations: tool selection under notice dates and record-holding tools; urgent
  recovery of a shared admin account after an unplanned exit.
- Review: a pre-spend test of a generated music bed against a platform's match
  system; a counting rule for Arabic captions and the order of fixes; end-card
  hold time by language; the margin over a printer's minimum on effective
  resolution.

**Route**

- A "pressure to bring a launch forward" task to the change-control step that
  costs each option.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "client wants it earlier" -> open: change-control.md step on
  options with cost


## Primary sources required

PMI and published project-method texts; platform help pages; printer and
broadcaster specifications read from the source. Every fact you write or change
needs a source you opened.


## Test first

Method tasks in a client's words; each answer must name the next action, owner
and date.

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

U03 (VAT lines), U04 (leave its files).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
