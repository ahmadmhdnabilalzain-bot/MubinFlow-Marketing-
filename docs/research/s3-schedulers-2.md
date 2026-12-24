# Scout: scheduling platforms, part 2 (Blotato, Metricool, Publer)

Since ruled: the product publishes through Zernio only (4ws). The other
schedulers here are not used and no plan here is to be bought.

Read 2026-12-06. Summary table and "Not found" are in
`s3-schedulers.md`. Vendor pages are self-description.

## 4. Blotato

Pages: blotato.com/llms.txt, /pricing.md, /terms-of-service,
/privacy-policy, and help.blotato.com (one combined docs page, the
"llm" page).

1. Customers and linking: one Blotato account holds the connected
   accounts (Team 50, Agency 100). No profile or sub-account per
   customer was found in the docs. "Client invite links let a client
   connect their own social accounts to your Blotato account without
   sharing a login" (pricing.md, Team and Agency only). Whether
   there is an API for the links, which platforms the page offers,
   and whether it hides Blotato's name: not found. Verified.
2. Terms (blotato.com/terms-of-service, searched resell, white
   label, agency, client, third party): no resale or build-in clause
   found. The licence is "non-transferable, non-sublicensable" (app
   licence line). The privacy policy says Blotato acts "as a data
   processor for our commercial customers". Utah law.
3. Publishing (verified, help.blotato.com):
   - 12 platforms: X, LinkedIn, Facebook, Instagram, Pinterest,
     TikTok, Threads, Bluesky, YouTube, Slack, Discord, Google
     Business Profile.
   - `scheduledTime` within a plan horizon (9, 14, 16 months) or
     `useNextFreeSlot`; schedule list, update, delete endpoints.
   - Instagram and Facebook: `mediaType` reel or story; carousels up
     to 20 items; `firstComment` (not for stories); trial reels;
     `isAiGenerated` asks for the platform AI label (not on
     Facebook image stories). Facebook feed video is no longer
     supported, only reels.
   - TikTok: seven disclosure fields are required, among them
     `isBrandedContent`, `isYourBrand`, `isAiGenerated`,
     `privacyLevel`; photo posts, `isDraft` (drafts land as
     notifications in the app, not the Drafts folder).
   - Threads on X, Bluesky, Threads, Discord through
     `additionalPosts`; LinkedIn document carousels.
   - Caps passed on: Instagram 50 posts per account per 24 hours;
     LinkedIn 50; TikTok 25 per account a day, and on Solo 3 TikTok
     accounts per 24 hours; YouTube 10 uploads a channel a day on
     Solo, 25 on Team.
   - Polls, product tags, articles: not found.
4. Reading (verified): analytics on 8 platforms, for posts published
   through Blotato only, refreshed in the background; comments and
   DMs read and reply on Instagram and Facebook, with reply-only
   DM automations; a "postback webhook" is subscribed for button
   replies. Webhooks for post status: not found; poll `GET
   /v2/posts/:id` for `scheduled`, `published` or `failed`.
