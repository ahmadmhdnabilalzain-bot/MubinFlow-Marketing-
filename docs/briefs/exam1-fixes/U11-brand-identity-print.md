ROLE: WORKER

# Brief U11: Brand, identity and print design

Exam 1 fixes, wave 2.

Branch `claude/fix-u11-design`, created from `claude/optimistic-curie-ohnre9` at
its current tip. Add the procedures and craft arithmetic the graphic, logo and
business-kit packs lack.


## The cause, and what it means for the fix

Packs say "build nothing from unsigned work" but give no procedure for a
controlled draft release, checking who may sign, holding a supplier, or owning a
missed sighting; agents fell back to refusal. Craft arithmetic (QR version,
creep, sign parity) was known but not carried to the next case. One chart file
was not led to.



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

- skills/graphic-designer/
- skills/logo-designer/
- skills/business-kit-designer/
- and their evals folders


## Files you must not touch

- the digit-forms note (U03 writes it in uae-market; you add a link)


## Topics to build or fix


**Depth**

- An acceptance-and-release procedure for unsigned work. Keep one text in each
  pack.
- Owning a missed trademark sighting and the process change that follows;
  ranking earlier filings of unknown status.
- Catalogue grid capacity with overhead rows; QR version from payload and
  modules; creep with two leaves per sheet; optical parity of two scripts in
  sign arithmetic; Ramadan capacity in production schedules; a first-read test
  for card order; specifying one brand colour for vinyl; spot-to-process
  matching (cite a primary source for any ratio).
- Review severity: the stops that never ship; direction of time in Arabic
  charts.

**Route**

- A card or sheet with an incidental chart to the data-charts file.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "chart in the layout", "timeline" -> open: data-charts.md


## Primary sources required

W3C Arabic layout requirements, ISO 18004, printer and standards-body pages.
Every fact you write or change needs a source you opened.


## Test first

Method and procedure tasks in a client's words.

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

U03 (digit-forms note).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
