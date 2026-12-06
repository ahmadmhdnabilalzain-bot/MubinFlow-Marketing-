# Stage 3 scout, others (part 3): Snapchat, X

Prefixes: SNAP: = https://developers.snap.com/api/marketing-api/
XD: = https://docs.x.com/resources/fundamentals/authentication/
Tags as in part 1. All pages read 2026-12-06. YouTube, Snapchat and X
were read less deeply than the first four platforms.

## 6. Snapchat (Marketing API; Public Profile API)

1. Linking: verified. OAuth 2.0 authorisation-code flow through
   `accounts.snapchat.com`; app created in Snap Business Manager
   (Organization Admin needed; agree to Snap Developer Terms and
   Business Tools Terms). Scopes: `snapchat-marketing-api`,
   `snapchat-offline-conversions-api`, `snapchat-profile-api`. Access
   token `expires_in` 3,600 seconds in the example; the refresh token
   "does not expire" but stops working if the user's access is
   removed (Ads FAQ).
   https://developers.snap.com/api/marketing-api/Ads-API/authentication
   https://developers.snap.com/marketing-api/Ads-API/faq
2. Publishing: verified. The Public Profile API "Content Management"
   lets partners "post various content types on behalf of brands or
   creators": Stories (24 hours), Saved Stories, Spotlights. Media
   is uploaded as an encrypted file (key and IV given at creation),
   split into chunks over 32 MB; a media object lives 24 hours.
   Story size, length and daily limits: not found (the "story
   posting section" was not read).
   https://developers.snap.com/api/marketing-api/Public-Profile-API/Introduction
   SNAP:Public-Profile-API/ProfileAssetManagement
   Creative Kit only shares into the Snapchat camera from an app, for
   the user to finish; it is not scheduled posting.
   https://developers.snap.com/snap-kit/creative-kit/overview
3. Paid promotion: verified. Ads API creates campaigns, ad squads and
   ads; campaign fields include `daily_budget_micro`,
   `lifetime_spend_cap_micro` (can be raised or removed; lowering is
   allowed only to 1.1 times spend so far), status ACTIVE/PAUSED.
   Delivery stops when the Ad Account spend cap or the campaign
   lifetime cap is reached. Ads have a read-only review status
   (PENDING, APPROVED, REJECTED). Setting needs an Organization,
   Funding Source and Ad Account in Business Manager (the business's
   own funding source).
   https://developers.snap.com/api/marketing-api/Ads-API/campaigns
   https://developers.snap.com/api/marketing-api/Ads-API/ads
   https://developers.snap.com/marketing-api/Ads-API/quick-start
   Whether an app may set the Ad Account spend cap: not found.
   Promoting a posted public-profile item with paid media is stated
   as a purpose of the Public Profile API (Introduction page).
4. Reading results: verified. Stats at hourly, daily or total
   granularity; metrics are finalised 48 hours after the end of the
   day (lifetime data 48 to 72 hours); response carries
   `finalized_data_end_time`.
   https://developers.snap.com/api/marketing-api/Ads-API/measurement
   Organic story statistics: stated as available; metric list not
   read.
5. Conversations: verified in part. A Public Profile messaging API
   lets brands message creators; it sits behind a separate
   allowlist. Replying to ordinary users, comments: not found.
   https://developers.snap.com/api/marketing-api/Public-Profile-API/Messaging
6. Approval: verified. Marketing API: create the OAuth app; no
   separate review step was seen (not found is not "none").
   Public Profile API: "currently allowlist only": send the OAuth
   client ID and intended use to a Snap contact. Time and fee: not
   found. Rate limit: app about 20 requests a second, token about 10.
   https://developers.snap.com/api/marketing-api/Public-Profile-API/GetStarted
   https://developers.snap.com/api/marketing-api/Ads-API/rate-limits
7. Agent rules: not found (Snap policy pages returned no text).
8. UAE: not found.

## 7. X (X API v2; X Ads API)

1. Linking: verified. OAuth 2.0 authorisation code with PKCE;
   access token valid two hours unless the `offline.access` scope is
   requested, which gives a refresh token ("stay connected until you
   revoke access").
   XD:oauth-2-0/authorization-code
2. Publishing: verified. Post creation with text; media uploaded
   first (chunked upload), up to 4 photos, or 1 GIF, or 1 video per
   Post; polls; `paid_partnership` flag labels a Post as paid
   promotion. Video length follows the posting user's account type.
   https://docs.x.com/x-api/posts/manage-tweets/introduction
   Daily posting caps and scheduling: not found.
3. Paid promotion: verified (existence). X Ads API: campaign
   management, audiences, creatives, lead generation, analytics.
   https://docs.x.com/x-ads-api/introduction
   Budgets, spend limit, who is charged: not found.
4. Reading results: verified in part. Ads analytics via sync and
   async endpoints (same page). Organic Post metrics and freshness:
   not found.
5. Conversations: verified in part. Direct message events can be
   read and created through the API and are priced (item 6); time
   windows and rules: not found.
   https://docs.x.com/x-api/getting-started/pricing
6. Approval and cost: verified. API access is pay-per-use with
   credits bought in the Developer Console. Examples: Post read
   $0.005 per resource; Post create $0.015 per request; Post create
   containing a URL $0.200 per request; DM event read $0.010 per
   resource; DM create $0.015; reads capped at 3 million Posts a
   billing cycle. Prices "subject to change". Ads API: submit the
   Ads API Access Form; "allow up to 3 business days". Policy says
   proposed uses are reviewed and must be disclosed and kept up to
   date. Rate limit example: 450 requests per 15 minutes per app on
   one endpoint (limits vary by endpoint).
   https://docs.x.com/x-api/getting-started/pricing
   https://docs.x.com/x-ads-api/introduction
   https://developer.x.com/en/developer-terms/policy
   https://docs.x.com/x-api/fundamentals/rate-limits
7. Agent rules: verified. Services that perform write actions must
   follow the Automation Rules: explicit consent before automated
   replies or DMs; no bulk, aggressive or spammy actions; an API bot
   account must say it is a bot and who runs it. X may suspend or
   revoke access for violations. AI-generated-content rules: not
   found.
   https://developer.x.com/en/developer-terms/policy
8. UAE: not found.
