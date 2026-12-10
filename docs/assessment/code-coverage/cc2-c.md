# CC2 code coverage: social and publishing (part 3 of 3)

Packs here: scrapecreators, social-listening, taste. Then the
counts per pack and the ranked build list for the whole unit.
Status words and method: see `cc2.md`. Paths are under `packages/`.

## 8. scrapecreators

| # | Capability | Status |
|--:|---|---|
| 1 | Read an account (followers, posts, verified) | part |
| 2 | Read posts with a since date and a cap | in code |
| 3 | Pay by the credit with hard bounds | in code |
| 4 | Refuse a stale price table (45 days) | in code |
| 5 | Name every figure not read, never fill 0 | in code |
| 6 | Key held in Secrets, never in an address | in code |
| 7 | Cache window on repeat reads | part |
| 8 | Live proof with a real key | part |
| 9 | Instagram figures through the client's own grant | in code |
| 10 | X, YouTube, LinkedIn, Threads public reads | text only |
| 11 | Comments, transcripts, hashtags, sounds, search | text only |
| 12 | Ad libraries (Meta, Google, TikTok, LinkedIn) | text only |
| 13 | Reddit, Pinterest, Google search, link-in-bio | text only |
| 14 | Batch cap and stop rule before a bulk run | part |
| 15 | Cursor and complete-or-not flag | in code |
| 16 | Record per pull (endpoint, credits, day, cursor) | part |
| 17 | Never store emails or infer age or gender | part |
| 18 | Firecrawl route (capability names, pricing) | text only |
| 19 | Machine payments, buying credits | text only |

Notes (number = row):

1. `public-provider/src/index.ts`, `map.ts`;
   `public-provider/tests/provider.test.ts`; TikTok, Instagram, Facebook
   only; Facebook lacks following, post count, verified
2. `public-provider/src/page.ts`, `run.ts`; `provider.test.ts`,
   `fetch.test.ts`
3. `endpoints.ts` (30 posts, USD 0.10 a run, USD 2 total); `provider.test.ts`
4. `endpoints.ts` `ageDays`; `provider.test.ts`
5. `map.ts` `notRead`; `provider.test.ts`
6. `public-provider/src/keys.ts`; `provider.test.ts`
7. `cache_max_age` passed through (`run.ts:91`); no policy picks a window
8. `public-provider/tests/live.test.ts` is opt-in; pack says no live call
   made yet
9. `connect-meta/src/public.ts`; `connect-meta/tests/public.test.ts`
10. not in `SERVED`; contract platform list would grow
11. no endpoint wired; only account and posts
12. none wired for any library
13. none
14. per-run bounds only; a multi-account batch planner: not found
15. `page.ts`, `map.ts` `complete`; `provider.test.ts`
16. `readAt`, `source` on records; credits settle via `spentMicros`; a pull
   record shape per the pack: not found
17. records hold only the listed fields; no filter that refuses extra
   personal fields
18. decision 4bu chose the direct route; not a gap to build
19. pack says never; correct

Overlaps: competitor and trend reads: social-media-manager,
marketing-analyst, trend-analyst (CC3, CC4). Build once, here.

## 9. social-listening

| # | Capability | Status |
|--:|---|---|
| 1 | Collect posts that match a keyword query | text only |
| 2 | Build Arabic query variants (dialect, Franco-Arabic) | text only |
| 3 | Test a query: precision on 100 posts | text only |
| 4 | Sentiment test: 200 posts, two labellers, kappa | text only |
| 5 | Confusion table, pass line, re-test cadence | text only |
| 6 | Label shares with base (query version, dates, mix) | text only |
| 7 | Share of voice, topic clusters, who speaks | text only |
| 8 | Crisis thresholds on volume or sentiment | text only |
| 9 | Raise an alert once per cause, retry the send | in code |
| 10 | Arabic news monitoring | text only |
| 11 | Sample size for a share (96, 196, 384) | text only |
| 12 | Hand-sample queue of posts to read | text only |
| 13 | Keep private data out (public only) | part |
| 14 | Record sheet for tool tests | text only |

Notes (number = row):

