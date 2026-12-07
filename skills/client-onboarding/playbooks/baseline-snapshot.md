# Playbook: take the baseline snapshot

Verified: 2026-12-06. Trigger: any read access is verified, before
any change to accounts, tracking or content. Inputs: access
checklist, goal and lead definition. Output: section 11 of the
`client-brief` plus a
dated export folder.

Why first: history held by platforms expires or cannot be rebuilt, and
nothing can be proven later without a starting number.

## Data windows to know

- GA4 has no backfill for a new property; only data collected since
  set-up exists [S25]. Event data retention is 2 or 14 months on
  standard properties; set 14 months now [S6].
- Search Console shows 16 months of performance data; export it
  before it ages out [S26].
- Business Profile metrics in Analytics cover the last 6 months
  [S27].

## Steps

1. Set GA4 event retention to 14 months if analytics exists. Done when
   the setting shows 14 months [S6].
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
5. Classify tracking: trusted, partial, broken. Done when each number
   has a class and the repair owner.
6. Record the traffic channel mapping used, with GA4's default channel
   group definitions as the reference [S30].
7. Save screenshots of the current state of key assets (profile,
   top pages, current ads). Done when the folder has dated images.
8. Hand the tracking findings to the marketing-analyst with a repair
   list. Done when the analyst acknowledges.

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

## Quality gate

Every number has value, window, source and date; every tracking claim was
tested, not assumed; exports exist for every retention-limited source.

## Failure modes

- Reading the platform's number as truth when it double counts.
- Starting changes (new tags, new campaigns) before the snapshot.
- Recording an average over a window that included a one-off spike.

Effort: 3 to 5 hours.
