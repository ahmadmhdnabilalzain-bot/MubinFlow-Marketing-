# S4 scout SA: publishing, results, replies and adverts

Read on 2026-12-06. Part SA of
`docs/briefs/s4-scouts-stronger-than-any-agency.md`.
Port: `packages/marketing/src/marketing/ports/connector.ts`.
Facts are `verified` (page read, address given), `carried` (verified
by the Stage 3 scouts on this date, in the note named; not read again
here), `reported` (search result or forum, not a primary page) or
`not found`. Vendor pages are self-description. Nothing was signed up
for, installed or run. No client is named. Nothing here says any
route is compliant, certified or accepted by a regulator.

Part 2, `docs/research/s4-sa-2.md`, covers workflow tools (n8n,
Activepieces, Make, Zapier, Pipedream) as an edge adapter.

## 1. The question

Which route lets the product publish a piece when its rules allow,
read each piece's results, read and answer comments and messages, and
run paid adverts on eight platforms: Instagram, Facebook, TikTok,
LinkedIn, YouTube, Snapchat, X, Google Business Profile? Which route
puts one client live and read back soonest, and which is right at a
hundred clients?

Earlier notes hold the platform detail and are not repeated:
`s3-meta-1..3.md`, `s3-others-1..3.md`, `s3-routes.md`,
`s3-schedulers*.md`. This note adds: the open-source routes (read
fresh), approval timing, the label rules for made content, the UAE
rules, and the comparison and ranking.

## 2. The platforms' own interfaces

Each cell is what an application must do before it may serve a
client it does not own. Source notes in the last column.

- Instagram, Facebook, Threads: Advanced Access per permission, via
  App Review and Business Verification; Tech Provider access
  verification besides. Time: not stated by Meta (s3-meta-1).
- Meta ads: Advanced Access to `ads_read`, `ads_management`; the Full
  tier needs 500 calls in 15 days under 15% errors. Time: not found
  (s3-meta-3).
- TikTok posting: app review, then Direct Post audit; unaudited posts
  are private only, 5 users a day. Review "several days to two weeks"
  (s3-others-2). TikTok ads: portal not readable; not found.
- LinkedIn: Development tier, then Standard with a screencast of each
  use. "Case-by-case, no fixed timeline" (s3-others-2).
- YouTube: 10,000 units a day by default; more needs a compliance
  audit. Time: not found (s3-others-1).
- Google Ads: Cloud project access levels; Standard needs a manual
  audit, "about 10 business days" (s3-others-1).
- Google Business Profile: Basic API Access form; a verified profile
  of 60+ days. Time: not found (s3-others-1).
- Snapchat: Ads API needs only the app; Public Profile (posting) is
  an allowlist: send the client ID. Time: not found (s3-others-3).
- X: pay per use, credits bought; the Ads API needs a form, "up to 3
  business days" (s3-others-3).

What a client must grant, in each case: sign in on the platform's own
screen with a role on the Page, account or ad account (Meta: Page
tasks; LinkedIn: Page or Ad Account role; Google: owner or manager;
TikTok: the creator authorises each scope; Snapchat: Organization
Admin; X: the account holder). Carried from the s3 notes.

Token life, carried: Meta user tokens about 60 days (system-user
tokens do not expire); TikTok 2 hours plus 180-day refresh that
rotates; LinkedIn 60 days plus 365 for approved partners; X 2 hours
unless `offline.access`; Google refresh tokens can lapse.

### What each cannot do (short)

- Meta: no shopping tags on posts; JPEG only for single images; a
  message only after the user wrote first (24 hours; 7 with a tag).
- TikTok: a tool that only uploads for "the account(s) you or your
  team manages" is "not acceptable"; an agency tool is not clearly
  outside that sentence. Ask TikTok in writing (section 8).
- YouTube: no automated uploads or comments without the user's prior
  "specific and express consent"; some stored data 30 days only.
- Business Profile: no product posts; Q and A closed 2025-11-03;
  replies to reviews need the client's prior authorisation.
- LinkedIn: direct messages not found. Snapchat: messaging on an
  allowlist, comments not found.
- X: replies and messages need explicit consent; a bot must say so;
  a post with a link $0.200, a plain post $0.015 (USD, page price,
  "subject to change").

