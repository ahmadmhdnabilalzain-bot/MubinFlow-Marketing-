# Scout: scheduling platforms, part 1 (Ayrshare, Zernio, bundle.social)

Since ruled: the product publishes through Zernio only (4ws). The other
schedulers here are not used and no plan here is to be bought.

Read 2026-12-06. Gaps only: see `s3-routes.md` for what it verified.
Summary table and "Not found" are in `s3-schedulers.md`.

## 1. Ayrshare

Pages: ayrshare.com/docs/ (".md" form of each page), /terms/,
/privacy-policy/, the docs index `_llms/en/documentation.txt`.

1. Customers and linking (verified):
   - A "User Profile" per customer; created with the profiles API,
     deleted with a delete endpoint that stops billing for it.
   - `Create a Link Session` (apis/profiles/create-link-session)
     returns a URL for the profile; three surfaces: a hosted page
     with the integrator's logo, colours and custom CSS ("weakest"
     white-label, the user leaves your product); an embedded widget
     in your own layout ("strongest"); a popup from your own button
     (Max Pack). The same page says the widget "Strongest" and
     the hosted page "needs no Max Pack" (apis/profiles/
     social-linking-overview).
   - Networks that can be shown on the linking page: `allowedSocial`
     takes bluesky, facebook, gmb, instagram, linkedin, pinterest,
     reddit, snapchat, telegram, threads, tiktok, twitter, youtube.
   - Whether the network's own consent screen names Ayrshare: not
     found. The page says users "authenticate directly with each
     network" and "you never see or store their credentials".
2. Terms (verified, ayrshare.com/terms/, restrictions list):
   "no licensing, selling, renting, leasing, transferring, assigning,
   distributing, hosting, or otherwise commercially exploiting the
   site or its content". The site menu offers "For SaaS Platforms"
   and "White-Label API" pages. The clause above is not tied to them
   on the page; read together they are unresolved.
3. Publishing (verified, apis/post/post and social-networks pages):
   - Post fields include `scheduleDate`, `firstComment` (object),
     `idempotencyKey`, `requiresApproval`, `threadsOptions`.
   - Instagram: carousels (up to 10 images or videos), Reels, trial
     reels, Stories, thumbnails, alt text, user tags, collaborators,
     AI content labels. The page says publishing link, poll and
     location stickers "is not supported by Instagram".
   - Facebook: carousels, Reels, Stories (photo or video), location,
     Page mentions, drafts; `isAIGenerated` adds Meta's AI label.
   - TikTok: video and image posts, `draft`, `isBrandedContent`.
   - Polls on other platforms, product tags, articles: not found.
   - Validation and pre-publish endpoints exist (testing/
     validation-endpoints, testing/pre-publish-checks).
4. Reading (verified, docs index): analytics per post and per
   network, real time; analytics for posts made outside Ayrshare by
   social ID; comments (post, get, reply, delete; reply on Bluesky,
   Facebook, Instagram, LinkedIn, TikTok, X, YouTube); messages API
   (Instagram, Facebook, X, WhatsApp); webhooks registered at
   Primary or User Profile level, with signing-secret rotation.
5. Paid (verified, docs index): Ads API for Facebook and Instagram
   (boost post with targeting, budget, schedule, goal; insights;
   audiences; DSA beneficiary and payor), TikTok Spark boost,
   Snapchat, Reddit, Google Search and Performance Max. The ad
   account is the profile's own linked one; "Boost on Behalf" lets
   one profile pay for another's posts through delegations.
6. Interface (verified):
   - Key: `Authorization: Bearer`, plus `Profile-Key` per customer.
   - Idempotency: `idempotencyKey` on post (period not read).
   - Limits: 429 at 300 requests per 5 minutes (docs index entry for
     the HTTP errors page).
   - Errors: HTTP codes plus Ayrshare codes per post; the final
     result of a scheduled post arrives by webhook or `/history`.
   - Retry and delete post endpoints exist; sandbox: not found.
7. Price: see `s3-schedulers.md`.
8. Data: help centre says stored data is "encrypted in transit" and
   at rest; it cites Google Cloud's default encryption page. Region
   and DPA: not found.
   On unlink, YouTube API data is deleted within 7 days; deleting a
   profile stops billing and processing. Platform tokens: held by
   Ayrshare (users authenticate at the network, not with you).
9. Standing: status page `ayrshare.instatus.com` (embed named on
   docs/additional/status); X and Bluesky accounts for updates.
   Years in operation and partner statements: not found.

## 2. Zernio (formerly Late)

Pages: docs.zernio.com `llms-full.txt` (whole docs), zernio.com/tos.

