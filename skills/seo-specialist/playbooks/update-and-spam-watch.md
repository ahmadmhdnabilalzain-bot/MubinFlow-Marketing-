# Playbook: Google update and spam-policy watch

Trigger: weekly monitoring; any entry on the Search Status Dashboard;
a change to Google's spam policies or documentation; a client
launch within a month. Inputs: change log, Search Console exports,
`ranking-report`. Output: a watch note per event and a freeze calendar.
Verified: 2026-12-14. The dated state of updates is in
[the December note](../frameworks/google-updates-december-2026.md).

## What a senior does

Treat updates as weather, not as blame: record, protect attribution,
read the window after it ends, act only on evidence, promise nothing.

## Routine

1. Weekly: open the dashboard; list anything started, announced or in
   progress, core, spam or other. [S33][S123] Done when the note says
   "none", or names each with its dates.
2. Monthly: read Google's documentation updates page and the spam
   policies page for changed rules (new abuse types, removed rich
   results); log each with date and the pages of ours affected.
   [S36][S26]
3. On an announcement: take a baseline the same day (28 days and the
   same days last year, by page, query, country, device, language;
   saved with the date). [S32]
4. Freeze from release to one week after completion: no migration,
   template change, mass redirect, prune or test. Put the freeze on the
   shared calendar and tell the web-developer. [S32][judgment]
5. After completion plus a week: compare that week with the week before
   the rollout began, segment by page type, intent, language, brand and
   non-brand. [S32] Done when the note says moved, not moved, or
   cannot tell.
6. Decide by size: a few positions, leave it; a large sustained fall,
   review the affected pages against the helpful-content questions
   ([diagnosis](traffic-drop-diagnosis.md)). [S32][S28]
7. For a spam update, check first the sets that policies name:
   templated pages, scaled content, bought or exchanged links, expired
   domain use, hacked content. [S26][S111] Remove the cause; recovery
   follows later system runs, on no date.
8. Tell the client within a working day: what Google announced, what
   we saved, when we will report
   ([communication](../frameworks/executive-seo-communication.md)).


## Settings read 2026-12-14

- The ranking-updates page lists each event with date and duration;
  open it weekly. Core rollouts in 2025 to 2026 ran about 11 to 18
  days; spam updates from under a day to about 26 days [S14014].
- Google's debugging guide: a small drop in position (for example 2
  to 4) can come with little change in impressions and needs no
  radical change; a large drop (for example top 10 to 29) calls for a
  review of the whole site; wait a few weeks before re-checking
  [S14015].
- Check the Search Console Data Anomalies page first: a logging or
  processing change can mimic a drop [S14015].
- Core update guidance: changes can show in days, or take months to
  be confirmed; deleting content is a last resort [S14016].

## Advanced methods

1. Dated event card per update: dates, baseline file name, comparison
   file name, segments read, result, next review date.
2. Freeze register: every freeze with its start, its planned end and
   the actual end read from the dashboard.
3. Spam-check list built from the policy page: scaled content, site
   reputation abuse, link spam, expired domain use, hacked content,
   cloaking, doorway pages; tick each with evidence.
4. Policy-diff habit: save the spam-policy page text monthly and diff
   it; changes show in the diff before blogs report them.
5. Counter-evidence rule: before blaming an update, show the drop
   began within the update dates and pages outside the segment moved.

## Choosing

- Brief: one-person team, many small clients. Weekly check of the
  dashboard and one shared freeze calendar; baseline exports only for
  clients with launches in the window.
- Brief: client with scaled content. After a spam update review
  those sets first, not the whole site.
- Brief: client with a hacked-site history. Read Security Issues and
  Manual Actions reports before any content theory.
- Brief: client demands a reaction within 24 hours. Send the dated
  note and the baseline; promise the review date, not a fix.

## Decision points

- Launch due inside a freeze: move it, or ship with a baseline and say
  attribution will be lost; the client decides.
- Our drop precedes the update: it is not the update; use the
  diagnosis order.
- Competitor rises during an update: do not copy; compare page type
  and evidence first.

## Failure modes

- Fixing mid-rollout. Detect: edits dated inside the window.
- Blaming an update with no timing evidence.
- Missing the baseline. Detect: no saved export before release.

## Worked example: Tharwa Advisory (made-up dates)

The dashboard shows a core update released 10 November, complete 24
November. Baseline saved on 10 November; freeze to 1 December; the
VAT guide fell from 6 to 9 on 14 November, a segment of one page type.
Report on 2 December: moved, cause not established, refresh planned
with the partner's fact check; no recovery date.
