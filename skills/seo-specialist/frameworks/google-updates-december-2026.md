# Framework: Google updates, December 2026 note

Verified: 2026-12-14. This is a dated note. Re-open the Search Status
Dashboard before using it; its facts change within days. [S123]

Use when: a client's organic numbers move in late 2025 to December 2026,
or someone wants to launch, test or migrate during December.

## What the dashboard shows on 2026-12-10 (re-read 2026-12-14: same)

- **December 2026 core update: announced, not yet released.** Google
  posted it on 24 November 2026 as scheduled for release in December,
  and described it as improvements to how its systems understand and
  rank relevant content, including for longer and more complex
  questions, and to personalised results for people who have
  personalisation on. It applies to all locations and languages. [S123]
  At the verified date the entry has no rollout start and no end; the
  dashboard history on 2026-12-14 still lists it as "Information" with
  no duration.
- **December 2026 spam update: complete.** Released 8 December 2026,
  rollout complete 9 December; global, all languages. [S123]
- **November 2026 core update: complete.** 10 to 24 November 2026. [S123]
- Earlier 2026 entries: core updates in March and May; spam updates in
  March, June, August and September; a Discover update in February.
  [S33] [S123]

## What to do, in order

1. **Freeze, do not fix.** Do not launch a redesign, migration, large
   template change or test between the release of the core update and one
   week after its completion on the dashboard; attribution is lost.
   [S32][judgment]
2. **Take a baseline now.** Export Search Console performance for the
   last 28 days and the same days a year earlier, by page, query,
   country and device, split Arabic and English. Save it with the
   date. This is the "before" window. [S32]
3. **Read the right window later.** Google says to wait at least a full
   week after completion, then compare that week with the week before
   the rollout began. [S32]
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

"A broad Google update was announced on 24 November and is scheduled
for December. We have saved the numbers from before it. We make no
changes to your site's templates until a week after it ends, then we
compare like with like and tell you what moved and why."


## Reading on 2026-12-14 (the 2026-12-10 reading is kept above)

- The ranking-updates page still lists the December 2026 core update
  (24 November) as information only: no rollout start or end is
  shown. The December 2026 spam update (8 December) shows a duration
  of 1 day 4 hours, so it is complete [S14014].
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
