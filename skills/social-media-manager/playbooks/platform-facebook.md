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
  monetisation. [S22]
- API reels: 3 to 90 seconds, 9:16, 1080 x 1920 recommended, 24 to 60
  frames per second. [S21]
- API scheduling for Reels: more than 10 minutes and at most 29 days
  ahead; 30 API reels per Page per rolling 24 hours. [S21] For other
  posts one page says 30 days and another 75; plan with 30. [S21]
- Meta Business Suite scheduling window and comment keyword filters
  could not be read on a primary page. [unverified] Check the tool.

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
only posts it created. [S21] Do not build comment auto-hiding without
the response matrix.

## Failure modes

- Cross-posting an Instagram reel with its watermark: it is
  deprioritised; export clean. [S22]
- Letting an old Page run empty: it still appears in search; keep
  hours, address and links correct.

## Quality gate

Pre-publish checklist; event dates checked against the client.

## Effort

Two to three hours a week.
