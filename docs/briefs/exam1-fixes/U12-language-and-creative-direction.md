ROLE: WORKER

# Brief U12: Language, Arabic typography and creative direction

Exam 1 fixes, wave 1.

Branch `claude/fix-u12-language-creative`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Add method and depth to the
creative-direction, copy, Arabic-editing and Gulf-reading packs; settle rules
for small panels.


## The cause, and what it means for the fix

Answers were right and lacked one closing element in each: a log, a test, a
date. Some rules were missing: how to turn a small-panel result into a verdict,
markers of neighbouring dialects, contingency base. Arabic rulings were made by
one reader with no native speaker; mark every Arabic fact you add with its
source or [unverified].


## Files you own

- skills/creative-director/
- skills/copywriter/
- skills/arabic-editor/
- skills/gulf-reader/
- and their evals folders


## Files you must not touch

- the digit-forms note and SMS limits (U03; you add a link)
- regulator-name lines (U03)


## Topics to build or fix


**Depth**

- Production quotes: the base contingency applies to; dependent savings; a
  conflict log for mutually exclusive client notes; sign-off lead time across
  public holidays using the calendar the brief supplies; validating an
  audience-led decision with buyers; asking a media seller for swap rights on
  fixed slots; minimum hairline widths at each pixel density and in stitch.
- Credit copy: lead amount against amount received; pairing a legal line with a
  price across ad assets; separating spelling errors from style.
- Arabic editing: vowelling against rewording; cleaned names for display against
  for matching.
- Gulf reading: dialect markers of neighbouring regions, sector-specific
  unintended readings, telling an everyday wish from a religious phrase used as
  a sales tag.

**Method**

- Turning a small-panel result into a verdict; finite-sample reasoning for a
  partial render matrix; what to return before sampling generated speech.
- Keep a pack's own verdict labels consistent with its severity ladder.

**Route**

- An Arabic test-reading task to the measurement pack; add the routing line to
  the Arabic-editor SKILL.md.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "how many responses do we need", "A/B on Arabic variants" -> open:
  measurement/test-statistics.md


## Primary sources required

W3C alreq, Unicode, a dated dialect reference; for every Arabic fact name the
source and mark certainty. Do not claim native review. Every fact you write or
change needs a source you opened.


## Test first

Method tasks in a client's words, plus retrieval for the one route.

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

U02, U03 (links only).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
