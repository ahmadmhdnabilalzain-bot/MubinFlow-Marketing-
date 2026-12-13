ROLE: WORKER

# Brief U10: Film production, editing and generation

Exam 1 fixes, wave 2.

Branch `claude/fix-u10-film`, created from `claude/optimistic-curie-ohnre9` at
its current tip. Teach the film-production, editing and generation packs to
carry each worked number to a decision, and add a rights-clearing sequence and a
matching method.


## The cause, and what it means for the fix

The film packs are deep. Misses were one step short: a scenario computed and the
answer ended before the decision. Two music items shared a missing sequence. One
shared pack was not opened for a voice task.


## Files you own

- skills/film-producer/
- skills/film-editor/
- skills/generation-specialist/
- skills/media-generation/
- skills/video-production/
- and their evals folders


## Files you must not touch

- skills/video-production/captions.md
- skills/film-editor/frameworks/reading-time.md
- (U04)
- skills/compliance/ (U03; link to it)


## Topics to build or fix


**Method**

- Carrying a worked number to a decision: scoping a multi-deliverable brief
  against budget; QC time for mixed deliverables; the risk to an approval chain
  after a technical-check rejection; staged review gates for generated shots;
  compressing a chain with added staff; permits and lead time under a short
  deadline.
- Editing: a cut-point rule that stays consistent across a sequence; keeping
  generated sources with a delivered master; caption timing and Arabic shaping
  across aspect ratios.
- Editing: per-language line length in a locked cut; composite fixes and the
  claim that a film is fully generated; hold-length limits written from small
  review samples; identity drift across a series (diagnose the cause, not the
  tail); voice consistency across a series.

**Depth**

- Clearing a track when a rights holder is missing, untraceable or vetoes. New
  playbook in the film-producer pack; link the compliance rights file.
- Matching a re-encoded delivery to its master: new file in the
  generation-specialist pack linking the compliance AI-content file.

**Route**

- A voice-consistency task to `media-generation/voice.md`; a split-data reading
  task to the measurement method chooser.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "the voice changes between clips" -> open:
  media-generation/voice.md
- task words: "clear a song", "rights holder cannot be found" -> open: the new
  clearance playbook


## Primary sources required

Primary rights-body and collecting-society pages; broadcaster and platform
specifications read at the source; the compliance pack for UAE rules. Every fact
you write or change needs a source you opened.


## Test first

Method tasks in a client's words; check that each ends with a changed plan.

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

U03, U04 (shared facts), U02 (matched-audience test).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