1. `public-provider` reads one account's posts; no search by query; no
   third-party tool wired
2. `arabic-normalise.ts` unifies letters for comparison; no variant generator
3. no code
4. no code; nothing stores labels
5. no code
6. no figure record carries a query version
7. no code
8. `watch/src/rules.ts` has six rules, all for operations (queue, failures,
   budgets, vendor, grant lapse)
9. `watch/src/alerts.ts`; `watch/tests/watch.test.ts`; reusable pattern
10. no news source wired
11. arithmetic only; trivial to add
12. no code
13. `public-provider` is public reads only; no filter on stored content
14. pack template only

Overlaps: sentiment and share of voice: marketing-analyst,
trend-analyst, community-manager (CC3, CC4). Build once, here.

## 10. taste

| # | Capability | Status |
|--:|---|---|
| 1 | Slop lint for English words | text only |
| 2 | Slop lint for Arabic words | text only |
| 3 | Slop checks for picture, film, design, sound | text only |
| 4 | Gulf cliché detector | text only |
| 5 | Benchmark paragraph exists before routes | text only |
| 6 | Three routes and a written kill note | text only |
| 7 | Score sheet filled, no 0 line, pass mark | text only |
| 8 | Scorer is not the maker | part |
| 9 | Cold re-read by a fresh agent | text only |
| 10 | Attested-usage note on Arabic work | text only |
| 11 | No claim that a regulator or award body approved | part |
| 12 | Hand-off carries benchmark, routes, kill, score, log | text only |

Notes (number = row):

1. no tell detector
2. no detector; `arabic-words.ts` is a meaning list for speech
3. `viewer-frames`, `viewer-av` give facts; no tell check
4. no code
5. no document or date check
6. no record shape for routes; `creative-direction` shape may hold them (not
   traced)
7. no score record or total
8. independence is enforced for Arabic and release (`arabic-ready.ts`,
   `release.ts`); not for taste scores
9. a process; no step in the orchestrator
10. no field requires it
11. pack rule; flagger raises claim flags on inbound words only
   (`flagger.ts`); no check on outgoing copy
12. no hand-off shape holds these five

Overlaps: slop and cliché lint serve every maker pack (copywriter,
creative-director, graphic-designer, film-editor and more). Build
once, here.

## Counts per pack

Judgment work is not counted. A row is a thing a machine must do.

| 13 | Pack | In code |
| 14 | social-media-manager | 12 |
| 15 | community-manager | 6 |
| 16 | platform-specs | 5 |
| 17 | copywriter | 6 |
| 18 | arabic-editor | 10 |
| 19 | creative-director | 4 |
| 20 | document-shapes | 5 |
| 21 | scrapecreators | 7 |
| 22 | social-listening | 1 |
| 23 | taste | 0 |
| 24 | **Total** | 56 |

Notes (number = row):

13. Part|Text only
14. 13|9
15. 3|10
16. 2|8
17. 4|11
18. 2|6
19. 8|6
20. 1|0
21. 6|6
22. 1|12
23. 2|10
24. 42|78

Read this with care: a count of rows is not a count of work.
Some text-only rows are one afternoon; two or three are a package.

## Ranked build list

Ranked by how early a client deliverable fails without it, then
by size. Each entry: what, package, size, what fails first,
packs sharing it (build once).

1. Pre-send copy checker: character limits per placement, Arabic-aware
   (controls, mixed digits, direction, brand-sheet terms on text), with a 10
   percent pixel margin for Arabic. Package: `delivery-profiles` (limits as
   data) plus `engine` Arabic functions. Size: medium. Fails first: paid ad
   copy (search and Meta fields) and Arabic captions, which publish truncated
   or rejected. Shared by: copywriter, platform-specs, arabic-editor,
   social-media-manager.

2. Social listening core: query tester (precision on 100 posts), sentiment test
   (200 posts, kappa, confusion table, pass line), share of voice, with the
   base on every figure. Package: new `listening` plus engine rules. Size:
   large. Fails first: any sentiment figure in the social report; today none
   can be proved. Shared by: social-listening, community-manager,
   marketing-analyst.

