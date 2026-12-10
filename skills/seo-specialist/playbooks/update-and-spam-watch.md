# Playbook: Google update and spam-policy watch

Trigger: weekly monitoring; any entry on the Search Status Dashboard;
a change to Google's spam policies or documentation; a client
launch within a month. Inputs: change log, Search Console exports,
`ranking-report`. Output: a watch note per event and a freeze calendar.
Verified: 2026-12-10. The dated state of updates is in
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

## Worked example: Tharwa Advisory

The dashboard shows a core update released 10 November, complete 24
November. Baseline saved on 10 November; freeze to 1 December; the
VAT guide fell from 6 to 9 on 14 November, a segment of one page type.
Report on 2 December: moved, cause not established, refresh planned
with the partner's fact check; no recovery date.
