# Stage 3 scout: Meta (part 2 of 3)

Read 2026-12-06. `DOC` = `https://developers.facebook.com/documentation`.
Contents are in `s3-meta-1.md`. No recommendation is made.

## 3. Threads

1. Linking. Verified, DOC/threads/get-started and
   DOC/threads/get-started/get-access-tokens-and-permissions.
   - A Meta app made with the "Threads use case"; sign-in through an
     authorisation window; code valid 1 hour, single use.
   - Short-lived token 1 hour; long-lived token 60 days, refreshable.
   - Permission grants by public-profile users "are valid for 90
     days"; refreshing the token extends them another 90 days.
   - Permissions: `threads_basic`, `threads_content_publish`,
     `threads_manage_replies`, `threads_read_replies`,
     `threads_manage_insights`.
2. Publishing. Verified, DOC/threads/posts and DOC/threads/overview.
   - Text (500 characters), image, video, carousel (2 to 20 items).
   - Limits: 250 API-published posts per rolling 24 hours; 1,000
     replies per 24 hours; carousel counts as one post. Other calls
     are limited by 4,800 x impressions (minimum 10) per 24 hours.
   - Media must be on a public server. Topic tags, links, GIFs and
     "ghost posts" exist (named on the page).
   - Overview states the API lets people publish "on a person's
     behalf" and display posts "solely to the person who created
     it". Read as a use restriction on showing content: reported as
     the page's words, no further reading.
3. Paid promotion: not found on the Threads pages.
4. Reading results. Verified, DOC/threads/insights. Per-post
   metrics such as views, likes, shares (views and shares carry an
   "in development" note); nested reply metrics not captured.
   Freshness: not found.
5. Conversations. Verified, DOC/threads/reply-management. Hide or
   unhide top-level replies; set who may reply
   (`reply_control`: everyone, accounts_you_follow, mentioned_only,
   parent_post_author_only, followers_only); reply approvals.
   Direct messages: not found (no Threads messaging page seen).
6. Approval. Verified, get-started page: testers can grant any
   permission; for other users "each permission must first be
   approved through App Review". Business Verification, timings and
   fees for Threads specifically: not found.
7. Rules for automation: not found on the Threads pages beyond the
   general Platform Terms. 8. UAE availability: not found.

## 4. WhatsApp Business Platform

1. Linking. Verified, DOC/business-messaging/whatsapp/
   embedded-signup/overview and .../access-tokens, 2026-12-06.
   - Embedded Signup: the business signs in with Facebook or Meta
     Business credentials, accepts terms, selects or creates a
     business portfolio and WhatsApp account, verifies a phone
     number and display name. The app receives `waba_id`,
     `phone_number_id` and a code to exchange for a customer token.
   - Page warns v2 and v3 were deprecated on 15 October 2026 (now
     run as v4), and that the account model is splitting (WABA into
     a WhatsApp account and a Messaging account).
   - Tokens: direct developers use System User tokens (long-lived);
     Tech Providers use Business Integration System User tokens.
2. Publishing (messaging). Verified, pricing page.
   - Businesses may send free-form messages only inside a 24-hour
     customer service window that resets on each user message;
     outside it, only approved templates (marketing, utility,
     authentication).
   - Messaging limit by unique users per rolling 24 hours outside
     windows (limits page): new portfolio 250; 2,000 after a scaling
     path (business verification, or 2,000 delivered template
     messages in 30 days at high quality); then 10,000, 100,000,
     unlimited by automatic scaling. Limits are per portfolio.
3. Paid promotion: click-to-WhatsApp adverts are mentioned on the
   pricing page (a "free entry point window"); creating them is
   through the ads API (section 5). Marketing Messages API for
   WhatsApp exists with an optional "max price" feature.
4. Reading results: message status webhooks and the messaging
   limit field `whatsapp_business_manager_messaging_limit` are
   named; analytics endpoints: not found (not read).
5. Conversations. Receive and reply by webhook and API; the
   24-hour window above. Human takeover rules: not found.
6. Approval. Verified. Business verification is a scaling path and
   gives higher limits; partner-led verification exists. App Review
   and access tier for WhatsApp permissions: not found. Time and fee
   for verification: not found. Fee for the platform itself: the
   pricing page below.
   - Pricing (verified, DOC/business-messaging/whatsapp/pricing,
     "effective October 1, 2026"): per-message charge by category
     and market, only for business-to-user messages; user-to-business
     is free; free entry point windows; a free monthly tier of
     service messages; volume tiers for utility and authentication.
     Meta Business Agent: US$2.00 per million tokens (about 4 to 5
     US cents a message on the page's own estimate). The page lists
     the United Arab Emirates (code 971) with marketing-rate
     increases dated 2025 and 2026; the figures were not read.
7. Rules. Verified, DOC/business-messaging/whatsapp/
   policy-enforcement: repeated breaches of the Business Messaging
   Policy bring warnings, then template blocks of 1 or 3 days, any
   message blocks of 5, 7 or 30 days, an indefinite lock, then
   permanent removal; severe harm (scams, child exploitation) is
   immediate offboarding; heavy negative user feedback can also
   limit an account.
   - Reported (WebSearch result quoting the Business Solution Terms
     and TechCrunch, 2025-10-18, terms modified 2026-03-06): AI
     providers whose main offer is an AI assistant are barred from
     the platform from 15 January 2026; businesses using AI for
     customer service are said to be unaffected. The terms page
     itself did not render here, so this is `reported`.
   - Disclosure of automation: not found on WhatsApp pages.
8. UAE availability: UAE appears as a pricing market (verified).
   Whether the platform is open to UAE businesses in other respects:
   not found.