1. Customers and linking (verified, "Build a platform" page):
   - "One profile per customer is the whole model"; `POST
     /v1/profiles` with your `externalId`; profiles are free and
     unlimited on usage billing; accounts are metered.
   - `GET /v1/connect/{platform}?profileId=` returns an `authUrl`.
     Webhook events carry your `externalId` back.
   - White-label: `welcome=true` opens a Zernio-hosted screen with
     your `brandName`, logo and colours; saved once with `PUT
     /v1/connect/welcome-screen`. Limits (verified): the link lasts
     30 minutes and "the platform's own authorization screen still
     names the Zernio app".
   - Also: a headless mode (you build the picker) and an invite
     link for an account's owner.
   - Platforms that connect by OAuth: X, Instagram, Facebook,
     LinkedIn, TikTok, YouTube, Pinterest, Reddit, Threads, Google
     Business Profile, Snapchat (closed beta); Bluesky by app
     password; Telegram by bot token; WhatsApp by redirect; Discord,
     Slack by bot. Reddit "temporarily unavailable" (page text).
2. Terms (zernio.com/tos): no white-label or resale clause found
   (searched resell, white, sublicen, commercial, platform,
   agency, compet). The docs call the profile model "multi-tenant".
3. Publishing (verified, compare-platforms table): Instagram feed,
   Stories, Reels, carousels; Facebook text, images, videos,
   Reels; TikTok videos; YouTube videos and Shorts; LinkedIn text,
   images, videos, documents; X threads; Threads, Pinterest,
   Bluesky, Google Business. `platformSpecificData` carries
   `firstComment` and Facebook `isAiGenerated` (feed videos, Reels
   and video Stories only; other posts get a warning). Polls: only
   Discord appears in the table. Product tags, TikTok per-post
   fields: not read.
4. Reading (verified): analytics on most platforms; inbox with
   comments, DMs, reviews; webhooks for inbox events (LinkedIn and
   YouTube comments are polled, so replies can lag by the poll
   interval).
5. Paid (verified): `GET /v1/ads/accounts` lists the Meta ad accounts
   the connection can reach (the customer's own); pause, resume and
   budget changes on six ad platforms; budgets in whole currency
   units; Google Ads campaign types include Search, Shopping,
   Performance Max. Spend limits per customer: not found.
6. Interface (verified): Bearer key; scoped keys for tenants (they
   "isolate customers" but do not raise limits); `Idempotency-Key`
   header on posts, profiles, SMS, inbox replies, ads (24 hours; a
   duplicate fingerprint gets 409 with `existingPostId`); 60, 600 or
   1,200 requests a minute by connected accounts; `X-RateLimit-*`
   and `Retry-After` headers; sandbox: WhatsApp only.
7. Price: see `s3-schedulers.md`.
8. Data: as in `s3-routes.md`. Tokens held by Zernio (listed in the
   DPA data categories there).
9. Standing: `status.zernio.com` linked from the docs. Years in
   operation: not found. The brand was renamed from Late (routes).

## 3. bundle.social

Pages: info.bundle.social `llms.txt` and `llms-full` (docs), the
terms. Docs host `docs.bundle.social` gave 404s in round 1.

1. Customers and linking (verified): an organisation holds teams;
   "Create one team per brand, client, or workspace you want to keep
   separate, then connect social accounts to it". Scope
   `integrations:portal-link` and `POST /api/v1/social-account/
   create-portal-link` make "a hosted portal link for end users to
   connect accounts", with a `logoUrl` parameter. Whether the
   portal hides bundle.social's name: not found. Platforms through
   it: not found.
2. Terms (bundle.social/terms): clause on use "on behalf of a
   company" concerns the signer only. A resale clause: not found.
   Enterprise white-label setup: see `s3-routes.md`.
3. Publishing: per-platform fields not read. A thread can be
   scheduled as a post plus comment replies (docs example). Threads
   and Reddit flair checks exist. Stories, polls, product tags,
   first comment, AI label: not found.
4. Reading (verified): comments and DMs read and sent; webhooks for
   `comment.received`, `conversation.*`, `post.externally-deleted`;
   automation flows (comment keyword, private reply) with monthly run
   budgets (Pro 200, Business 1,000 per account); analytics kept 30
   days; forced refresh 6 per account and per post a day; post
   history import. DMs need the customer's Meta pages reconnected
   with messaging scope.
5. Paid: not found.
6. Interface (verified): header `x-api-key`; OpenAPI, Node SDK, CLI,
   MCP; health endpoint `GET /api/v1` returns per-platform status;
   import statuses include `RATE_LIMITED` with `rateLimitResetAt`.
   Posting rate numbers, idempotency, sandbox: not found.
7. Price: see `s3-schedulers.md`.
8. Data: retention page named "Data Retention" (analytics 30
   days); region and DPA: not found. Tokens: held by the service
   (terms allow it to rotate or revoke them, per `s3-routes.md`).
9. Standing: a security policy with response times (3 business days
   to acknowledge); a changelog page; years in operation and partner
   statements: not found.
