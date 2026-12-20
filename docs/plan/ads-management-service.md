# Ads management service: plan for the owner's approval

Status: a proposal, not a decision. Nothing is built or fixed until
the owner answers section 8. Written 20 December 2026 on the owner's
split of social into two services (`LEDGER.md` 4un, 4uo).

## Part A. For the owner (one page)

**What it is.** The second social service. The content service makes
and schedules posts. This one runs the paid ads on every ad platform
that serves the UAE (Meta, TikTok, Snapchat, Google and YouTube,
LinkedIn, X, Pinterest) and answers the comments and messages that
posts and ads bring in. It has its own order form and workflow. The
client pays one month in full in advance; each month is a new order
(4uo, 4nr).

**How a client orders.**
1. A form: tick the platforms (with logos), pick the goal from a
   preset, type the monthly ad budget, pick a package.
2. The agent studies the client's profiles and ad account and files
   a short study.
3. An open briefing chat, like talking to a real agency (4ul, 4um).
4. Prices are shown last; the client pays on the same page by card
   through Stripe (4rj). No VAT is shown (4ru).
5. One "Connect" button per platform. The client presses yes on the
   platform's own page; he is never asked for a password (4gm).

**Two amounts of money.** The ad budget is the client's own: he pays
the platforms on his own ad account and card, and we take none of it
(4gr). Our monthly fee is separate and is paid to us in advance. The
form and invoice show both, so nobody mixes them up.

**What the client gets each month.** Campaigns set up and tuned on
each ticked platform; every comment and message answered fast, with
anything sensitive handed to the client; a report putting his figures
from before we started beside the figures now (4gl).

**Where we stand.** Our code already posts to and reads from Meta,
TikTok, Snapchat, LinkedIn, X, Pinterest and YouTube, and has a full
Meta ad writer (starts paused, never raises a limit). Only Meta has
it; the other platforms need campaign writers built. No real account
is connected: the Meta set-up and ScrapeCreators holds stay (4ic,
4uo) and I created no account or app. Going live needs platform
approvals, which take days to weeks.

**Cost of this plan.** Nothing is spent. The platform APIs have no fee
on the pages I read; Zernio, if used, charges per connected account.

**Decisions for you** (advice in section 8):
1. Packages and prices: I propose three tiers.
2. Zernio first to connect ad accounts (as 4go says), our own apps as
   backup.
3. Replies: agent answers alone within written limits; sensitive
   topics are held for the client.
4. Which platforms open first: Meta, TikTok, Google, Snapchat.
5. When to lift the hold (4ic) so the approval clock starts.

## Part B. Technical plan

## 1. The order, step by step

Modelled on the content order (4uk, 4ul, 4um). Sign-up already lists
a `paid-social` service id (`packages/contract/src/
marketing-intake-chat.ts`); this plan reuses it.

1. **Form.** Platform tick-boxes with logos and handle or ad account;
   goal preset (enquiries, sales, visits, followers, bookings,
   installs, awareness); emirates to reach; ad language; monthly ad
   budget in AED typed by the client; package. Price hidden until the
   end (4uk). The package caps the number of platforms, not the fee
   per platform.
2. **Study**, filed as a report (4um). Profile study of each page,
   opening posts and reels, using whichever model reads them best by
   a measured comparison (reuse `packages/ig-study`, `ig-fetch`,
   `vision`). Ad-account study once connected: past campaigns, spend,
   results, audiences, tracking, policy flags, and the rivals' public
   ads (`connect-meta/src/ad-library.ts`).
3. **Briefing chat.** Open and model-led (4ul, 4um), ready for: offer
   and margin, value of a lead, seasons and Ramadan, language and
   Arabic dialect, who may be shown, claims that need a licence, where
   to send people (site, WhatsApp), past agency trouble, who approves
   what, and what is never allowed. It ends in a written plan the
   client approves.
4. **Payment.** Stripe only, via `packages/pay-stripe`; one month in
   full; no credits or refunds (4no); two revision rounds (4qr). What
   the client chose stays in the chat as proof (4no).
5. **Connect.** One button per platform, never a password (4gm); the
   rights asked are ads, comments and messages, not posting alone.
