ROLE: WORKER

# Brief U05: Web build and conversion

Exam 1 fixes, wave 2.

Branch `claude/fix-u05-web-cro`, created from `claude/optimistic-curie-ohnre9`
at its current tip. Close the gaps in the web-developer and cro-specialist packs
and make their long files reachable from the words of a task.


## The cause, and what it means for the fix

Two causes. In the web-developer pack the agent printed or read a very large
pack and then answered from what led, so lines that held the needed rule were
passed over; the SKILL.md router did not carry the words of the task for several
files. And some knowledge is missing from every pack. In the cro-specialist pack
one audit task did not lead to the files that hold the audit method.


## Files you own

- skills/web-developer/ (all)
- skills/cro-specialist/ (all)
- evals/web-developer/
- evals/cro-specialist/


## Files you must not touch

- skills/measurement/ (U02; link to it)
- regulator-name and law lines (U03)


## Topics to build or fix


**Route**

- Web: a bilingual type task (loading, size adjustment, variable fonts, zoom) to
  the media and fonts and accessibility files; a right-to-left build task to the
  bilingual page playbook and the fallback file; a delivery-pipeline task to
  staging and pre-launch files.
- CRO: an audit or "why is this page not converting" task to the user-research
  and audit playbooks, with the evidence rule for findings.
- Put the decision rule at the top of each long file; shorten before you add.

**Depth**

- Design tokens: ownership, review, drift detection, visual regression, release
  versioning.
- Colour tokens across themes and modes: semantic against brand colour,
  forced-colours and high-contrast, colour-vision checks, error and status
  colours.
- Scroll and animation performance: reading a trace and frame budgets.
- Slow interaction caused by a vendor-owned control: diagnosis and prevention.
- Delivery pipeline policy: secrets, environment policy, budget and owner.
- Estimating: the base contingency applies to, and price against cost.
- CRO: attributing conversations that began from a tracked link; cross-checking
  claims on a page against each other; answered-rate measures for hours-aware
  contact layouts; very low-traffic pages: when to decline a test and what to
  offer instead.

**Method**

- Budgets and a fallback ladder for a heavy visual feature.
- Reconciling a vendor's demo timings with field timings.
- Designing the sample for labelling outcomes by channel.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "bilingual fonts", "Arabic text bigger", "zoom" -> open:
  media-and-fonts.md and accessibility file
- task words: "RTL", "right to left", "carousel" -> open: bilingual-rtl-pages.md
- task words: "audit this page", "why no conversions" -> open: cro-audit.md and
  user-research.md


## Primary sources required

web.dev and Chrome documentation, W3C WCAG, MDN, platform help pages; primary
sources only for thresholds. Every fact you write or change needs a source you
opened.


## Test first

Retrieval first: for each route, write four tasks in a client's words. The pack
passes when the agent opens the right file and applies the rule, not when it
answers well from general knowledge.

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

U02 index (link to it); no other.


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
