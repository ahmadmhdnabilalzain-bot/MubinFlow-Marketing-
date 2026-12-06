# Stage 3 scout, others (part 1): Google Ads, Business Profile, YouTube

Prefix GA: = https://developers.google.com/google-ads/api/docs/
Status tags: `verified` = read on the page named, on 2026-12-06 (all
pages below read that day); `reported` = secondary source;
`not found` = searched, not seen. Answers are numbered as in the brief.

## 1. Google Ads (API)

1. Linking: verified. OAuth 2.0; the app builds a screen where the
   business signs in and authorises it ("multi-user authentication").
   Scope `https://www.googleapis.com/auth/adwords`. Access tokens last
   3,600 seconds; the app exchanges a refresh token for new ones.
   https://developers.google.com/google-ads/api/docs/oauth/overview
   https://developers.google.com/google-ads/api/docs/oauth/internals
   Refresh tokens can stop working: user revokes, unused six months,
   app in "Testing" status gets a 7-day token.
   https://developers.google.com/identity/protocols/oauth2
   (section "Refresh token expiration").
2. Publishing: not applicable (adverts only, see 3).
3. Paid promotion: verified. The API creates and mutates campaigns
   (name, status ENABLED/PAUSED, channel type, budget, bidding).
   https://developers.google.com/google-ads/api/docs/campaigns/overview
   Account-level spend limits are set by account budget proposals,
   and billing set-up needs the account on monthly invoicing.
   https://developers.google.com/google-ads/api/docs/billing/overview
   The business's own Ads account is charged (billing setup links a
   payments account to the Ads account). No charge for API use.
   https://developers.google.com/google-ads/api/docs/oauth/cloud-project
   Billing, account budget, user-management and account-creation
   services are restricted at Explorer level (page below, item 6).
4. Reading results: verified. GAQL queries via Search or SearchStream
   across account, campaign, ad group, ad, keyword.
   https://developers.google.com/google-ads/api/docs/reporting/overview
   Hourly segments look back up to 37 months.
   https://developers.google.com/google-ads/api/docs/reporting/segmentation
   Freshness: not found.
5. Conversations: not applicable (no comments or messages on ads).
6. Approval: verified. Since 2026-09-09 developer tokens are sunset;
   access levels attach to the Google Cloud project. Test (test
   accounts only, 15,000 ops/day); Explorer (production, 2,880
   ops/day, automated review in most cases); Basic (15,000 ops/day,
   needs brand verification of the project); Standard (unlimited,
   manual audit, demo sign-in needed if used by external users,
   "about 10 business days" per the table; must meet Required Minimum
   Functionality). Standard "only granted to developers who require
   unlimited operations, such as large companies or tools that serve
   many users". Permissible use at Standard: ad creation and
   management, reporting only, or keyword research.
   https://developers.google.com/google-ads/api/docs/api-policy/access-levels
   https://developers.google.com/google-ads/api/docs/api-policy/developer-token
   GA:api-policy/brand-verification
   Fee: none stated for the API.
7. Agent rules: verified in part. Terms require the app not to
   misrepresent or mask its identity and to make end users comply
   with law and the terms. Required Minimum Functionality sets what a
   tool must show (creation, management, reporting by level).
   https://developers.google.com/google-ads/api/docs/api-policy/terms
   https://developers.google.com/google-ads/api/docs/api-policy/rmf
   Generated-content disclosure: not found.
8. UAE: not found (support page 9987836 returned a stub, 859 bytes).

## 2. Google Business Profile (APIs)

1. Linking: verified. OAuth 2.0, scope
   `https://www.googleapis.com/auth/business.manage`; refresh token
   stored by the app. Token life: see Google OAuth rules in 1.1.
   https://developers.google.com/my-business/content/implement-oauth
2. Publishing: verified. Local posts: Event, Call to action, Offer;
   edit and delete. Product posts cannot be created through the API.
   https://developers.google.com/my-business/content/posts-data
   Photo upload limits and daily post limits: not found.
3. Paid promotion: not found (no advertising function on these pages).
4. Reading results: verified. Performance API
   `locations.fetchMultiDailyMetricsTimeSeries` returns daily metrics;
   the older Performance API was replaced.
   https://developers.google.com/my-business/content/sunset-dates
   Metric list and freshness: not found.
5. Conversations: verified. Reviews can be listed, read and replied
   to; reply needs the client's prior authorisation. The Q&A API was
   discontinued on 2025-11-03.
   https://developers.google.com/my-business/content/review-data
   https://developers.google.com/my-business/content/policies
   https://developers.google.com/my-business/content/sunset-dates
   Direct messages: not found.
6. Approval: verified. Apply via the "Application for Basic API
   Access" contact form. Requirements: a verified, active Business
   Profile of 60+ days (own or a managed client's) with a website;
   the applicant email must be an owner or manager of that profile;
   project number supplied. Quota 0 QPM means not yet approved.
   Stated review time: not found. Fee: not found.
   https://developers.google.com/my-business/content/prereqs
   Default quotas: 300 QPM per API; edits 10 per minute per profile.
   https://developers.google.com/my-business/content/limits
7. Agent rules: verified. Use only for listings you own or are
   authorised to manage. Agencies and tool makers must follow the
   third-party policy; tell the client within 48 hours of any change
   to their account (such as adding a manager); get authorisation
   before replying to reviews or questions; Google may deactivate a
   project.
   https://developers.google.com/my-business/content/policies
8. UAE: not found.

## 3. YouTube (Data, Analytics, Reporting APIs)

1. Linking: verified. Google OAuth 2.0 (same refresh rules as 1.1).
   https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps
2. Publishing: verified. `videos.insert` uploads video (max 256 GiB,
   any `video/*`), public, unlisted or private. Own bucket: 100
   uploads per day and 100 per minute per project by default.
   Videos from unverified projects are not forced private.
   https://developers.google.com/youtube/v3/docs/videos/insert
   https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits
   Short-form (Shorts) handling: not found. Text or image posts
   (Community): not found.
3. Paid promotion: not found on YouTube pages. YouTube campaigns are
   a Google Ads campaign type (see section 1); not checked further.
4. Reading results: verified (existence). YouTube Analytics API and
   Reporting API return viewing and popularity metrics; reporting
   jobs start returning reports within 48 hours of creation.
   https://developers.google.com/youtube/analytics/
   https://developers.google.com/youtube/reporting/v1/reports
5. Conversations: verified. `commentThreads.insert` and `update`
   cost 50 quota units each, `list` costs 1. Direct messages: not
   found.
   https://developers.google.com/youtube/v3/determine_quota_cost
6. Approval: verified. Default 10,000 units per day for other
   methods, plus 100 `search.list` per day. More quota needs a
   compliance audit (form submitted to YouTube API Services). Time
   and fee: not found.
   https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits
7. Agent rules: verified. Must not "automate or trigger views,
   uploads, comments, likes, dislikes, or other actions without the
   user's prior specific and express consent". Stored API data is
   limited to 30 calendar days for non-core data; deletion within 30
   days of a user revoking access. No scraping.
   https://developers.google.com/youtube/terms/developer-policies
   Generated-content disclosure: not found.
8. UAE: not found.