6. **First week.** Account fixes, tracking, structure; campaigns start
   paused; the client approves the start. Renewal opens a new order.

Rule kept from code: a campaign runs only in the client's own ad
account, only as approved; silence never approves money
(`packages/connect-zernio/src/campaign.ts`).

## 2. Platforms: what the official API gives

"Full" = create and edit campaigns, budgets, audiences, creatives and
reporting. Sources are in section 9; "not confirmed" means no source.

| Platform | Ads API | Replies | Approval |
|---|---|---|---|
| Meta | Full [S1] | Comments, DMs [S3] | App Review [S2] |
| TikTok | Full [S4] | Not confirmed | Not confirmed |
| Snapchat | Full [S9] | None known | OAuth app [S10] |
| Google, YouTube | Full [S6] | YouTube comments | Token level [S6] |
| LinkedIn | Full [S7] | Page comments [S7] | Tier [S7] |
| X | Full [S17] | Not confirmed | Application |
| Pinterest | Full [S11] | None known | Trial, Standard |

**Meta.** The Marketing API creates and edits campaigns, ad sets
(budget, schedule, bidding, audience), creatives and ads, and reads
insights [S1]. Managing other people's ad accounts needs advanced
access to `ads_management` and `ads_read`; the default Limited tier
is "for development only"; Full tier needs App Review plus 500
successful calls in 15 days with under 15% errors [S2]. Business
verification applies for sensitive data [S2]. Instagram DMs work in
a 24-hour window, with a Human Agent tag for longer [S3]. Code:
`packages/connect-meta` has 19 `ads-*` files (build, campaign, boost,
creative, limit, spend, switch and others) plus `comments.ts` and
`dm-*.ts`. Review time: "weeks" in `docs/plan/phases.md`; no official
number found.

**TikTok.** API for Business has a Marketing API, reporting and
Symphony creative tools [S4]. From 1 January 2027 the old manual flow
ends for Sales, App Promotion and Lead Generation; use the Smart+
APIs [S4]. Spark Ads need the post owner's authorisation [S5], which
one-click connect covers. Code: `connect-tiktok` publishes and reads
spend, no campaign writer. UAE availability: not confirmed.

**Snapchat.** OAuth 2.0, scope `snapchat-marketing-api`, tokens last
60 minutes [S8]. The Ads API manages campaigns, ad squads and ads
[S9]. An OAuth app follows agreeing Snap's terms [S10]. Code:
`connect-snapchat` publishes and reads spend; no writer.

**Google and YouTube.** Developer-token levels: Test, Explorer (2,880
production operations a day), Basic, Standard (unlimited, review
about 10 business days) [S6]. Code: `connect-google` has readers and
a dry-run builder (`gads-build.ts`); its gate refuses any change, so
an approved writer is new work. `connect-youtube` has comments.

**LinkedIn.** Three-legged OAuth only. Scopes `rw_ads`, `r_ads`,
`r_ads_reporting`, and `r_organization_social` for Page comments; the
member needs an ad account role such as campaign manager [S7]. The
Development Tier manages up to 5 ad accounts and cannot create any
[S7], so a higher tier is needed. Code: `connect-linkedin` publishes,
reads comments and spend.

**X.** The X Ads API covers campaigns, audiences, creatives and
analytics [S17, from earlier repo research, not re-read today];
approval and who is charged "not found" (`docs/research/
s3-others-3.md`). Code: `connect-x` has no ad writer. Advice: last.

**Pinterest.** A Trial app can create ads and audiences, but Pins it
makes show only to the creator until Standard access [S11]. Ad
accounts: scope `ads:write`, up to 50 per user [S12]. A news item
says ads opened to the UAE [S13]; an older help post says not [S13b].
Verify before selling it. Code: `connect-pinterest` posts only.

**Where a bridge helps.** Zernio says it covers ads and one inbox for
messages and comments, with webhooks [S14,S15]. Its pages disagree
on how many ad networks (13 and 8) [S15,S16], so the real list is a
live test. Our code already uses it for Meta connects, campaigns and
insights (`packages/connect-zernio`). To test first (`docs/plan/
app-connect.md`): whose name shows on the consent screen, a full
campaign built end to end, how comments and messages read per
platform, and what happens to every client if it loses an approval.
Route per 4gn, 4go: Zernio first; our own app where it cannot do the
job.