### Review timing for Meta: what is actually known

Meta publishes no figure for App Review or Business Verification
(search of its developer pages, 2026-12-06). Forum posts report
Business Verification "in review" for 10 days, and for 22 business
days from 2026-10-01, blocking an Instagram publishing app (reported:
communityforums.atmeta.com, thread 181550 and thread 177498; two
anecdotes, not statistics). A Tech Provider access verification was
reported as about 14 business days against a posted 5 (reported,
same search). Meta's own page says a successful test call must be made
within 30 days before submitting for review, and call data appears
within 2 days (developers.facebook.com/docs/development/release/
access-verification, via search result). Plan for weeks; the product
cannot promise a date.

## 3. Services that reach many platforms through one interface

Everything below was read on 2026-12-06. Prices are USD per month as
published on the page on that date.

- Ayrshare: closed, paid. All eight (14 networks); X needs the
  customer's own key since 2026-03-31. Results yes; comments yes, DMs
  on Facebook, Instagram, X; Ads API (Facebook, Instagram, TikTok,
  Snapchat, Google). The vendor holds the grant; branded connect link.
- Zernio: closed, paid. All eight. Results yes; inbox (comments, DMs,
  reviews); "boost, create campaigns", budget limits not read. The
  vendor holds the grant, as processor under a DPA.
- bundle.social: closed, paid. Five named on its page, rest reported.
  Results yes; DMs and comment automations on Instagram, Messenger,
  TikTok; ads not found. The vendor holds it; white-label on Enterprise.
- Post for Me: closed, paid. Seven of eight reported (no Snapchat, no
  Business Profile named). Results included; replies and ads not found.
  The vendor, or your own credentials.
- Postiz: AGPL-3.0, open source. Six of eight: Business Profile yes,
  Snapchat no. Analytics endpoints; a reply to a comment only by
  explicit action, no inbox found; ads not found. You hold the grant
  (self-hosted, own apps) or the vendor does (cloud).
- Mixpost: Lite MIT; Pro and Enterprise paid source. Facebook,
  Instagram, X, LinkedIn, YouTube, TikTok, Business Profile (no
  Snapchat). Basic analytics (Lite), advanced (Pro); Engagement Inbox
  on Cloud plans only on its page; ads not found. You hold the grant.
- Metricool, Blotato, Publer, Buffer: closed, paid; each covers part
  of the need, resale only on Metricool Custom; replies and ads
  mostly not found (`s3-schedulers.md`).

### Price for the product's shape

Shape as in `s3-schedulers.md`: four linked platforms per client and
about 60 posts a month each. So 20, 100 and 400 linked accounts.

| Service | 5 clients | 25 clients | 100 clients | Basis |
|---|---|---|---|---|
| Ayrshare | 299 | 599 | 1,228 | per profile; Business then $8.99 each |
| Zernio | 78 | 318 | 618 | per account, if marginal tiers |
| bundle.social | 100 | 100 | 100 | per organisation; ads, DM limits extra |
| Postiz cloud | 99 | 99 | quote | Ultimate: 100 channels |
| Postiz self | server | server | server | AGPL; no account fee |
| Mixpost Ent. | 1,199 once | same | same | renewal $1,199 a year |
| Mixpost Pro | 299 once | same | same | not for revenue: below |

Mixpost's own page says Pro is "to use with your own team or agency",
and that "building a SaaS requires an Enterprise licence, not Pro";
Enterprise is the one "to generate revenue" (mixpost.app/
self-hosted, 2026-12-06). Whether this product counts as a SaaS is a
question for the owner's lawyer.

### Terms: automated use, agencies, storage, made content

Per service, what its own pages say. "Not found" is not "none".

- Ayrshare: Launch and up are described for "SaaS platforms and
  agencies"; clients link through a branded page. Its terms bar
  "commercially exploiting the site"; resale not settled on public
  pages (a search on 2026-12-06 found no clause either way). Privacy
  policy: no sale of account data; deletion requests acknowledged in
  five business days (reported). DPA and SOC 2 are self-description.
- Zernio: terms may suspend "for any reason"; fees non-refundable;
  no resale or white-label clause found; DPA names London database
  and "not pinned" subprocessors; deletion within 10 business days
  (carried).
