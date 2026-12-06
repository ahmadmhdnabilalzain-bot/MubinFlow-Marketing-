# Stage 3 scout, others (part 2): TikTok, LinkedIn

Tags as in part 1. All pages read 2026-12-06.
Prefix LI: = https://learn.microsoft.com/en-us/linkedin/

## 4. TikTok (Content Posting API; API for Business)

1. Linking: verified. OAuth; user authorises scopes (`video.publish`
   for direct posting). Approval of a scope does not give access
   until each user authorises. Access token 2 hours; refresh token
   180 days; each refresh returns a new refresh token and the old one
   stops working. Store tokens server-side.
   https://developers.tiktok.com/doc/oauth-user-access-token-management
   https://developers.tiktok.com/doc/scopes-overview
2. Publishing: verified. Direct Post of video (MP4/WebM/MOV; H.264,
   H.265, VP8, VP9; 23-60 fps; up to 4 GB; up to 10 minutes sent,
   creator's own maximum applies) and photos (WebP, JPEG, up to
   20 MB each; photos must come from a verified domain or URL
   prefix). Caption up to 2,200 characters. Privacy options come from
   the creator-info call. Per user token: 6 init requests a minute.
   About 15 posts per creator per 24 hours, shared across all apps.
   https://developers.tiktok.com/doc/content-posting-api-get-started
   https://developers.tiktok.com/doc/content-posting-api-reference-direct-post
   https://developers.tiktok.com/doc/content-posting-api-media-transfer-guide
   https://developers.tiktok.com/doc/content-sharing-guidelines
   Stories, carousel as distinct type, scheduling: not found.
3. Paid promotion: verified (existence only). Marketing API lets
   developers "create and manage ads" in TikTok Ads Manager; an
   Organic API supports boosting through Spark Ads and non-Spark
   ads. Budgets, spend limits, who is charged: not found (portal
   pages at business-api.tiktok.com returned no readable text).
   https://ads.tiktok.com/help/article/marketing-api
4. Reading results: verified in part. User info, video query and
   video list endpoints, 600 requests a minute default.
   https://developers.tiktok.com/doc/tiktok-api-v2-rate-limit
   Metrics fields and freshness: not found. Ads reporting: not found.
5. Conversations: verified (existence). A Business Messaging API
   sends and receives messages and sets automated replies.
   https://ads.tiktok.com/help/article/marketing-api
   Windows and rules: not found. Comments: not found.
6. Approval: verified. Submit the app for review; "several days to
   two weeks". https://developers.tiktok.com/doc/getting-started-faq
   Direct Post additionally needs the Content Posting product with
   Direct Post enabled and `video.publish` approved. Unaudited
   clients: every post is private (SELF_ONLY); at most 5 users may
   post in 24 hours and their accounts must be private. An audit
   lifts this; creator cap per 24 hours is set from the usage
   estimate in the audit form. Audit evidence and fee: not found.
   https://developers.tiktok.com/doc/content-sharing-guidelines
   Marketing API approval steps: not found on TikTok pages;
   reported: sandbox first, then review and data-security check
   (unified.to blog, via search result; page not opened).
7. Agent rules: verified. Intended use: clients must "facilitate
   authentic creators to post original content"; "not acceptable: a
   utility tool to help upload contents to the account(s) you or your
   team manages", and apps must not be limited to internal or private
   use. Required in-app: show creator nickname; let the user edit
   title and set privacy; commercial-content disclosure switch (off
   by default; "Your brand" labels "Promotional content", "Branded
   content" labels "Paid partnership"); consent text naming TikTok's
   Music Usage Confirmation; no added watermark or promotional
   text. AI-generated-content rules: not found.
   https://developers.tiktok.com/doc/content-sharing-guidelines
8. UAE: not found.

## 5. LinkedIn (Pages, Advertising, Community Management)

1. Linking: verified. Three-legged OAuth (member authorises);
   marketing APIs require member authorisation, not app-only. The
   member needs a role on the Page or Ad Account (for example Page
   ADMINISTRATOR or CONTENT_ADMINISTRATOR; Ad Account roles). Access
   token 60 days; programmatic refresh token 365 days, new access
   token gets 60 days, refresh TTL does not extend; LinkedIn may
   revoke at any time. Refresh tokens are for approved partners.
   LI:shared/authentication/authentication
   LI:shared/authentication/programmatic-refresh-tokens
   LI:marketing/getting-started
2. Publishing: verified. Posts API: image, video, document, article,
   carousel and multi-image (organic multi-image; carousel is the
   sponsored form), poll (non-sponsored). Scheduling and daily post
   limits: not found.
   LI:marketing/integrations/community-management/shares/posts-api
3. Paid promotion: verified. Campaign has daily or total budget,
   bid, status ACTIVE/PAUSED/ARCHIVED/COMPLETED; up to 1,000
   concurrent ACTIVE campaigns. Ad Account holds billing.
   LI:marketing/integrations/ads/account-structure/create-and-manage-campaigns
   Whether an app may set an account-level spend limit: not found.
   Boosting an organic post: not found (CONTENT_ADMINISTRATOR role
   text mentions boosting in the UI only).
4. Reading results: verified. Reporting API: clicks, impressions,
   spend and conversion metrics at account, campaign, creative
   level; up to 20 metrics per request. Performance metrics near
   real time; professional-demographic metrics 24 to 48 hours late;
   video watch time up to 48 hours.
   LI:marketing/integrations/ads-reporting/ads-reporting
   Page analytics: follower, page, share and video statistics.
   LI:marketing/community-management/community-management-overview
5. Conversations: verified in part. Community Management API
   covers posts, comments and reactions on Page and member posts.
   Direct-message reading or replying: not found.
6. Approval: verified. Advertising API and Community Management API
   are each open to approved developers and each have two tiers.
   Everyone starts at Development. Advertising Development: read for
   unlimited ad accounts, edit for up to five. Standard: edit for
   unlimited accounts. Community Management Development: limited
   calls, integration and testing must finish within 12 months;
   Standard: production, no restrictions, needs a screencast of each
   use case. Community Management is "to manage LinkedIn company
   pages for clients". Review times and fee: not found; restricted
   products are "case-by-case with no fixed timeline".
   LI:marketing/increasing-access
   LI:marketing/community-management/community-management-overview
   Limits: daily per app and per member, reset midnight UTC; values
   are not published, read in the developer portal.
   LI:shared/api-guide/concepts/rate-limits
   Versions: Marketing 202601 is sunset on 2027-01-15.
7. Agent rules: not found (LinkedIn API terms page not read).
8. UAE: not found.
