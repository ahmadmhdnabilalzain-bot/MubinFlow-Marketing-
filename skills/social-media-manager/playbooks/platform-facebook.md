# Playbook: Facebook Pages

Verified: 2026-12-06

## Trigger

A client's audience is 35 and over, runs community or events, uses
Groups, or needs a Page for ads and a business listing. Daleel and
Sahaab keep a Page; Rimal's Page mostly serves ads.

## Inputs

Calendar, reels and photos, community rules.

## Facts to plan with

- Meta says content filmed or produced by the Page owner is original;
  duplicated or lightly edited content is deprioritised in Feed and
  Reels, and repeat offenders can lose recommendation and
  monetisation. [S73]
- API reels: 3 to 90 seconds, 9:16, 1080 x 1920 recommended, 24 to 60
  frames per second. [S72]
- API scheduling for Reels: more than 10 minutes and at most 29 days
  ahead; the daily reel cap is in the platform-specs pack. [S72] For other
  posts one page says 30 days and another 75; plan with 30. [S71]
- Facebook Page posts can be scheduled between 20 minutes and 29 days
  ahead. [S148] The Business Suite comment keyword filters were not
  read on a page; check the tool. [unverified]

## Steps

1. Decide the Page's role in the strategy: service desk and listing,
   community, ad vehicle. Done when it is written.
2. Post three times a week [judgment]: one reel, one photo or text post
   with a local angle, one event or offer. Done when scheduled.
3. Reply to comments within the window in `community-rules`.
4. Use the Page inbox for service; see
   [inbox and DMs](inbox-and-dms.md).
5. Log.

## Automation

Pages API posting needs `pages_manage_posts`, and an app can edit
only posts it created. [S71] Do not build comment auto-hiding without
the response matrix.

## Failure modes

- Cross-posting an Instagram reel with its watermark: it is
  deprioritised; export clean. [S73]
- Letting an old Page run empty: it still appears in search; keep
  hours, address and links correct.

## Quality gate

Pre-publish checklist; event dates checked against the client.

## Effort

Two to three hours a week.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- Meta's Business Help page "Advertising in multiple languages"
  (en-gb.facebook.com/business/help/1852644738394400) says one ad can
  show in several languages and lists English to Arabic automatic
  translation. It names no dialect. Page not read in full: the
  scrape tool had no credits; read as a search summary.
- Dialect targeting or dialect advice from Meta: not found. Looked
  at the Business Help Centre via search, 2026-12-11.
- Language targeting uses the language set on the person's account,
  not their location (third-party guide; Meta's page not reached).
- Reels multi-language limit: third-party claim, not confirmed.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
