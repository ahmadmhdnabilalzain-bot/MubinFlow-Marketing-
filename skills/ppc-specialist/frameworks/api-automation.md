# APIs, rules and scripts: what a program can do

Verified: 2026-12-06

Use when deciding what the agent can automate, and what must stay
with a person. Access always comes from a person granting it; the
agent never asks for a login ([guardrails](guardrails.md)).

## Google Ads

- API access levels are tied to the Google Cloud project: Explorer
  (restricts account creation, user management and billing), Basic
  (15,000 operations a day), Standard (no daily cap, after a manual
  review of about 10 business days) [unverified].
- Quotas: 10,000 mutate operations per request; 2,000 conversions per
  upload request; a budget change 12 hours apart per account
  [S21].
- Offline and enhanced-lead uploads for new adopters go through the
  Data Manager API since 15 June 2026 [S19][S21].
- Scripts: 30 minutes per run (60 for manager scripts), 250 authorised
  scripts per account, 50 MB bulk upload; limits can change without
  notice [unverified].
- What a program can do: read reports, create and edit campaigns, ads,
  keywords, budgets and bids, upload conversions, manage assets, run
  experiments.

## Meta Marketing API

- Access needs an app with the right permissions and business
  verification; rate limits are per app and per ad account
  [unverified]. Check the current limits page before building batch
  jobs.
- A program can create and edit campaigns, ad sets and ads, read
  insights, manage audiences, and send server events through the
  Conversions API [S7].
- Automated rules inside Ads Manager can pause or change budgets on
  conditions; treat them like scripts and put them in the change log.

## LinkedIn, TikTok, Snapchat

- LinkedIn Marketing API: Development tier edits up to 5 ad accounts;
  Standard is unlimited. Daily limits per app and per member reset at
  midnight UTC; versioned APIs retire (version 202601 sunsets 15 January
  2027) [unverified].
- Snapchat Marketing API: about 20 requests a second per app and 10 per
  token [unverified].
- TikTok Marketing API: rate limits were not confirmed on the page read
  [unverified].

## Agent rules for automation

1. Read freely; write only inside the plan's guardrails.
2. Every write is logged with date, object, old value, new value and
   reason, in a change log kept with the build sheet.
3. Dry run first: produce the list of intended changes and have the
   performance lead approve in bulk before the first live run.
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
  average.
