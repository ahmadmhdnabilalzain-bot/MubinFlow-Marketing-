# APIs, rules and scripts: what a program can do

Verified: 2026-12-06

Use when deciding what the agent can automate, and what must stay
with the client. Access always comes from a person granting it; the
agent never asks for a login ([guardrails](guardrails.md)).

## Google Ads

- API access levels are tied to the Google Cloud project: Explorer
  (restricts account creation, user management and billing), Basic
  (15,000 operations a day), Standard (no daily cap, after a manual
  review of about 10 business days) [S42].
- Quotas: 10,000 mutate operations per request; 2,000 conversions per
  upload request [S43].
- Offline and enhanced-lead uploads for new adopters go through the
  Data Manager API since 15 June 2026 [S34][S43].
- Scripts: 30 minutes per run (60 for manager scripts), 250 authorised
  scripts per account, 50 MB bulk upload; limits can change without
  notice [S44].
- What a program can do: read reports, create and edit campaigns, ads,
  keywords, budgets and bids, upload conversions, manage assets, run
  experiments.

## Meta Marketing API

- Rate limits sit at the ad account level and score each call: a read
  is about 1 point and a write about 3. An app on the development tier
  has a maximum score of 60 and is blocked for 300 seconds on reaching
  it; an app with full access has 9,000 and a 60-second block. Create
  and edit calls are also capped at 100 requests a second per app and
  ad account; edits to the same object at once are throttled, so wait
  at least 30 seconds and back off [S112]. Meta's label for the
  development tier is now Limited access (and Full access stays); the
  per-permission levels, standard and advanced access, are a separate
  system and keep their names [S8803].
- A program can create and edit campaigns, ad sets and ads, read
  insights, manage audiences, and send server events through the
  Conversions API [S8].
- Automated rules inside Ads Manager can pause or change budgets on
  conditions; treat them like scripts and put them in the change log
  [S162]. Worked recipes, floors and ceilings are in
  [Meta automated rules](meta-automated-rules.md): notify first, a
  spend floor before any pause, a 20% once-a-week ceiling on any raise,
  and the plan's cap in the rule itself.

## LinkedIn, TikTok, Snapchat

- LinkedIn Marketing API: Development tier edits up to 5 ad accounts;
  Standard is unlimited. Daily limits per app and per member reset at
  midnight UTC; versioned APIs retire (version 202601 sunsets 15 January
  2027) [S72][S73].
- Snapchat Marketing API: about 20 requests a second per app and 10 per
  token [S86].
- TikTok Marketing API: each developer app starts at Basic with 10
  requests a second, 600 a minute and 864,000 a day; Advanced is 20, 1,200
  and 1,728,000; Premium 30, 1,800 and 2,592,000; Ultimate 50, 3,000
  and 4,320,000. Endpoints also have their own limits, and an increase
  is requested one level at a time [S113].

## Agent rules for automation

1. Read freely; write only inside the plan's guardrails.
2. Every write is logged with date, object, old value, new value and
   reason, in a change log kept with the build sheet.
3. Dry run first: produce the list of intended changes and have the
   performance lead sign off the list in bulk before the client releases
   the first live run.
4. Budget and bid writes need a ceiling in code: never above the
   cap; never more than the step in the guardrails.
5. Use pause as the safe default on error: stop and report.
6. Automation never sends customer personal data to a platform without
   the consent basis recorded.
7. Respect rate limits: back off on 429 and retry later; do not
   rotate tokens to dodge a limit.

## Scripts worth having

- Daily spend against cap, with alert at 90%.
- Broken-URL checker on final URLs.
- Search-term export with cost, for review (never auto-add negatives
  without review).
- Anomaly report: spend, clicks, conversions against the 7-day
  average. Design it as below.

### Design an anomaly or reconcile rule

1. Each rule has a stated threshold and the named fault it catches.
2. The report has two blocks: findings (a breach of a rule, with
   value, threshold and next action) and a short watch list, capped
   at five lines.
3. A rule that fires on clean data is wrong; tighten it before use.
4. Test on a seeded file with known faults and on a clean file; the
   clean file must give no output.
Reason: noise teaches the reader to ignore the report.
Worked case: an invented spend file, four rules: daily spend above
110% of cap; clicks with zero sessions for two days; conversions
down 40% on the 7-day average; final URL not returning 200. Three
seeded faults give three findings; a near-miss at 95% of cap is on
the watch list, not a finding.
