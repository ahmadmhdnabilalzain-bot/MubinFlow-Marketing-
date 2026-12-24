# Playbook: Facebook Pages

Verified: 2026-12-14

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
- Meta lists low-value edits of someone else's post (borders, added
  captions, a changed speed) as unoriginal, and says repeat posting can
  make an account non-recommendable and demonetised; it can be
  appealed. [S73]
- API reels: 3 to 90 seconds (60 at most for a reel shared as a Page
  story), 9:16, 1080 x 1920 recommended, 540 x 960 minimum, 24 to 60
  frames per second, H.264 or H.265, AAC from 128 kbps. [S72] At most
  30 API-published reels in 24 hours, and 10 collaborator invitations
  per Page in 24 hours. [S72] The reels page, read 2026-12-14, gives
  no scheduling range: the earlier "10 minutes to 29 days" is
  [unverified].
- In the app every video is shared as a Reel, any length (since
  September 2025). Export 30 fps or lower; audio 48 kHz through the API,
  44.1 kHz by hand upload.
- API feed posts: the publish time must lie 10 minutes to 30 days after
  the request; the earlier "75 days" reading is gone from the page, so
  plan with 30. [S71]
- Facebook Page posts can be scheduled between 20 minutes and 29 days
  ahead. [S148] The Business Suite comment keyword filters were not
  read on a page; check the tool. [unverified]

## Steps

1. Decide the Page's role in the strategy: service desk and listing,
   community, ad vehicle. Done when it is written.
2. Post three times a week [judgment]: one reel, one photo or text post
   with a local angle, one event or offer. Done when scheduled.
3. Replies to comments belong to the ads management service (4uo), in
   the window in `community-rules`; the content service sends none.
4. Use the Page inbox for service; see
   [inbox and DMs](inbox-and-dms.md).
5. Log.

## Automation

Pages API posting needs `pages_manage_posts`, and an app can edit
only posts it created. [S71] Do not build comment auto-hiding without
the response matrix.

## Re-read 2026-12-14

- Scheduling in Meta Business Suite: 20 minutes to 29 days ahead, in the
  viewer's current time zone; "Active times" shows recommended slots;
  scheduled posts can be edited, duplicated, rescheduled, moved to
  drafts or deleted from the Planner; people with Facebook or Task
  access can create and edit them. [S148]
- We connect by the Connect button and are given no hand-added role
  (../../client-onboarding/frameworks/platform-access-models.md). For a
  client's own staff: Task access schedules without owning the Page. Trap:
  Meta's help says a person with Task access cannot hide comments on Page
  posts, so a moderation duty needs Facebook access or a client who hides.
  [S20308]

## Advanced methods

- Use Active times only as the starting hypothesis and test it with the
  alternating-slot method in [best time to post](
  ../frameworks/best-time-to-post.md).
- Original-first. Meta rewards original creators [S73]; post the
  client's own photos and clips, never reposts with a watermark.
- Planner hygiene. Keep a single month view; move anything unapproved
  to drafts rather than leaving it scheduled.

## Choosing

- Local audience, events and groups of parents or residents: Facebook
  Page plus an event. Not a Page alone with no local hook.
- A scheduled batch: Meta Business Suite with Task access. Not a
  personal login.
- Reach goal with video: a Reel. Not a link post: it gives no
  watch signal.
- A launch in two days: schedule inside the 20-minute window. Not a
  post in the live window with no approval.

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

Arabic register and dialect: see
[arabic register](../frameworks/arabic-register.md).
