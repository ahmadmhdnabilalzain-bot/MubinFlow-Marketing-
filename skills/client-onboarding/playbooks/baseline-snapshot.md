# Playbook: take the baseline snapshot

Verified: 2026-12-06. Trigger: any read access is verified, before
any change to accounts, tracking or content. Inputs: access
checklist, goal and lead definition. Output: section 11 of the next
version of the `client-brief` (the first was signed before access, so
the snapshot never waits on a document it comes before) plus a
dated export folder.

Why first: history held by platforms expires or cannot be rebuilt, and
nothing can be proven later without a starting number.

## Data windows to know

- GA4 has no backfill for a new property; only data collected since
  set-up exists [S25]. Event data retention is 2 or 14 months on
  standard properties; set 14 months once the plan is approved [S6].
- Search Console shows 16 months of performance data; export it
  before it ages out [S26].
- Business Profile metrics in Analytics cover the last 6 months
  [S27].

## Steps

1. If analytics exists, read its event retention; under 14 months,
   make 14 months the first change in the plan. Done when the setting
   or the plan line is recorded [S6].
2. Export performance history while it exists: Search Console 16
   months, Business Profile 6 months, ad accounts all available,
   social insights all available. Done when each export is dated in
   the folder.
3. Record the starting value of every number the brief records (goal
   metric, lead counts, ceiling basis): window, source, definition,
   date taken. Done when the analyst can re-pull each number.
4. Take a tracking sanity check, in this order:
   - Does a conversion event fire once per real conversion? Test
     with a real or test submission and compare counts.
   - Google Ads conversions: check status and verify with Tag
     Assistant [S29].
   - GA4: use DebugView, mark real outcomes as key events.
   - Meta: use the Ads Data Advisor tool and Events Manager tests
     [S28].
   - Calls and WhatsApp clicks: tracked or not.
   - Source field in the CRM or sheet: filled or not.
   - Cross-check platform conversions against the client's own
     record of enquiries for the last 30 days. Done when each
     difference above 20 per cent has a named cause [judgment].
5. Take the search-visibility baseline before any content, tag or
   profile change; the
   [worked example](../examples/visibility-baseline-worked.md) shows
   which pulls each tool makes. Record three numbers, each
   with window, tool, date
   and the terms used in English and Arabic [judgment]:
   - Share of search: the brand's search interest against each named
     competitor, same window and UAE region, from one tool only. Done
     when the analyst can re-pull the figure.
   - AI-search visibility: run the fixed prompt set of the
     [AI search pack](../../ai-search/SKILL.md) (file `measurement`)
     once, logging brands named, sources cited and whether the client's
     own pages are linked. Done when the prompt set and answers are in
     the export folder.
   - Owned signals: the Search Console generative AI report and the
     Bing AI performance report, where the property shows them. Done
     when each is dated or marked "Not known:" with the reason.
6. Classify tracking: trusted, partial, broken. Done when each number
   has a class and the repair owner.
7. Record the traffic channel mapping used, with GA4's default channel
   group definitions as the reference [S30].
8. Save screenshots of the current state of key assets (profile,
   top pages, current ads). Done when the folder has dated images.
9. Hand the tracking findings to the marketing-analyst with a repair
   list. Done when the analyst acknowledges. Name the share-of-search
   figure in the same hand-off, with its definition of share.

## Takeover from another agency

When the client quotes a previous agency's return, read the
[takeover baseline](takeover-baseline.md) first: it reduces the claim
to arithmetic and sets the exports for the week.

## Decision points

- A figure the client brief marks "Not known:" is no value, never 0
  and never a placeholder: do not compute with it, carry the "Not
  known:" and who is asked into your own document, and say what the
  work does meanwhile.
- Tracking broken: the baseline for that number is the client's own
  records for the last three months; note the lower confidence and
  schedule the repair in the first 14 days.
- Seasonal baseline: if the sector peaks (air conditioning April to
  September), record the same month last year; a flat baseline would
  mislead [judgment].
- No history at all: baseline is zero or the first two weeks of
  clean data; say so and defer targets until week 3.
- Brand new or not named in any answer: an AI-search mention count of
  zero is valid only after the full prompt set ran; before that, write
  "Not known:". Share of search with no searches in the window is
  "Not known:", not zero [judgment].
- Sources overlap by an unknown amount: the baseline is the proven
  floor (the deduplicated count you can verify). The sum of the sources
  is the ceiling, labelled "ceiling, overlap unknown". Show cost per
  lead and rates on the floor first, the ceiling in brackets. Until the
  lists are matched, the floor is the larger single source after its
  own duplicate clean (never "Not known", never the sum): with sources
  of 120 and 80 the floor is 120, the ceiling 200. The baseline row
  carries the floor; the ceiling is labelled beside it. Ask who
  can say how many people appear twice, and by when. Reason: a target
  set on the ceiling flatters the start, and the later gain is smaller
  than it looks. Dedupe method: [data quality checklist](
  ../../measurement/data-quality-checklist.md) [judgment].
- Share tools differ in scale: never compare one tool's index with
  another's; use one tool per client for the whole series [judgment].

## The Not known: register (one row per item)

Columns: item; why not pulled; who is asked; asked on; chase on;
meanwhile.

- Search Console clicks: agency not yet added; Faisal; 2026-12-14;
  2026-12-17; public pulls only.
- "Always in ChatGPT": client belief; the `ai-visibility` package
  runs the prompt set; 2026-12-14; 2026-12-18; logged "stated",
  untested.

Every Not known: row names who is asked (the client's contact or a
named tool) and two dates. A row with no date
is not finished.

## Quality gate

Every number has value, window, source and date; overlapping sources
show floor first, ceiling labelled; every tracking claim was
tested, not assumed; exports exist for every retention-limited source.
Share of search and AI-search visibility carry their terms, prompt set
and tool, and the analyst can re-run them.

## Worked case: two lead lists that overlap

Invented client: a tile supplier. The form list has 140 leads in the
window; the call log has 85. Matching on phone number proves 12
people in both. The floor is 140 + 85 - 12 = 213 verified distinct
leads. The ceiling is 225, "ceiling, overlap unknown", because the
call log has 30 callers with no number and some may be on the form.
Ad spend AED 9,000: cost per lead AED 42 on the floor (AED 40 on the
ceiling, in brackets). The baseline row says 213. Ask the shop
manager, by 2026-12-20, who can say how many callers also filled the
form. Later targets are set on 213, never on 225.

## Failure modes

- Reading the platform's number as truth when it double counts.
- Starting changes (new tags, new campaigns) before the snapshot.
- Recording an average over a window that included a one-off spike.

Effort: 3 to 5 hours.