- bundle.social: may rotate or revoke tokens and suspend; messages
  and logs kept 30 days; does not train third-party models on
  customer or OAuth data (carried).
- Postiz and Mixpost self-hosted: you hold the tokens; Mixpost says
  credentials and tokens are encrypted at rest (mixpost.app/
  self-hosted). Postiz docs add that public apps need your business
  verified at Meta (docs.postiz.com/providers/instagram). AGPL-3.0
  asks that users of a modified version over a network can get its
  source; whether unmodified use behind this product triggers it is a
  legal reading for the owner's lawyer, not stated here.
- Content made by a model: no vendor page read says it strips or
  adds a label. The platforms do: Instagram `is_ai_generated`
  (s3-meta-1); TikTok lets creators mark AI content and may label or
  remove undisclosed realistic AI images; YouTube asks for disclosure
  of realistic synthetic content at upload and may label or penalise
  (support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-
  content; support.google.com/youtube/answer/14328491; `reported`,
  seen as search results). X, LinkedIn, Snapchat, Business Profile:
  not found. The connector must set the field where one exists; no
  vendor was shown to pass it through.
- UAE offering: no vendor page read names the United Arab Emirates as
  served or barred. Paid ads in Dubai are reported usable on Meta,
  LinkedIn, Snapchat, X and TikTok by trade-licence holders (reported;
  free-zone and agency blogs; each platform's business verification
  page is the check). Not found on any developer page.
- Arabic and right to left: none of the vendor pages read says
  anything. Posting is text passed through; the platforms' own
  display handles Arabic. A vendor's preview or caption limits for
  right to left: not found.

## 4. The UAE rule that changes the design

The UAE Media Council's Advertiser Permit (reported by The National
2025-07-30, Tamimi, Gulf News, Pinsent Masons; all via search results
read 2026-12-06): anyone posting promotional content on social
media, paid or not, needs a permit, from the dates reported as 31
January or 1 February 2026; it needs a trade licence for electronic
media or a free-zone sole-establishment licence; the licence number
must be shown on the account; fines are reported under Cabinet
Resolution 42 of 2025. The sources disagree on dates and on whether
a company licence qualifies (Tamimi: sole establishments only).
Consequence for the port: a client's account may need the permit
number in its profile before the product publishes a promotional
post, so the connector's `capabilities` and the release rules should
carry a "permit shown" flag. Who must check: the client and the
owner's lawyer, with the Media Council's own page.

## 5. What each route would take to connect to the port

The port gives `link` (credential sealed by the product, connection
stored), `refresh`, `unlink`, `publish`, `readResults`, `listConversations`,
`reply`, `moderate`, ads calls, and `handleCallback` (a platform call
back signed by the platform, refused if stale or badly signed).

- Direct to each platform: matches the port as written. The product
  holds the sealed credential and verifies each platform's own
  signature. Cost: eight separate integrations, five approvals
  (Meta, TikTok, LinkedIn, Google, Snap), and a long wait before the
  first client outside the owner's own accounts (section 2).
- Through a vendor: `link` stores the vendor's profile key or a link
  token, not the platform's credential; `refresh` becomes the
  vendor's business; `handleCallback` verifies the vendor's signature,
  not the platform's. The port's rule that a record "belongs to"
  one client maps to one vendor profile per client. The vendor sees
  every token. `accountState` (payment method, restrictions) is
  reachable only where the vendor passes the platform's field
  through: not found for any vendor read.
- Open source self-hosted: like a vendor in shape, but the product
  runs it; the product still needs its own approved apps at each
  platform, so the wait of section 2 is not saved.
- Spend guard: Meta (`spend_cap`), Snapchat
  (`lifetime_spend_cap_micro`) and Google (account budgets) offer a
  cap directly (carried). Through a vendor: Ayrshare reads spend;
  whether it sets a cap is not found.

## 6. Which route, and when (judgement, not fact)

Soonest to one client live and read back: a vendor whose own apps are
already approved. The client signs in once on a branded page; no
approval of the product's own is needed for the first connection.
Honest limit: the vendor's apps carry the vendor's rate limits and
the vendor's standing with each platform; the product cannot fix a
vendor's ban. This is inference from the vendor pages, not a test.
Nobody has called any vendor API in this research.

