ROLE: WORKER

# Brief U02: Measurement, statistics and small-sample method

Exam 1 fixes, wave 1.

Branch `claude/fix-u02-measurement`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Make the shared measurement
pack the place any role finds the method for reading small, noisy or disagreeing
numbers, and make it findable from the words a client uses.


## The cause, and what it means for the fix

Agents from many roles answered correctly on the numbers and then lacked the
method step that makes a small-sample result safe to act on, or never opened the
file that held it. Two causes: the measurement files were not opened (no role
SKILL.md and no task words led there) or were opened in part (long files read to
a byte cut), and some methods are not written down at all. Role packs cannot
link to each other, so this shared pack must carry the method and an index they
can point to.


## Files you own

- skills/measurement/ (all files except offline-events-to-ga4.md)
- evals/measurement/


## Files you must not touch

- skills/measurement/offline-events-to-ga4.md (unit U04)
- every role pack; they link to you


## Topics to build or fix


**Route**

- A task-word index at the top of `SKILL.md`: the words a client or colleague
  uses ("we only have a few results", "can we stop the test", "the two reports
  do not match", "which method", "the event names are a mess", "reach against
  views") each leading to one file and section. Publish stable file names early;
  role units link to them.
- For each file over a hundred lines, a map at the top saying which lines answer
  which question. Split any file near the limit by job.

**Method**

- Deciding on a small or underpowered result: rules for stopping and for
  reporting, sizing a test, and how to phrase a verdict.
- Noise in counts and ratios, and what it does to rules that act automatically.
- Intervals: a difference of differences, a lift interval against a break-even,
  finite populations and partial samples, a proportion from a small panel.
- Reading test data in flight, comparing unequal audiences, metrics that
  disagree, replications, and split data.
- Reconciling two reports for one period, and totals across levels of a
  platform.
- Working back from a target to the spend it needs; attributed against
  incremental return.

**Shared knowledge**

- Unit economics under uncertainty: lifetime value with decay and discounting;
  new-customer acquisition cost when reactivations are mixed in; average against
  marginal cost.
- Event design limits in web analytics: naming, case sensitivity, length and
  count limits, and what a platform does when a name breaks them. Read the
  platform documentation.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "our test is small", "can we call it", "stop early" -> open:
  test-statistics.md
- task words: "the numbers do not match", "which is right" -> open: the
  reconciliation section of the KPI files
- task words: "which method should we use to read this" -> open:
  choosing-a-method.md
- task words: "event names", "naming convention", "case" -> open:
  event-taxonomy.md


## Primary sources required

NIST/SEMATECH e-Handbook of Statistical Methods; a primary text for each
interval method; Google Analytics, Meta and TikTok help pages for definitions
and limits. Every fact you write or change needs a source you opened.


## Test first

Write practice tasks in a client's words, not in method words; the test is
whether a role agent that holds this pack opens the right file and uses the
right section. Run each on a subagent set up as three different roles (one that
routes here today, one that does not).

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

None. Role units U05 to U10 and U12 link to your index after you merge.


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
