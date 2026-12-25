# Framework: Google updates, December 2026 note

Verified: 2026-12-24. This is a dated note. Re-open the Search Status
Dashboard before using it; its facts change within days. [S123]

Use when: a client's organic numbers move in late 2025 to early 2027,
or someone wants to launch, test or migrate around an update.

## What the dashboard shows on 2026-12-24

- **December 2026 core update: complete.** Preannounced 24 November,
  released 2 December, complete 18 December; all locations and
  languages. Google described improvements to how its systems understand
  and rank relevant content, including for longer and more complex
  questions, and to personalised results for people who have
  personalisation on. [S123]
- **January 2027 core update: preannounced 16 December, not yet
  released.** Scheduled for January 2027; it focuses on how systems
  evaluate content, including freshness, especially for longer, more
  complex questions. [S123]
- **December 2026 spam update: complete**, 8 to 9 December; global.
  [S123]
- **November 2026 core update: complete**, 10 to 24 November. [S123]
- Earlier 2026 entries: core updates in March and May; spam updates in
  March, June, August and September; a Discover update in February.
  [S33] [S123]

## What to do, in order

1. **Read the December window now.** Google says to wait at least a
   full week after completion, so from 25 December compare a week after
   18 December with the week before 2 December. [S32]
2. **Take a baseline for January.** Export Search Console performance
   for the last 28 days and the same days a year earlier, by page,
   query, country and device, split Arabic and English. Save it with
   the date. [S32]
3. **Freeze for the January release, do not fix.** Do not launch a
   redesign, migration, large template change or test between its
   release and one week after completion; attribution is lost.
   [S32][judgment]
4. **Size the move before acting.** Small drop (position 2 to 4): leave
   the pages alone. Large, sustained drop (4 to 29): assess the whole
   site against Google's helpful-content questions. [S32]
5. **No quick fixes.** Google warns against removing an element because
   it "heard" it was bad, and calls deleting content a last resort. [S32]
   See [pruning](pruning-consolidation.md).
6. **Do not promise recovery.** Say what the update is, what changed in
   the data and what the next review date is. No ranking guarantees.
   [S32]

## What the December 2026 wording suggests (judgment)

These are readings of Google's text, not facts. [judgment]

- "Longer and more complex questions": expect movement on long, natural
  queries and in conversational search. Check which query lengths
  moved before looking at pages.
- "Personalised results": two people see different results, so a single
  rank check can mislead. Prefer Search Console averages over spot
  checks and say so in the report.
- Arabic and English can move differently. Report them separately
  ([multilingual](../playbooks/multilingual-seo.md)).

## December spam update: check programmatic sets first

The spam update completed on 9 December. If a client has templated pages
at scale, vendor-run sections or bought links, compare the 8 to 9
December window with the week before. [S123] Policies in play:
[programmatic guardrails](programmatic-seo-guardrails.md) and
[link quality and spam](link-quality-spam.md). A spam-policy problem is
fixed by removing the cause, and recovery follows the next relevant
system run, not on request. [S111][judgment]

## Reporting wording for the client

"A broad Google update ran from 2 to 18 December and another is
scheduled for January 2027. We have saved the numbers from before each.
We compare like with like a week after an update ends and make no
template changes while one is rolling out."


## Planning range and pace

- Past durations on the same page give a planning range: core
  rollouts of about 11 to 18 days (March 2026 12 days, May 2026 11
  days, November 2026 13 days, December 2025 18 days); spam
  updates from under a day to about 26 days (March 2026 under a day,
  August 2025 26 days) [S14014]. Plan a freeze of about three weeks
  and re-read the dashboard before ending it [judgment].
- Google says some changes show in days and others take several
  months to be confirmed, and that waiting a few weeks before
  re-checking Search Console is normal [S14015][S14016].

## Advanced methods

1. Event window table. For each update keep start, end, the baseline
   window and the comparison window as dated cells, so a later
   reader reproduces the comparison.
2. Query-length split. Bucket queries by word count and compare the
   change per bucket; the December wording points at long queries.
3. Personalisation control. Use Search Console averages over 28 days
   rather than spot checks; two people see different results.
4. Control pages. Mark 10 pages that were not touched in the quarter
   as controls; if they moved with the treated pages the cause is
   outside your changes.
5. Language split. Report Arabic and English separately; a drop in one
   with a flat other points away from sitewide quality.

## Choosing

- Brief: launch planned inside the window. Move it, or ship with a
  baseline and say attribution is lost; the client decides. Why not
  ship quietly: the effect cannot be read.
- Brief: client asks for a quick fix during a rollout. Offer only
  measured fixes from the technical list; hold content changes.
- Brief: site with templated pages. Check the spam window first.
- Brief: no Search Console. Say what cannot be compared; use
  analytics landing pages as a weaker baseline.

## Keep this note current

When the dashboard posts the release, the end of the rollout, or a new
update, update this file, the list in
[traffic drop](../playbooks/traffic-drop-diagnosis.md) and the testing
line in [forecasting and testing](forecasting-testing.md) in the same
edit. Record the date you checked.