5. Paid: not found in the endpoint list or the tool list.
6. Interface (verified): header `blotato-api-key`; scopes: not
   found. Idempotency: the docs say it "does not expose a documented
   client-supplied idempotency header". Limits per route: create
   post 30 a minute; list posts 60; comments 30; media upload 30;
   429 on excess. A failed post carries `errorMessage` ("failures
   are usually permanent"). Delete a schedule: yes; delete a
   published post, sandbox: not found. The 7-day trial excludes the
   API; making a key starts the paid plan.
7. Price: see `s3-schedulers.md`.
8. Data: Blotato is "based in the United States" and data may be
   stored outside the EEA (privacy policy). Access tokens are in the
   data it collects, so it holds them. DPA, region, retention after
   an unlink: not found.
9. Standing: status page, years in operation, platform-partner
   statements: not found. Its TikTok page says posting works
   "without the Content Posting API audit" (reported by its own
   index, not checked).

## 5. Metricool

Pages: metricool.com/pricing/, /legal-terms/ (sections 2.7, 2.8,
16.2), /integrate-metricool/, /white-label/, status.metricool.com,
and help.metricool.com articles (WLI brand connections panel,
Inbox, boosts).

1. Customers and linking (verified): a "brand" per customer.
   Advanced allows 50 brands. For integrators the help centre
   lists a brand-creation endpoint and `POST /v2/settings/brands/
   connections/anonymous-link` (Advanced plan or higher; 403
   below). The link lets the holder connect accounts to that brand
   "without that person ever needing a Metricool account". One link
   per brand is valid at a time; a new one voids the old one; the
   response carries `expiresAt`. With a white-label domain the link
   is on that domain, else on `mtr.cool`. The page shows the brand
   name, an invitation and one button each for Facebook, Instagram,
   Threads, Bluesky, LinkedIn, Pinterest, TikTok (personal and
   business), Google Business Profile, YouTube, Twitch, Meta Ads,
   Google Ads, TikTok Ads. X is not in that list (X is a paid
   add-on). Branding: the integrate page offers "logos, colors,
   menus, footers, CSS, even domains". Terms s.2.8.1 add that at
   connection "it can be identified that the service is provided
   through Metricool", because the networks name it.
2. Terms (verified, metricool.com/legal-terms/, s.2.8):
   "The Metricool Integration and Metricool White Label are only
   available for the Custom Plan". And (s.2.8.2): "Metricool
   Integration allows the Customer to integrate Metricool's
   functionalities into their own application". The licence is
   non-exclusive and non-transferable, via API or iframe, "in the
   Customer's Platform specified by the Customer"; no other public
   distribution. Fees are agreed per customer; "Standard Use" is
   500 calls a month per brand (s.2.8.1); beyond that rates may rise.
3. Publishing: per-kind rules were not extracted (the help page
   body did not load). Known: Facebook and Instagram, Reels and
   Stories ads; boost covers Facebook single image and Instagram
   single image and Reels. Pricing page: unlimited publishing from
   Starter; Free is 20 posts a month. First comment, polls, product
   tags, AI label, scheduling by API: not found.
4. Reading (verified, help Inbox page): reply to Facebook and
   Instagram comments and DMs, TikTok comments (business accounts),
   X DMs, LinkedIn comments and mentions, Google Business reviews,
   YouTube comments. Hiding and deleting are not possible. DM reply
   windows: 7 days on Facebook and on Instagram linked through
   Facebook, 24 hours on Instagram linked directly. "The Inbox does
   not store history." API replies to ad comments are not allowed.
   Webhooks: not found. Whether the Inbox is on the API: not found.
5. Paid (verified, help boost and ads articles): boost a post on
   Facebook and Instagram on the customer's own Meta Ads account
   connected in Metricool; minimum $2, about two days, about $1 a
   day; a boost "cannot be edited once activated"; full campaigns
   (budget step, targeting) for Meta and Google Ads have separate
   help articles; Beneficiary and Payer fields are required in the
   EU. TikTok Ads is a connection option. API access to ads: not
   found.
6. Interface: query parameters `blogId` and `userId` plus an API
   token (regenerable); Swagger JSON or YAML can be downloaded, but
   the live Swagger URL returned 401. Limits, idempotency, errors,
   sandbox: not found (contract measure only: 500 calls a month a
   brand). An MCP server exists on every plan including Free.
7. Price: see `s3-schedulers.md`. Free plan: 1 brand, 20 posts.
8. Data (verified, terms s.16.2): Metricool is processor; sub
   processor Amazon Web Services EMEA (Luxembourg) for hosting and
   backups; Cloudflare (US) routes traffic for customer domains,
   under the EU-US Data Privacy Framework; a DPA copy can be
   obtained (s.16.2.11); deleting an account removes all brand data.
   Tokens: networks grant permissions "in favor of METRICOOL
   SOFTWARE", so it holds them. Retention after unlink: not found.
9. Standing: a status page (`status.metricool.com`, a Meta Reels
   reach incident posted 2026-09-28 was still listed); "More than 4
   million professionals" on its own page (self-description). Years
   in operation and partner statements: not found.

## 6. Publer

Pages: publer.com/docs (llms.txt and `.md` pages), /pricing,
/privacy, /terms, publer.com/help article on the API,
status.publer.com.

1. Customers and linking: workspaces ("keep clients and campaigns
   separate under a single Publer login"); unlimited on
   Professional and above. The API lists workspaces and accounts
   (`Publer-Workspace-Id` header) but its reference has no create
   or link endpoint (index: Users, Workspaces, Accounts, Posts,
   Labels, Media). A page a customer opens to link accounts:
   not found. Verified for the docs; the app may offer more.
2. Terms (publer.com/terms, searched resell, white, sublicen,
   commercial, agency): no resale clause found; "Agency Features" is
   only a menu item. Data controller named in the privacy page:
   Kalemi Code (Tirana, incorporated in Wyoming).
3. Publishing (verified, docs index): text, photo, video, link,
   polls (LinkedIn, Mastodon, Twitter per its poll page), GIF,
   carousels (Facebook multi-link, LinkedIn PDF), Reels, Shorts and
   Stories (Instagram and Facebook), trial reels, TikTok video and
   multi-photo, X long-form, Google Business updates, events and
   offers, tagging people and collaborators; `POST /posts/schedule`
   and `/posts/schedule/publish`; auto-scheduling, recycling, bulk;
   follow-up comments through callbacks (also auto-delete). Pricing
   page lists "Schedule 1st comments & threads". AI label, product
   tags, per-platform rules passed on (TikTok): not read.
4. Reading: analytics charts, post insights with filters, hashtag
   analysis, best times, competitors. Comments and DMs by API: not
   found. Webhooks: the help article names an "API & Webhooks" tab;
   the docs index has no webhook page.
5. Paid: not found.
6. Interface (verified): `Authorization: Bearer-API <key>`; scopes
   chosen per key (workspaces and accounts always; posts, media,
   analytics optional); API for Business and Enterprise plans only;
   100 requests per 2 minutes per user, fixed window, `429` with
   `X-RateLimit-*` headers; failed posts listed with
   `GET /posts?state=failed`; delete endpoint (omitting `post_ids`
   deletes all unpublished posts in the workspace, a warning on
   the page). Idempotency, sandbox: not found.
7. Price: see `s3-schedulers.md`.
8. Data (verified, privacy page): servers in Frankfurt; a
   sub-processor list and DPA are offered through a privacy
   centre; deleted accounts are kept 7 days, then deleted. Free
   plan keeps 24 hours of post history. Token custody and retention
   after unlink: not found.
9. Standing: status page with components including "Public API",
   no open incident in the text read; years in operation and
   partner statements: not found.
