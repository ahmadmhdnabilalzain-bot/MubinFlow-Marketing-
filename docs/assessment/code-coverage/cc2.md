# CC2 code coverage: social and publishing (part 1 of 3)

Unit CC2, brief `docs/briefs/code-coverage.md`. Read on 2026-12-10.
Packs here: social-media-manager, community-manager, platform-specs.
Parts 2 and 3: `cc2-b.md`, `cc2-c.md` (the ranked build list is in
part 3).

Status words: **in code** (file and test named), **part** (what is
missing), **text only** (no code does it). Paths are under
`packages/`. "Not traced" means I did not follow it to the end.
Opt-in live tests (`live*.test.ts`) are not counted as proof.

Method note: I read every `SKILL.md` and `tools.md`, and searched
playbooks for the verbs a machine must do. I did not read each
playbook line by line. Packages searched: marketing, engine,
contract, connect-*, delivery-profiles, brand-kit, watch,
public-provider, site-look, finish, media-gen, media-studio.

## Shared facts used below

- Publishing platforms in the contract: instagram, facebook, tiktok,
  x, youtube, linkedin, snapchat, google-business-profile. There is
  no Pinterest, Threads or WhatsApp Channels id
  (`contract/src/marketing-product-platforms.ts`).
- Connector port: publish, removePost, reply, moderate,
  listConversations, readResults, boost and others
  (`marketing/src/marketing/ports/connector.ts`). Each connector
  lists what it does not offer in its `pages.ts`.
- Offered per connector (from `pages.ts`): Instagram publishes image,
  carousel, short-video, story; Facebook adds text and long-video.
  TikTok: no reply, moderate, removePost. LinkedIn and Snapchat:
  see `src`; each file says "this connector does not offer it in
  this release" for what it leaves out.

## 1. social-media-manager

| # | Capability | Status |
|--:|---|---|
| 1 | Read intake sizing | in code |
| 2 | Refuse a calendar over `askedPieces` | part |
| 3 | Publish to Instagram, Facebook | in code |
| 4 | Publish to TikTok, X, YouTube, LinkedIn | in code |
| 5 | Publish to Snapchat, Google Business Profile | in code |
| 6 | Publish to Pinterest, Threads, WhatsApp Channels | text only |
| 7 | Schedule for a future time | part |
| 8 | Third-party schedulers (Buffer, Sprout, others) | text only |
| 9 | Sign-off then release before anything goes live | in code |
| 10 | Standing release covers a released calendar | in code |
| 11 | Hours to post, in Gulf time, with route | in code |
| 12 | Read results and insights into figures | in code |
| 13 | Judge a post against own median (72 hours) | in code |
| 14 | "Checked in 30 minutes" after going live | part |
| 15 | Weekly `social-report` built from figures | part |
| 16 | `publishing-log` entry written on publish | part |
| 17 | Classify an inbound item | part |
| 18 | Safe stop when a stop rule trips | part |
| 19 | Reply, hide, delete a comment | in code |
| 20 | Reply on TikTok comments | text only |
| 21 | Answer Instagram or Facebook direct messages | part |
| 22 | Send a WhatsApp or email message | in code |
| 23 | Hand off a boost the paid plan names | part |
| 24 | Label AI-made content on the post | part |
| 25 | Alt text on a post | part |
| 26 | Hashtag and keyword research, Arabic hashtag checks | text only |
| 27 | Caption length against platform limit, before publish | text only |
| 28 | Export each ratio from a master | part |
| 29 | Trend monitoring (hashtags, sounds, formats) | text only |
| 30 | Competitor and benchmark watch | part |
| 31 | Rank creators (`creator-scoring`) | text only |
| 32 | Crisis severity rating and spike detection | text only |
| 33 | Content calendar, video brief shapes | in code |
| 34 | Save or post stories with stickers, trial reels | text only |

Notes (number = row):

1. `services/toolhost-intake.ts`, `plan-sizing.ts`;
   `tests/marketing/services/plan-sizing.test.ts`
2. `services/toolhost-size.ts`; no test found that names the refusal
3. `connect-meta/src/ig-publish.ts`, `fb-publish.ts`;
   `connect-meta/tests/publish-ig.test.ts`, `publish-fb.test.ts`
