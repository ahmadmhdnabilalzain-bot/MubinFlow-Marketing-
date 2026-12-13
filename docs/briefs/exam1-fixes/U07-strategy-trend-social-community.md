ROLE: WORKER

# Brief U07: Strategy, trend, social and community

Exam 1 fixes, wave 1.

Branch `claude/fix-u07-strategy-social`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Add the decision method
that closes each analysis in the strategy and trend packs, and fix the routing
and pack-conflict gaps in social and community.


## The cause, and what it means for the fix

Strategy and trend answers were right and ended before the decision: an expected
value without every state, a forecast without sensitivity, a peak joined late.
Social answers stopped at the first file read, or missed a market-specific file
nothing led to. Two pack rules conflict with how reviewers read the task; both
are decided below and stay.


**Decided by the lead (13 December)**

- The community pack's rule for a legal threat stays as written: one neutral
  public line, no admission, then private contact and the escalation the pack
  sets. Do not change it.
- The social pack's repurposing rule is an owner rule (one post, fitted to each
  platform by size, not new content per platform). Keep it.


## Files you own

- skills/marketing-strategist/
- skills/trend-analyst/
- skills/social-media-manager/
- skills/community-manager/
- and their evals folders


## Files you must not touch

- files named in unit U04 (private-reply window lines)
- skills/measurement/ (U02; link to it)


## Topics to build or fix


**Method**

- Expected value and break-even probability under uncertainty.
- Funnel forecasts with cost inflation and click loss; budgeting against
  marginal return; the order of budget cuts into a peak.
- Share of voice from a two-firm rate-card tool; survivorship in a CRM profile;
  reading a listening series with two simultaneous changes and an export window
  of unequal length.
- Timing a trend join.
- Post-mortems of past calls.
- Keeping a deliverable consistent with the rules it states; testing an audience
  or conversion assumption instead of assuming it; costing an unfunded on-call
  or coverage gap and raising a change request.
- Social: mapping a campaign job to its primary metric; restating a view-count
  change like for like; community: an out-of-hours matrix from contact hours.

**Depth**

- Numeric alert thresholds for a competitor watch; competitive intelligence by
  pretext (what the agency never does).
- Seasonal budgets: a media-cost index and a date reserve; discount depth and
  pull-forward.
- The marginal-cost caveat on acquisition cost.

**Route**

- A branch or launch announcement for a Saudi audience to the Saudi language and
  calendar files in `gcc-markets`; a children's personal-data question to the
  compliance section (U03 makes it findable); an illness or product-safety
  cluster to the crisis-severity ladder with its minutes in the response matrix
  row.
- A competitor-move task to the competitor-watch playbook.

**Both pack rules stay** (see "Decided by the lead" above): do not change
either rule and do not ask the owner about them.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "launch in Saudi", "Saudi audience" -> open:
  gcc-markets/saudi-language.md
- task words: "customer is ill", "product safety" -> open: crisis-severity.md
- task words: "what changed at a competitor" -> open: competitor-watch.md


## Primary sources required

Platform business pages; the Gulf-market pages in compliance; published
decision-analysis texts. Every fact you write or change needs a source you
opened.


## Test first

Retrieval first for the routes; method tasks must end in a decision, not a
number.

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

U02 (index), U03 (compliance section), U04 (leave its lines).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