3. Crisis and spike detection on comments and mentions, with the thresholds
   from the pack, raising an alarm and the safe stop of replies. Package:
   engine alarms, reusing the once-per-cause pattern in `watch`. Size: medium.
   Fails first: a comment crisis, where nothing trips the stop rule. Shared by:
   social-media-manager, community-manager, social-listening.

4. Public data breadth: comments, hashtags, sounds, search, X, YouTube,
   LinkedIn, and the ad libraries (the Meta one is official). Package:
   `public-provider` and contract platform list. Size: large; paid calls need
   the owner's budget. Fails first: trend and rival watch on X, YouTube and
   ads, which rest on text only. Shared by: scrapecreators,
   social-media-manager, trend-analyst.

5. Written-Arabic term and numeral check on copy: carry the speech checks
   (`arabic-terms`, `arabic-compare`) to text, plus numerals against the brand
   sheet and mixed-direction hazard scan. Package: `engine`. Size: small to
   medium. Fails first: Arabic adverts and replies, where only a person catches
   a changed price or name. Shared by: arabic-editor, copywriter,
   community-manager.

6. Taste lint and score record: tell detector for English and Arabic slop and
   Gulf clichés, a score-sheet shape with pass mark and no-zero rule, scorer
   not maker. Package: `engine` plus a contract shape. Size: medium. Fails
   first: every creative hand-off, which today relies on the agent policing
   itself. Shared by: taste and every maker pack.

7. Community metrics from the connector: first response, share inside window,
   median and 90th percentile, feeding `engagement-log`. Package: `marketing`
   and `engine`. Size: small to medium. Fails first: the weekly community
   report. Shared by: community-manager.

8. Publish connectors for Pinterest, Threads and WhatsApp Channels (platform
   id, capability records, publish). Package: new `connect-*` and `contract`.
   Size: large each (Threads smallest). Fails first: a platform strategy that
   picks one of them. Shared by: social-media-manager, platform-specs.

9. Instagram and Facebook direct messages (24-hour window, private reply).
   Package: `connect-meta`. Size: medium. Fails first: the inbox and DM funnel
   playbooks; TikTok comments stay out because the API offers none. Shared by:
   community-manager, social-media-manager.

10. Pre-publish gate: AI label set, alt text present, calendar slots within the
   sizing (test the refusal), and a 30-minute check mark. Package: `marketing`
   toolhost and `contract`. Size: small. Fails first: any AI-made post on Meta,
   Snapchat or GBP, where no label field is wired. Shared by:
   social-media-manager, creative-director.

11. Weekly social-report roll-up against the client's own baseline. Package:
   `marketing`. Size: medium. Fails first: the weekly report, built by hand
   from figures. Shared by: social-media-manager, marketing-analyst.

12. Delivery profiles for display, Amazon, marketplaces, Microsoft and Apple,
   audio, broadcast, DOOH, Pinterest, Threads, WhatsApp, and email checks.
   Package: `delivery-profiles` (data). Size: medium, mostly reading platform
   pages. Fails first: display banners and DOOH exports, which have no checker.
   Shared by: platform-specs.

13. Contrast and safe-zone check on a delivered piece, reusing
   `brand-kit/src/colour.ts`. Package: `brand-kit` and `delivery-profiles`.
   Size: small to medium. Fails first: social graphics and carousels. Shared
   by: creative-director, graphic-designer (CC1).

14. Creator store and scoring; lead record from messages and comments for the
   CRM. Package: `marketing`. Size: medium each. Fails first: a creator brief
   and a message-to-lead hand-off; both are also contact steps that stay a
   person's. Shared by: social-media-manager, community-manager.

15. Confirm that Meta, TikTok and X posts are held until `dueAt`; add a test.
   Package: `marketing` worker. Size: small. Fails first: a scheduled calendar,
   if the hold is missing. Shared by: social-media-manager.

## Not for building

Third-party schedulers, the Firecrawl route, machine payments for credits,
blocking a user, stories with stickers, and anything that contacts creators or
press stay outside the code on purpose: the packs and the ledger say so. A
person still decides each.