4. `connect-*/src/publish.ts`; `connect-*/tests/publish.test.ts`
5. `connect-snapchat`, `connect-gbp`; `tests/publish.test.ts` each
6. no platform id, no connector
7. every post has `dueAt`; platform-side schedule seen in gbp, snapchat,
   youtube, linkedin; not in meta, tiktok, x; what holds a post until due on
   those: not traced
8. Metricool, Blotato, Hootsuite too; by design the product uses its own
   connectors; a decision, not a build
9. `release_request`, `signoff_decide` in `services/toolhost-release.ts`,
   `toolhost-docs.ts`; `queue-release.test.ts`,
   `engine/tests/marketing/release.test.ts`
10. `engine/src/marketing/standing-plan.ts`, `standing-cover.ts`;
   `standing-plan.test.ts`, `standing-cover.test.ts`
11. `services/toolhost-hour.ts`, `engine/src/marketing/figures-hour.ts`;
   `p6-tools.test.ts`, `engine/tests/marketing/figures.test.ts`
12. `engine/src/marketing/figures-read.ts`; `figures-wire.test.ts`,
   `figures.test.ts`
13. `engine/src/marketing/figures-judge.ts`; `figures.test.ts`
14. reading marks are 1h, 24h, 72h, 7d
   (`contract/src/marketing-figures.ts:103`); no 30-minute mark
15. figures and judgement are computed; the report is a document the agent
   writes; no generator, no total-vs-baseline roll-up found
16. `publishing-log` shape exists
   (`contract/src/marketing-art-publishing-log.ts`); that the host writes it
   on publish: not traced
17. closed list of 8 reply classes (`engine/src/marketing/flags.ts:202`);
   classifier is a port (`services/flagger-classifier.ts`); a live model
   adapter was not found outside `pilot/src/host.ts` (not inspected)
18. never-automatic flags and tracked settings exist (`flags.ts:138`,
   `services/flagger.ts`); no stop rule for a crisis is detected in code
19. `reply_send`, `comment_moderate` in `services/toolhost-community.ts`;
   `p6-tools.test.ts`; connectors: `connect-meta/tests/comments.test.ts`,
   `connect-youtube/tests/comments.test.ts`, `connect-x/tests/talk.test.ts`,
   `connect-linkedin/tests/comments.test.ts`,
   `connect-gbp/tests/reviews.test.ts`
20. TikTok connector does not offer reply or moderate
   (`connect-tiktok/src/pages.ts`)
21. port has `listConversations` and `reply`; Meta file is `comments.ts`;
   direct-message reply was not found
22. `message_send` `services/toolhost-message.ts`;
   `connect-whatsapp/tests/proof.test.ts`, `connect-email/tests`
23. `ad_build` and Meta ads build (`connect-meta/src/ads-build.ts`;
   `ads.test.ts`); TikTok, LinkedIn, Snapchat, X boost not offered
   (`connect-tiktok/src/pages.ts`)
24. `generatedContentLabel` field on posts; set in tiktok, x, youtube,
   linkedin publish tests; Meta, Snapchat, GBP: not found
25. in `connect-x`, `connect-linkedin`, `connect-meta` publish plans; not
   youtube, tiktok, snapchat, gbp
26. no code reads hashtag volume or checks tag validity
27. no shared text-limit checker; see platform-specs
28. file checker exists (`delivery-profiles`, below); reframing is a media
   task, see CC1
29. `public-provider` reads account and posts only
30. `public-provider` for TikTok, Instagram, Facebook posts and accounts;
   Instagram business discovery `connect-meta/src/public.ts`; `site_look` for
   rival sites; no X, YouTube, LinkedIn, ad library
31. nothing scores or stores creators
32. `watch` raises operations alerts only (`watch/src/rules.ts`)
33. `contract/src/marketing-art-content-calendar.ts`,
   `marketing-art-video-brief.ts`; per-shape tests: not traced
34. pack says do by hand; correct

Overlaps: reply and moderate, classify and flag: community-manager
(same code). Competitor watch and trends: scrapecreators,
trend-analyst (CC4). Report building: marketing-analyst (CC3).

## 2. community-manager

