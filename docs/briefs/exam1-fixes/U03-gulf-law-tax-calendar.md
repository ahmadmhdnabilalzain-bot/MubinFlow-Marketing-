ROLE: WORKER

# Brief U03: Gulf law, tax and calendar facts

Exam 1 fixes, wave 1.

Branch `claude/fix-u03-gulf-facts`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Settle from primary sources
the law, tax and calendar facts that agents repeat, and build the shared pages
that several roles need but no pack holds.


## The cause, and what it means for the fix

Several facts in packs could not be confirmed and some disagree with each other
or were stated without a source. Where they sit in a shared pack they spread to
every role that links to it. Separately, three roles needed the same piece of
knowledge and no pack held it.


## Files you own

- skills/compliance/
- skills/gcc-markets/
- skills/uae-market/
- skills/platform-specs/
- evals/compliance/ gcc-markets/ uae-market/ platform-specs/
- sources.md files: append only


## Files you must not touch

- role packs, except these lines only: where a role-pack file names the media
  regulator, a law or decree-law number, or the VAT return period, you may
  change that line and nothing else (21 role-pack files and one
  industry-playbooks file; find them with `grep -rn`; the owning unit will not
  touch those lines)


## Topics to build or fix


**Correct**

- Which body regulates advertising and media content in the UAE today, under
  which law, the resolutions and standards that apply, and how to name them.
  Read the law and the regulator's own site. Give no penalty figure unless the
  source you read states it. Write one settled wording in
  `compliance/map-of-regulators.md` and align the role-pack lines.
- Gulf media-law references outside the UAE: decree-law number and year, gazette
  date, date in force, licensing, from the official gazette or ministry page.
- The VAT return period and filing basics, and VAT on services imported from
  abroad (the reverse-charge mechanism). Read the Federal Tax Authority pages.
- Gulf national days: the dates and the number of official days per country; two
  pack files disagree on one date. Read the official government listing.
- The public-holiday listing for the national-day period: settle what the
  official listing says against what the pack says.

**Shared knowledge**

- Published rules in the Gulf markets on a national flag and emblem in
  advertising, a ruler's or leader's likeness (including a generated one), and
  sacred phrases and verses on single-use packaging. Where no published rule is
  found, say so and say what to ask.
- SMS segment limits for the two character sets and for joined messages, with
  the standard that defines them (read the right document; one pack cites a
  neighbouring one).
- Arabic-Indic, Persian and Latin digit forms and their directional (bidi)
  classes in layout: which a given script uses, how mixed-direction numbers
  render, and what to test. New file in `uae-market`; role packs for layout and
  brand work will point to it.

**Route**

- Make the compliance `SKILL.md` lead a children's-data question and a
  creator-disclosure question to the section that holds them (consider giving
  the long data-protection file a map at its top or splitting the children
  section into its own file).


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "a child", "under 18", "parental consent" -> open: the children
  section of data-protection
- task words: "influencer", "creator", "#ad", "paid partnership" -> open:
  content-types-and-disclosure.md


## Primary sources required

The law text and regulator or ministry sites (UAE, Saudi Arabia, Kuwait, Oman,
Bahrain, Qatar); the Federal Tax Authority; official government holiday
listings; 3GPP TS 23.040 for segmentation; Unicode UAX #9 and the W3C Arabic
layout requirements. Every fact you write or change needs a source you opened.


## Test first

Fact retrieval, not method: practice tasks are questions a colleague would ask
("who regulates this", "when is the return due", "does this layout flip"). Run
each on a role agent that links here; record the file it opens. For every fact,
store the primary page, the date you read it and the line you wrote.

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
- Each legal topic ends with the line the pack standard requires.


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

None. Units U05 to U13 align their lines with your settled wording after you
merge.


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