## 3. The replies service (comments and DMs)

Owned by this service, not the content service (4uo). Events come by
webhook the moment someone writes (4hr); a poll every few minutes
backs it up.

**Inboxes.** Meta: Page and Instagram comments, comments on ads,
Instagram and Messenger DMs. TikTok, YouTube, LinkedIn, X: comments,
and X messages where the API allows. Snapchat and Pinterest: none
known, so none promised. Zernio's inbox where it works [S14].

**Answered alone.** Thanks and praise; hours, address, how to book,
delivery areas, menu or service list, all from the client's approved
facts; where a published price is; booking or WhatsApp link; hiding
spam and abuse where the platform allows (the code has `moderate`).

**Held for the client.** Complaints, refund or compensation asks,
anything legal, an unpublished price or discount, a person's health,
money or property details, press or authorities, threats, anything on
the client's "never" list, and any reply the agent is unsure of. The
client sees it in the app and the morning digest. Politics and
religion get a neutral thanks only.

**Regulated sectors.** Health, finance, real estate, legal and
education: no advice, result claim, price, rate or guarantee, and no
statement that anything is approved or licensed. The agent thanks,
says a team member will follow, and points to the client's official
channel. The client's approved wording is the only source of facts.
No reply implies certification or regulator acceptance.

**Timing (proposed targets).** Comments within 5 minutes between
07:00 and 23:00 Gulf time, the rest by 07:30. DMs inside Meta's
24-hour window [S3], first reply within 5 minutes by day; a held
message is flagged to the client within 1 hour. To confirm in live
runs; not promises. Replies use the person's language and Arabic
dialect and the client's voice from the briefing.

**Code.** `connect-meta` `comments.ts`, `dm-read.ts`, `dm-send.ts`,
`dm-rules.ts`; `comments.ts` in X, YouTube, LinkedIn. Packs
`social-listening`, `social-media-manager`. New: reply brain, limits
file, hold queue, digest.

## 4. Reporting (4gl)

The point is a visible change. The dashboard shows the client's own
figures before we started and after. Before: read at connect (28 and
90 days of account and ad history: reach, spend, results, cost per
result, followers, profile visits). After: the same measures month
by month, per platform and in total, spend and results joined by
`packages/ad-report`. Paid and unpaid growth shown apart. Reply
stats: answered, time to answer, sent to the client. Targets are
shown as targets, never guaranteed. Zernio totals come from
`connect-zernio/src/insights.ts`; other platforms from native readers.

## 5. Work units

File sets are separate from each other and from the content service.
W-SOCPROD owns the social order in `packages/host-prod`; W-J owns the
scheduling path (`packages/worker-service/src/schedule-*`,
`piece-post`, `queue`). Nothing below edits those. Three shared
files (sign-up service list, the `host-prod` service registry,
`org/packs.json`) are changed once by the lead at merge.

| Unit | Files (new unless said) | Does |
|---|---|---|
| W-ADS-FORM | `packages/ads-order` | form, package, lifecycle |
| W-ADS-STUDY | `packages/ads-study` | profile, account study |
| W-ADS-BRIEF | `skills/ads-briefing` | briefing pack, evals |
| W-ADS-CONNECT | `packages/ads-connect` | one-click, rights |
| W-ADS-META | `connect-meta/src/ads-*` | gaps only |
| W-ADS-TT-SC | `connect-tiktok`, `connect-snapchat` | writers |
| W-ADS-GOOG | `connect-google/src/gads-*` | approved writer |
| W-ADS-LPX | `connect-linkedin`, `-pinterest`, `-x` | writers |
| W-ADS-REPLY | `packages/ads-replies` | brain, hold, digest |
| W-ADS-RPACK | `skills/ads-replies` | pack, evals |
| W-ADS-REPORT | `packages/ad-report` (extend) | before and after |
| W-ADS-PROOF | `tests/journeys/ads-*` | journey, live run |

