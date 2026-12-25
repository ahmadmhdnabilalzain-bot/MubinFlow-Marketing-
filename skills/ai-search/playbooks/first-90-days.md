# Playbook: the first 90 days

Verified: 2026-12-14. Trigger: the audit is signed off and the client has
approved the plan. Sequence by what blocks,
what is Firm, then what is Plausible and testable.

## Days 1 to 14: remove blockers

1. Fix robots.txt and firewall faults from the audit; sign the access
   memo ([access decision](../access-decision.md)). Done when logs show
   200 responses for search bots; allow ~24 hours for OpenAI and
   Perplexity to reflect changes [S1][S14].
2. Verify Search Console and Bing Webmaster Tools; check how AI
   referrals group in analytics ([measurement](../measurement.md); the
   rules are in the measurement pack, file `utm-convention`).
3. Correct wrong facts on owned pages and profiles.
4. Done when the baseline is recorded.

## Days 15 to 45: foundations

1. Rewrite the top 10 pages to the answer-first rules
   ([content](../content-that-gets-cited.md)); add original data to
   at least two.
2. Add Organization and relevant subtype markup [S36].
3. Complete profiles and feeds ([shopping and local](../shopping-and-local.md)).
4. Publish Arabic parity pages ([Arabic](../arabic-and-bilingual.md)).
5. Done when each page passes the check before it is prepared for
   release.

## Days 46 to 75: off-site

1. Draft pitches to three to five sources from the audit's
   cited-domain list ([third-party](../third-party-citations.md)); the
   client approves and sends each one.
2. Launch one original data piece (survey, price index, case count).
3. The client asks its own customers for genuine reviews on the
   platforms buyers use (we contact no one and send nothing); no
   incentives that break platform rules.

## Days 76 to 90: measure and decide

1. Re-run the prompt set; compare to baseline with ranges.
2. Review Search Console and Bing AI reports [S29][S28].
3. Report what moved, what did not, what was not measurable.
4. Choose the next quarter by evidence tier
   ([evidence table](../evidence-table.md)).


## Report settings read 2026-12-14

- Google's generative AI performance report (rolled out to all
  properties on 31 August 2026) gives clicks, impressions and CTR for
  AI Overviews and AI Mode by page, device and country. It shows
  nothing if the property is excluded from the features or has too
  few impressions, and it leaves out Search Labs experiments and the
  Gemini app [S29][S14061].
- Bing Webmaster Tools AI Performance (public preview): total
  citations, average cited pages per day, a sample of grounding
  queries, page-level citation counts and a trend line. It counts
  citations, not rank or placement, and the grounding queries are a
  sample [S28][S14062].
- IndexNow tells participating engines when pages are added, updated
  or removed, so answers can use the current version [S14062].
- OpenAI search can take about 24 hours to reflect a robots.txt change
  [S14050].

## Advanced methods

1. Day-0 export. On day 1 export both reports and the prompt-set
   baseline; keep them dated and unedited.
2. Experiment cells. Split the top 10 pages into two groups of 5;
   change one group, keep one as a control for 60 days.
3. Weekly leading list: indexed share of key pages, bot status codes,
   AI impressions (Google) and citations (Bing), prompt-set mention
   rate with its range.
4. Block-aware schedule. Hold content rewrites until the bot access
   check passes twice in a row 7 days apart.
5. Day-90 decision grid. For each action: moved, did not move, not
   measurable, next. Choose next quarter by evidence tier.
6. Recording rule. Each action has an owner, a date, a URL list and
   the metric it should move.

## More Choosing

- Brief: Google-first audience. Lead with the generative AI report
  and indexing; Bing items after.
- Brief: B2B with low Google AI exposure. Spend more of days 46 to 75
  on third-party sources that answers cite.
- Brief: local business. Days 15 to 45 start with the profile and
  business listings before page rewrites.
- Brief: one-person team. Do the leading list weekly and one change
  per fortnight.

## More traps

- Reading CTR in the AI report as comparable with classic CTR.
- Treating Bing citations as traffic.
- Changing ten things at once, then crediting the one you liked.

## Rules

- Change one class of thing at a time where possible so effects can be
  read [judgment].
- Do not promise rank or citation counts. Promise delivered actions and
  a measured before and after.
- Keep an experiments log: change, date, page, expected effect,
  result at 30 and 60 days.

## Failure modes

- Spending 20 per cent of the time on the llms files and schema while
  access or facts are wrong.
- No baseline, so nothing can be shown.
- Content produced at scale that thins quality [S3].

Effort: about 0.5 day a week for a small site, more for a large site.


## Choosing what to do first

- Brief: access or index faults found. Days 1 to 14 only, until logs
  are clean; nothing after it matters before.
- Brief: clean access, wrong facts. Facts and entity work before
  content; a wrong price in answers costs sales now.
- Brief: clean, correct, still uncited. Content and third-party
  sources (days 15 to 45 and 46 to 90); measure by prompt set.
- Brief: no capacity for 90 days. Do days 1 to 14 and the monthly
  prompt set; stop there.
