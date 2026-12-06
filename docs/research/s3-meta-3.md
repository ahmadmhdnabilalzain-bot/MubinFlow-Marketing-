# Stage 3 scout: Meta (part 3 of 3)

Read 2026-12-06. `DOC` = `https://developers.facebook.com/documentation`.
Contents are in `s3-meta-1.md`. No recommendation is made.

## 5. Advertising API (Marketing API)

1. Linking. Verified, DOC/ads-commerce/marketing-api/get-started/
   authorization and .../authentication, 2026-12-06.
   - The business owner clicks Allow on a permission prompt for
     `ads_management` or `ads_read`; the app exchanges the code for
     a token. Long-lived user tokens last about 60 days; system user
     tokens "do not expire".
   - Roles on the app: Admin, Developer, Tester.
   - A system user is created in Business Manager and holds assets.
2. Publishing: ads are created as campaign, ad set, ad and creative
   (overview, verified). Organic boosting through the API: not found
   (the boost-post page returned no readable text).
3. Paid promotion. Verified.
   - Create, update, pause, delete ads; budget and duration are set
     at ad-set level (overview). Reference examples set
     `daily_budget`, `lifetime_budget` and `status=PAUSED`
     (DOC/ads-commerce/marketing-api/reference/ad-campaign).
   - Spend read: ad account field `amount_spent`.
   - Spending limit: ad account `spend_cap`; "When the amount is
     reached, all delivery stops", `0` means none; changing it
     applies only to spend after the change; `spend_cap_action`
     `reset` or `delete` (reference/ad-account, "Updating" table).
   - Who is charged: the ad account carries `funding_source`
     fields. The business's own ad account is the stated model on
     the get-started page ("an active ad account ... manage
     billing"). A page saying so for third-party apps: not found.
4. Reading results. Verified, DOC/ads-commerce/marketing-api/
   insights and .../insights/best-practices.
   - Insights at account, campaign, ad set and ad level, needing
     `ads_read`; conversions need the Pixel or Conversions API.
   - "Insights refresh every 15 minutes and do not change after 28
     days of being reported." Attribution follows ad set settings
     (since 10 June 2025). Reach with breakdowns beyond 13 months is
     limited to 10 async requests per account per day.
5. Conversations: through Instagram, Pages and WhatsApp (above);
   ad comments: not found.
6. Approval. Verified, authorization page.
   - Two systems: App Review access levels (Standard or Advanced
     per permission) and the Marketing API Access Tier.
   - Tier labels changed: "Standard Access" is now Limited Access
     and "Advanced Access" is now Full Access. Limited: heavily
     rate limited, "for development only", 1 system user plus 1
     admin, limited Business Manager API. Full: lighter limits, 10
     system users plus 1 admin.
   - Full needs at least 500 successful calls in 15 days with an
     error rate under 15% in the last 500, then Upgrade in the app
     dashboard. Managing other people's ad accounts needs Advanced
     Access to `ads_read` and `ads_management`, which needs App
     Review and Business Verification (business-verification page).
   - Evidence, time and fee: not found.
7. Rules. Verified in part: all developers must follow Platform
   Terms and Developer Policies; "Calls on ANY access level are
   against production data". Targeting based on sensitive
   attributes (health, finance examples) is flagged and blocked
   (ad-set reference). Ad policies and removal triggers: not found.
8. UAE availability: not found on the ads pages.

## 6. Not found

- Instagram: freshness of insights; text-only posting; time, fee
  and evidence for review and business verification; reasons for
  removal; UAE.
- Facebook Pages: photo, story and daily publishing limits;
  Messenger windows and rules; Page token lifetime; Pages-specific
  approval evidence; UAE.
- Threads: ads, direct messages, insights freshness, UAE.
- WhatsApp: analytics endpoints; App Review needs; verification
  time and fee; UAE price figures (listed, not read); disclosure
  rules for bots on WhatsApp.
- Ads API: boost-post page; ad policy; ad comments; UAE; time and
  fee for tier upgrade or review.
- Pages that returned no readable text, in any tried form:
  boost-posts and access-tiers (ads), Pages photos, videos,
  insights guides, Messenger overview, Threads rate-limiting
  guide (its content came through the Threads overview instead),
  Business Verification long-form page, WhatsApp Business Terms
  (rendered by script), Firecrawl tool (out of credits).

## 7. Contradictions between sources

- Instagram publishing limit: the content publishing page says
  "100 API-published posts within a 24-hour moving period" in its
  rate-limit section, and "50 published posts within a 24-hour
  period" in its carousel limitations. Both are on the same page.
- Marketing API tier names: the authorisation page says the tier
  labels were renamed (Standard to Limited, Advanced to Full) but
  still uses "standard access" and "advanced access" for the
  separate per-permission levels; it states they are unrelated.
- Full Access threshold: 500 calls in 15 days on the page, which
  says it was "reduced from 1,500"; older sources may differ.
