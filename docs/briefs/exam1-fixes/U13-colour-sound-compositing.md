ROLE: WORKER

# Brief U13: Colour, sound and compositing

Exam 1 fixes, wave 2.

Branch `claude/fix-u13-colour-sound`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Close the few gaps in the
colour, sound and compositing packs.


## The cause, and what it means for the fix

These packs are nearly clean. Misses are a closing element (a remark to the
designer, a rights line in the client message, a proof step) and a few small
facts. One range test sat in a playbook where the range question is asked in a
framework.



## UAE only (owner, 13 December, `LEDGER.md` 4fq)

- In your file set, remove other-country content: Saudi, Oman, Qatar,
  Kuwait, Bahrain or GCC-wide laws, calendars, holidays, regulators,
  prices, print or broadcast rules and dialect notes. Add none.
- Where a file says "Gulf" or "GCC" markets, scope it to the UAE. UAE
  residents of other nationalities stay as audiences.
- Remove any link to `skills/gcc-markets`: a separate unit retires it.
- Where a task names another country, the agent says it is outside the
  agency's scope and passes it to the account manager.
- Evals in your set that ask about another country: rewrite them for
  the UAE or drop them. Say in your report what you removed.

## Files you own

- skills/colour-grading/
- skills/sound-design/
- skills/compositing/
- and their evals folders


## Files you must not touch

- skills/blender/colour-ocio-aces.md (U04)


## Topics to build or fix


**Method**

- Legibility checks: encoded against linear luminance, what the scope shows and
  by how much a shortcut misleads; diagnosing flat or harsh clips from chart
  readings, including a range misread; proving a range fix by reading code
  values on the export.
- The size of a sharpening halo from the filter radius on a step edge.
- Voice comparisons and the client message that reports them; cutting a sound
  budget.

**Depth**

- Food and drink looks by product.
- What a grade can do in bright viewing light and against glare.
- Sign-off chain for a dubbed film.

**Route**

- Put the symptom-to-test table where the range question is asked, in the
  framework file.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "looks flat", "looks crushed", "washed out" -> open:
  colour-pipeline.md with the test table


## Primary sources required

ITU-R and SMPTE documents, the Resolve and Blender manuals, broadcaster delivery
specifications. Every fact you write or change needs a source you opened.


## Test first

Method tasks with a closing element; retrieval for the range test.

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

U04 (HDR white line).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
