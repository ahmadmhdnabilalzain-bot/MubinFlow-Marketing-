# App: connecting client accounts (research, 13 Dec 2026)

For the app build after the exams. Owner rules: LEDGER 4gl, 4gm, 4gn.

## Route

1. First choice: a connect service that already holds the platforms'
   approvals, so the client presses Connect, approves on the
   platform's page, and the agency acts through the service's API.
2. Fallback: the agency's own Meta app (Facebook Login for Business),
   which needs Business Verification, Tech Provider verification and
   App Review for full access to the permissions below.

## Candidates found

- **Zernio** (formerly Late): posting, scheduling, insights, comments
  on Instagram, Facebook, TikTok, YouTube, LinkedIn and Google
  Business; a Meta Ads API that boosts posts and builds campaigns
  (objective, audience, budget, dates) on the client's own ad
  account, and reads results. Connect is one redirect per platform
  per client; organic and ads are separate connects. Priced per
  connected account and per active ad, no share of ad spend.
- **Ayrshare** (Business plan, profile keys): posting across many
  networks; ads limited to boosting existing posts. Priced per month
  for a block of client profiles.
- **bundle.social**: posting and comments; ads API not yet released.

## Test before relying on one

- What the client sees on Meta's consent screen (whose name).
- Campaign creation end to end: objective, WhatsApp click-to-chat
  destination, end date, results read back.
- What happens to every client if the service loses its approval.

## Client side for campaigns

- A Meta business portfolio, a Page, and a payment method on the
  client's own ad account.

## Own Meta app permissions (fallback)

`pages_manage_posts`, `pages_read_engagement`,
`instagram_content_publish`, `instagram_manage_comments`,
`instagram_manage_insights`, `ads_read`, `ads_management`,
`business_management`.
