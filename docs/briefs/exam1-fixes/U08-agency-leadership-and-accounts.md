ROLE: WORKER

# Brief U08: Agency leadership and accounts

Exam 1 fixes, wave 1.

Branch `claude/fix-u08-leadership-accounts`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Teach the method steps the
leadership and account packs omit, add two operating procedures, and route to
the compliance page on creator disclosure.


## The cause, and what it means for the fix

Answers were sound and omitted one closing step a senior takes. Two procedures
are held in one role and needed in another. A reader skimmed long files in one
role (cut reads).


## Files you own

- skills/managing-director/
- skills/account-manager/
- skills/client-onboarding/
- skills/costing-analyst/
- and their evals folders


## Files you must not touch

- regulator and VAT lines (U03)
- skills/measurement/ (U02)


## Topics to build or fix


**Method**

- Handling the agency's own failure and options.
- Carrying contract rules into message wording.
- Working back from a target (link to measurement).
- Building a baseline from the system of record and keeping unmatched sources
  beside it.
- Two senior instructions that pull apart.
- Owner rules hold in every route: where a rule bars a step (such as a person in
  the loop), the answer uses the automated check or names the role as a route,
  and names the data law.
- Margin from conflicting time records; fees tied to a revenue share with a
  seasonal base; price cuts under automated competition; holding or conceding
  price against churn risk; a risk-mitigation portfolio under a hard budget;
  coherence of a tiered price ladder. Use the owner price rule already in the
  pack; add no other pricing rule.

**Depth**

- Inherited accounts that hold shared credentials, and moving ad billing between
  agencies. Keep the procedure inside each role pack (name the artifact
  `access-checklist`; do not link across role packs).
- An early-warning signal that looks good (approvals that arrive too smoothly).
- A live cultural error in a sensitive season and an erroneous offer made by an
  agent: escalation handling.
- A first-line status for a senior reader on a phone, in two languages.

**Route**

- A brief with inconsistent budget, claims and influencers to the compliance
  page on creator disclosure; first-line and headline tasks to the memo and
  update template.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "first line", "headline", "update for the MD" -> open:
  bilingual-memo.md and client-update.md
- task words: "influencer", "creator", "brief" -> open:
  compliance/content-types-and-disclosure.md


## Primary sources required

Published contract-law and agency-practice sources; platform business-manager
help pages for delegated access. Every fact you write or change needs a source
you opened.


## Test first

Method tasks in a client's words; every one must end with a stated next step.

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

U02 (index), U03 (compliance wording).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
