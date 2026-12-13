ROLE: WORKER

# Brief U04: Platform and tool facts to settle

Exam 1 fixes, wave 1.

Branch `claude/fix-u04-platform-facts`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Settle from the platform's
or standard's own page a set of facts in role packs that reviewers could not
confirm or that disagree between sources.


## The cause, and what it means for the fix

A pack stated a figure or rule that the platform's page does not support, or two
sources disagreed and the pack picked one without saying, or a rule was stated
with no source tag. Agents repeated the pack. The fix is the primary source,
read and cited.


## Files you own

- skills/performance-lead/frameworks/automation-governance.md
- skills/ppc-specialist/frameworks/google-lead-signals.md
- skills/measurement/offline-events-to-ga4.md
- skills/crm-email-specialist/uae.md
- skills/crm-email-specialist/frameworks/whatsapp-cost-model.md
- skills/crm-email-specialist/playbooks/crm-setup-clean.md
- skills/community-manager/checklists/reply-before-sending.md
- skills/community-manager/tools.md
- skills/blender/colour-ocio-aces.md
- skills/quality-reviewer/uae.md
- skills/seo-specialist/frameworks/structured-data.md
- skills/video-production/captions.md
- skills/film-editor/frameworks/reading-time.md
- lines only: the same fact where it recurs in other files of these packs;
  `sources.md` entries (append only)


## Files you must not touch

- everything else in those packs (their units own it)


## Topics to build or fix


**Correct**

- Automated-bidding conversion minimums: what each platform page says about the
  volume needed to evaluate results and the volume needed for a given strategy;
  two pages state different figures for different purposes. Write each with its
  purpose; remove any figure you cannot find on a page.
- Imported offline conversions: which time each platform wants (the event's own
  time or the click time), lookback limits, and what happens to a late one. Read
  each platform's page.
- Messaging prices printed in the CRM pack: the owner rule is that a price is
  never printed as current. Remove each printed rate or label it a dated
  snapshot with "read the rate card that day", keep the category definitions and
  the pricing model, and fix any rule on mobile number format against the
  international standard.
- The window in which a business may reply privately to a comment on each
  platform. Read the platform documentation and align the pack.
- HDR reference white: what the broadcast recommendation and the software manual
  each say for video and for stills, and reconcile them in the colour page.
- The end of one search rich-result type: what the search-engine documentation
  says, the date, which sites it applied to, and what to tell a client who asks
  for the markup.
- Streaming-platform subtitle limits for Arabic and Latin scripts: reading rate
  for adult and children's programmes, characters per line, lines, minimum
  duration. Read each platform's style guide; write one dated table and align
  the other files.
- Untagged claims in the review pack's UAE notes on gesture, dress and custom:
  tag each with a source, or mark it unverified or judgement.


## Primary sources required

Google Ads, Google Analytics, Meta, TikTok and WhatsApp business pages; ITU-R
BT.2408; the Blender manual; Google Search Central; Netflix and other platform
timed-text style guides; Unicode, ITU E.164. Every fact you write or change
needs a source you opened.


## Test first

Fact retrieval: write questions a colleague would ask about each fact, run each
on the role agent that holds the file, and confirm it now answers from the
settled line and gives the date. Also test one task where the right answer is
"read the page that day".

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
- Every changed fact has a source block with the date you read it.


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

None. U06, U07, U09, U10 and U13 leave these files to you.


## Report

Send it with `send_message` to the lead session
`session_01MHFn2pwRS2woUkdnhv1mdf`.

In your last message: branch tip; files changed; the practice tasks you wrote
and the before and after table (opened the right file; used the line; answer
complete); each fact with its source and date; anything you could not source or
test; anything this brief got wrong or left out.