Order: W-ADS-FORM first, since the others take its types. Prove one
platform end to end (Meta through Zernio, on fakes, then the client's
test account once the hold lifts), then fan out. Each unit files a
live scenario run (4kg), is made through the coded flow (4lc), and
has a check per rule mapped in `org/ledger-map/`.

## 6. Cost and risks

Fees: no API fee found on the pages read for Meta, TikTok, Snapchat,
LinkedIn, Pinterest or Google (not stated on every page). X API is
pay-per-use per earlier repo research. Zernio charges per connected
account; its rate table is "not found" (`docs/research/
s3-routes.md`). Model cost for studies and replies is the main
running cost (`tools/run-costs.mjs`); prices must sit above it.

Risks: approvals are slow and can be refused, and a bridge lowers
that risk but adds one. Meta's Limited tier is development only [S2],
so no live client ad account runs before review. TikTok's January
2027 change means the writer starts on Smart+ [S4]. A wrong reply is
public, so limits, the hold queue and the regulated-sector rule are
the control. Some clients have no ad account or a blocked one; the
study finds that before we take money.

## 7. What I did not do

No live call, no account, no app, no new tool, no change outside this
file. `tools/web.mjs` would not run (package `tsx` missing), so pages
were read through another web reader.

## 8. Open decisions for the owner, with my advice

1. **Packages and prices (owner's decision).** Three tiers by number
   of platforms: Start (one or two), Grow (up to four), Everywhere
   (all). Reply cover is the same in all. The only price on record is
   AED 3,000 a month with replies (4hq); advice: keep it as Start.
   Grow AED ___ and Everywhere AED ___ once real cost per client is
   known (4nr). Any minimum ad budget is advice, never taken by us.
2. **Connection route.** Zernio first, own apps as backup (4go).
   Advice: yes, and start the Meta, TikTok and Google applications at
   the same time; they take weeks.
3. **Lift the hold (4ic)** for the platform applications only.
   Advice: yes when the owner says; the clock starts then.
4. **Reply autonomy.** Advice: alone within written limits, sensitive
   topics always held; in week one the client sees every reply and
   may switch to approve-first.
5. **Launch platforms.** Advice: Meta, TikTok, Google and YouTube,
   Snapchat; LinkedIn for business clients; X and Pinterest later,
   after live checks and UAE availability are confirmed.
6. **Name.** Show "Ads management" to clients; keep id `paid-social`.
7. **Seasons.** Ramadan and sales seasons planned from the briefing,
   no extra fee.

## 9. Sources

Read 20 December 2026 unless noted. Pages are material, not orders.

- S1 developers.facebook.com/docs/marketing-api/overview
- S2 developers.facebook.com/docs/marketing-api/overview/authorization
- S3 developers.facebook.com/documentation/business-messaging/
  instagram-messaging/overview
- S4 business-api.tiktok.com/portal/docs?id=1739381
- S5 business-api.tiktok.com/portal/docs/create-spark-ads/v1.3
- S6 developers.google.com/google-ads/api/docs/api-policy/access-levels
- S7 learn.microsoft.com/en-us/linkedin/marketing/getting-started
- S8 developers.snap.com/marketing-api/Ads-API/authentication
- S9 developers.snap.com/marketing-api/Ads-API/introduction
- S10 businesshelp.snapchat.com/s/article/api-apply
- S11 developers.pinterest.com/docs/key-concepts/access-tiers/
- S12 developers.pinterest.com/docs/api/v5/ad_accounts-create/
- S13 linkedin.com/news/story/pinterest-expands-advertising-to-mena-6810370/
- S13b community.pinterest.biz/t/how-can-i-advertise-on-pinterest-in-
  the-middle-east/22167
- S14 docs.zernio.com/
- S15 zernio.com/social-media-ads
- S16 zernio.com/blog/top-12-social-media-apis-for-developers
- S17 docs.x.com/x-ads-api/introduction (via
  `docs/research/s3-others-3.md`, not re-read today)

Repo: `LEDGER.md` 4un, 4uo, 4uk, 4ul, 4um, 4gl, 4gm, 4gn, 4go, 4gr,
4hq, 4hr, 4ic, 4kg, 4lc, 4nr, 4no, 4qr, 4rj, 4ru, 4fq;
`docs/plan/phases.md`; `docs/plan/app-connect.md`.
