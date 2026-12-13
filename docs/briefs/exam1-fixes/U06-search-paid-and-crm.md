ROLE: WORKER

# Brief U06: Search, paid media and CRM

Exam 1 fixes, wave 2.

Branch `claude/fix-u06-search-paid-crm`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Close gaps and add the
closing control step in the SEO, paid-media and CRM packs.


## The cause, and what it means for the fix

Most misses were one element short: the answer set out the right change and
omitted how it is tested, monitored or reviewed afterwards. Some knowledge is
missing (a platform policy, a seasonal control, a messaging rule). Two playbooks
were never opened because nothing led to them.


## Files you own

- skills/seo-specialist/
- skills/ppc-specialist/
- skills/performance-lead/
- skills/crm-email-specialist/
- and their evals folders


## Files you must not touch

- the files named in unit U04 (settled facts)
- skills/measurement/ (U02)


## Topics to build or fix


**Route**

- A mass-disapproval task to the disapproval playbook and channel-rejection
  file; a keyword-variant or Arabic query task to the keyword research playbook;
  a board or headline-report task to the lifecycle report playbook; a tracking
  fault found while the channel owner is away to the risk-controls hand-off
  table.

**Depth**

- Search advertising trademark policy: competitor marks as keywords and in ad
  text, resellers, what the ad and the page must show. Read the platform policy
  pages; the pack is unverified today.
- Peak-event bidding: hourly monitoring, thresholds, rollback; seasonal
  adjustment.
- Multi-platform budget split and test design for a new brand.
- Messaging for health reminders and recycled numbers; frequency caps colliding
  with welcome and transactional series; a central queue and a stale-message
  rule.

**Method**

- SEO: ranking the causes of pages crawled but not indexed; testing locale
  redirects from several countries; other demand sources beside Search Console
  for variant keywords; paid listings and link attributes with the consequence
  for the seller.
- PPC: mass disapproval, triage and prevention.
- CRM: moving to a new sending platform (lists, suppressions, authentication
  order); completing a flow for every audience segment; internal consistency of
  a stated rule set.
- SEO: a fix plan that names the content facts a machine reader quotes, and a
  re-run that reports ranges.
- CRM: defining engagement; merging duplicates where consent differs; report
  headlines when attributed and incremental figures differ.


## Route: task words that should lead to a file

Make the pack `SKILL.md` router (and the first lines of the file) lead from
words like these to the file named. The words are examples: write your own set
in a client's voice.

- task words: "ads disapproved after the site change" -> open: disapproval.md
- task words: "Arabic keyword variants", "search volume gaps" -> open:
  keyword-research.md
- task words: "headline for the board report" -> open: lifecycle-report.md


## Primary sources required

Google Ads and Microsoft Advertising policy pages; Google Search Central; ESP
and WhatsApp business documentation. Every fact you write or change needs a
source you opened.


## Test first

Retrieval first for the routes, then method tasks in a client's words.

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

U02 and U04 (do not edit the files U04 owns).


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
