# Stage 3 scout: Meta (part 1 of 3)

Scope `meta`. Read on 2026-12-06 from Meta's own developer pages.
`DOC` below means `https://developers.facebook.com/documentation`.
Pages were read as markdown through the site's own text rendering.
Status words: verified (page read), reported (secondary), not found.
No recommendation is made anywhere in these files.

## Contents

1. Instagram professional accounts (this file)
2. Facebook Pages (this file)
3. Threads (`s3-meta-2.md`)
4. WhatsApp Business Platform (`s3-meta-2.md`)
5. Advertising API, "Marketing API" (`s3-meta-3.md`)
6. Not found (`s3-meta-3.md`)
7. Contradictions between sources (`s3-meta-3.md`)

## 1. Instagram professional accounts

1. Linking. Verified, DOC/instagram-platform/overview, 2026-12-06.
   - Three setups: Unified Login (page says "recommended for new
     integrations"), Instagram Login, Facebook Login.
   - Users sign in on Meta's own window; the app gets an
     authorisation code (valid one hour), a short-lived token (one
     hour), then a long-lived token (60 days, refreshable).
   - Refresh needs a token at least 24 hours old and not expired
     (DOC/instagram-platform/instagram-api-with-instagram-login/
     business-login, 2026-12-06).
   - Permissions (Instagram Login): `instagram_business_basic`,
     `_content_publish`, `_manage_comments`, `_manage_messages`.
     (Facebook Login): `instagram_basic`, `instagram_content_publish`,
     `instagram_manage_comments`, `instagram_manage_insights`,
     `instagram_manage_messages`, `pages_show_list`.
   - Unified Login needs a business portfolio; no Facebook Page.
     Facebook Login needs the account linked to a Page, and the user
     must hold the matching Page task (content, messages, etc).
   - Unified Login uses a "Business Integration System User" token.
     Not found: its stated lifetime on these pages.
   - An app can use Facebook Login or Instagram Login, not both
     (DOC/instagram-platform/app-review, 2026-12-06).
2. Publishing. Verified, DOC/instagram-platform/content-publishing,
   2026-12-06 (page "Updated: Oct 20, 2026").
   - Single image (JPEG only), video, reels, stories (`STORIES` media
     type), carousel of up to 20 images/videos. Trial reels exist.
   - Media must sit on a public URL; resumable video upload exists
     for Facebook Login for Business setups.
   - Not supported: shopping tags, filters. Text-only posts: not
     found (every type listed needs media).
   - Limit: "100 API-published posts within a 24-hour moving period",
     carousel counts once. The same page also says "50 published
     posts within a 24-hour period" under carousels (see section 6).
   - A Page needing Page Publishing Authorisation blocks publishing
     until completed. The page does not say how to detect this.
   - AI disclosure: `is_ai_generated=true` on the container.
   - Paid-partnership label: `is_paid_partnership`, up to 2 sponsors,
     Facebook Login setup only.
3. Paid promotion. See section 5 for the ads API. Instagram pages:
   Facebook Login permissions include `ads_management`, `ads_read`
   when the user's Page role comes through Business Manager (content
   publishing page). Partnership ads are listed "Supported" for
   Unified Login and Facebook Login, not Instagram Login (overview).
4. Reading results. Verified, DOC/instagram-platform/insights.
   - Media and account insights: reach, views, likes, comments and
     more; per-media and per-account endpoints.
   - Account ("user") metrics kept up to 90 days. Some metrics are
     unavailable under 100 followers. Insights for one user at a
     time. Live video only while broadcasting.
   - Freshness: not found.
5. Conversations.
   - Comments: read, reply, delete, hide, disable on own media;
     webhooks `comments`, `live_comments`; Meta "strongly recommends
     webhooks" to avoid rate limits
     (DOC/instagram-platform/comment-moderation, verified).
   - Messages: an app may message a user only after that user
     messaged first. The standard window is "24 hours" for most
     actions; a Human Agent tag gives 7 days
     (DOC/instagram-platform/instagram-api-with-instagram-login/
     messaging-api, verified). Private replies to comments exist
     (needs the messages permission).
   - Replies by a third-party app move the chat to the General inbox
     folder (overview).
6. Approval. Verified, DOC/instagram-platform/overview and
   DOC/instagram-platform/app-review, 2026-12-06.
   - Standard Access: default; only people with a role on the app,
     or a business you own. No App Review.
   - Advanced Access: needed to serve accounts you do not own;
     "requires App Review and Business Verification".
   - App Review table lists "Tech Provider serving multiple
     businesses" as Advanced Access, review "Required".
   - Business Verification is done in Business Manager by an Admin
     (DOC/development/release/business-verification). Evidence
     needed and time taken: not found on that page.
   - Review limits: 3 submissions open at once, 15 in 30 days per
     developer (DOC/resp-plat-initiatives/individual-processes/
     app-review). Review duration and fee: not found.
7. Rules for automation. Verified, overview page.
   - Binding: Platform Terms, Developer Policies, Community
     Standards, "Automated chats on Instagram".
   - Automated chats must disclose a bot "when required by
     applicable law"; California and German users singled out.
     Disclosure is "best practice" otherwise.
   - Rate limits use Instagram Business Use Case limiting.
   - What removes access: not found on these pages.
8. UAE availability: not found on the Instagram pages.

## 2. Facebook Pages

1. Linking. Verified, DOC/pages-api/overview and
   DOC/pages-api/posts, 2026-12-06.
   - Facebook Login; the user must hold tasks on the Page
     (create content, manage, moderate). App exchanges the code for
     a user token, then asks for a Page access token.
   - Permissions: `pages_manage_posts`, `pages_manage_engagement`,
     `pages_read_engagement`, `pages_read_user_engagement`,
     `pages_show_list`, `pages_messaging`, `publish_video`.
   - Token lifetime for Page tokens: not found on these pages.
2. Publishing. Verified, DOC/pages-api/posts, and
   DOC/video-api/guides/publishing.
   - `POST /{page-id}/feed`: text, with a link; can be unpublished
     and scheduled. Schedule time must be "between 10 minutes and
     30 days" after the request.
   - Video and reels: Video API (file upload by size, resumable).
   - Photo and story publishing, daily limits: not found (the
     photos page returned no readable text).
3. Paid promotion: boost-post page unreadable; see section 5.
4. Reading results. Verified, DOC/pages-api/platforminsights/page.
   - Page insights by day, week, 28 days (reach, impressions...).
   - Stored 2 years for public Pages; 5 days if unpublished.
   - Warning: "By June 15, 2026" a number of Page Insights metrics
     are deprecated for all versions; the page links a list.
   - Freshness: not found.
5. Conversations. Comments: read, create, moderate with
   `pages_manage_engagement` (pages overview, verified). Messenger
   inbox rules and windows: not found (Messenger pages returned no
   readable text). Webhooks for Pages exist (DOC/pages-api/
   webhooks-for-pages).
6. Approval. Same as section 1 item 6 in principle (Advanced Access,
   App Review, Business Verification); a Pages-specific page was not
   readable. Mark: not found for Pages-only evidence and timings.
7. Rules for automation. Platform Terms and Developer Policies
   apply (linked from the Instagram overview, verified). Automated
   messaging disclosure text above applies to Messenger too, as that
   page cites the Messenger Platform; Pages-specific rules: not
   found.
8. UAE availability: not found.