Right at a hundred clients: a hybrid behind the one port. The
product's own approved apps for Meta, Google and TikTok (where client
volume, token custody and the ad spend guard matter most and where
vendor cost is small beside the engineering of a direct build), and a
vendor adapter for the long tail (X credits, Snapchat, LinkedIn
where review is open ended, Business Profile). Reasons: at 400
accounts the cheapest vendor costs roughly $618 a month (Zernio, if
marginal) and the dearest roughly $1,228 (Ayrshare), which is not
where the cost is; the risk is one company holding every client's
tokens and being able to suspend "for any reason". The first
direct approval should be started in the first week because Meta's
review time is unknown and can run weeks.

Challenge to an assumption in the plan: "real connections to the
platforms" sounds like eight integrations. It is two decisions: whose
approved app serves clients, and who holds the tokens. Both are the
owner's (section 8).

## 7. Ranked recommendation

1. **Ayrshare as the first vendor** for the first clients. Reasons:
   covers all eight; results, comments, DMs and an Ads API on one
   plan; branded connect page; priced per client profile ($599 for
   30). Before any client: get its answer in writing on resale and
   white-label use (terms bar "commercially exploiting the site"),
   data location and deletion, and whether the ad spend can be capped.
2. **Zernio as the reserve vendor.** Cheaper at every size read and
   an inbox that includes reviews, but no resale clause was found and
   it may suspend "for any reason". Keep it as the second adapter so
   the port never depends on one vendor.
3. **Postiz self-hosted as the open-source reserve** and as the base
   if the owner wants no vendor to hold tokens. It does not save the
   platform approvals, has no Snapchat, no inbox found, and a global
   create-post limit of 90 an hour by default (adjustable by the
   host). The licence is AGPL; get a lawyer's reading first.
4. **Direct integrations, starting with Meta, then Google (Business
   Profile and Ads), then TikTok**, begun in parallel from the first
   week, because they are the long pole.

Mixpost: reference only; revenue use needs Enterprise ($1,199 once)
and no API for results, comments and ads at the port's level was seen.

## 8. The decisions that are the owner's

- Money: a paid plan with one vendor (from $149 a month per Ayrshare's
  Premium single profile, $299 for ten profiles, $599 for thirty;
  Zernio from $6 an account); and a monthly ceiling.
- Accounts: whose Meta business and whose developer account the apps
  are created under; Business Verification of that business with a
  UAE trade licence; the Google Cloud project and its brand
  verification; the TikTok developer account.
- Agreements: signing a vendor's terms and DPA; asking Ayrshare in
  writing about resale; asking TikTok in writing whether a tool for
  agency clients fits its "not acceptable" sentence; AGPL and
  Mixpost licence readings by a lawyer.
- What the public sees: the vendor's name on the clients' consent
  screens (the platform's own screen shows the vendor's app name,
  per Zernio and Metricool pages), and the first real post of a first
  client (already the owner's rule).
- Ad spending: who pays (each client's own account is the stated model
  on Meta, Google and Snapchat pages), and the cap the product may
  never raise without the owner.
- Advertiser Permit: confirming with the Media Council and counsel
  whether the agency, the client or both must hold one.

## 9. What remains unknown

- Any official review time at Meta, LinkedIn, YouTube, Business
  Profile, Snapchat, and TikTok's ads portal.
- Whether any vendor's terms allow resale to the agency's clients, and
  where any vendor stores data (Ayrshare, bundle.social, Post for Me:
  not found).
- Whether any vendor passes a model-made-content label through.
- UAE availability and Arabic handling of each vendor: not stated
  on any page read.
- Whether vendors expose each platform's account state and
  call-back signatures the way the port assumes.
- Real rate limits and failure behaviour: nothing was called.
- Postiz and Mixpost: the platform list of Lite, the inbox on
  self-hosted, ads, and an API for reading comments.
- TikTok, X, LinkedIn and Snapchat rules on content made by a model:
  not found.
- Whether Meta's boost-post call exists for third-party apps: page
  unreadable (s3-meta-3).
- A week's test with sandbox accounts would settle the vendor
  questions faster than any more reading; it needs sign-up, which
  this unit may not do.