| # | Capability | Status |
|--:|---|---|
| 1 | List comments and messages waiting | in code |
| 2 | Classify by intent (pack classes) | part |
| 3 | Reply inside released reply classes only | in code |
| 4 | Hold a reply outside the rules for a person | in code |
| 5 | Hide, delete or report a comment | in code |
| 6 | Block a user | text only |
| 7 | Reply to a Google review | in code |
| 8 | Signed call-backs for new comments | part |
| 9 | WhatsApp template send, opt-out, window | in code |
| 10 | Response windows measured (inside window, median, p90) | text only |
| 11 | `engagement-log` written | part |
| 12 | Comment crisis spike alert | text only |
| 13 | Messages to leads, hand-off to CRM | text only |
| 14 | Keyword-triggered DM funnel | text only |
| 15 | FAQ and comments to content ideas | text only |
| 16 | Read others' public comments (scrapecreators) | text only |
| 17 | Source and brief UGC creators; run advocate programme | text only |
| 18 | Hidden-words list upkeep | text only |
| 19 | A translator for reading, never for writing | text only |

Notes (number = row):

1. `ports/connector.ts` `listConversations`;
   `connect-meta/tests/comments.test.ts`, `connect-x/tests/talk.test.ts`,
   `connect-youtube/tests/comments.test.ts`
2. code has 8 classes, pack has its own list
   (`frameworks/intent-classes.md`); mapping between them not found; live
   classifier: see above
3. `reply_send`; `p6-tools.test.ts`; flagger and
   `engine/tests/marketing/flags.test.ts`
4. same tool; `queue-release.test.ts`, `worker.test.ts`
5. `comment_moderate`; `p6-tools.test.ts`
6. not an operation; pack says by hand, correct
7. `connect-gbp/src/reviews.ts`; `connect-gbp/tests/reviews.test.ts`
8. `bad-signature` and `stale-callback` codes in the port; events code in
   `connect-whatsapp/src/events.ts`, `connect-email/src/events.ts`; Meta,
   YouTube, X call-backs: not found
9. `connect-whatsapp/src/templates.ts`, `rules.ts`; `proof.test.ts`,
   `edges.test.ts`
10. no code computes first-response time from the log
11. shape in `contract/src/marketing-art-engagement-log.ts`; entries are
   agent-written, no capture from the connector
12. see crisis row above
13. no lead record from a message; overlaps crm-email-specialist (CC3)
14. pack says use a flow tool; no code
15. judgment; no code needed
16. no comment endpoint in `public-provider/src/endpoints.ts`
17. contact is "never" by machine; no creator store
18. native app setting; correct
19. policy, no tool; fine

## 3. platform-specs

| # | Capability | Status |
|--:|---|---|
| 1 | Profiles as data for 14 placements | in code |
| 2 | Check a file against a profile | in code |
| 3 | Each figure carries its source and read date | in code |
| 4 | Warn when a profile is stale | in code |
| 5 | Safe zones | part |
| 6 | Pinterest, Threads, WhatsApp, GBP media specs | part |
| 7 | Display banners, HTML5, Amazon, noon, talabat, Careem | text only |
| 8 | Microsoft and Apple ads, AI answer-surface ads, Advantage+ | text only |
| 9 | Audio ads loudness and true peak | text only |
| 10 | TV, cinema, Anghami, DOOH masters | text only |
| 11 | Email template rules, image weight, dark mode | text only |
| 12 | Character limits (headline, primary text, RSA) | text only |
| 13 | Pixel truncation, Arabic at limit minus 10 percent | text only |
| 14 | API and scheduling limits as data | in code |
| 15 | Refresh a figure when a placement rejects | text only |

Notes (number = row):

1. `delivery-profiles/src/data-*.ts` (instagram, facebook, tiktok, x,
   youtube, linkedin, snapchat, gbp, meta-ads, tiktok-ads, google-ads,
   linkedin-ads, snapchat-ads, x-ads); `tests/data.test.ts`
2. `delivery-profiles/src/check.ts`, `rules.ts`; `tests/check.test.ts`
3. `types.ts` `Fact`, `sources.ts`; `tests/data.test.ts`
4. `check.ts` `staleness`; `tests/check.test.ts`
5. in `data-instagram.ts`, `data-meta-ads.ts`; other platforms not found
6. GBP covered; Pinterest, Threads, WhatsApp Status and Channels: no profile
7. no profile ids
8. no profile ids
9. not in `delivery-profiles`; mastering is CC1
10. no profile ids
11. `connect-email` sends; no template checker
12. no code; copy is not counted anywhere
13. no preview or measure
14. capability `limits` per connector; `limits.test.ts` in connect-meta,
   connect-linkedin, connect-tiktok, connect-youtube
15. procedure only; no re-read job
