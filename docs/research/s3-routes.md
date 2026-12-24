# Scout: routes (unified social APIs and token handling)

Since ruled: the product publishes through Zernio only (4ws). The other
schedulers here are not used and no plan here is to be bought.

Read on 2026-12-06 through a page-reading tool. Facts are `verified`
(page named, read that date), `reported`, or `not found`. No
recommendation is made. Vendor pages are self-description.

## Contents

1. Ayrshare
2. Zernio (formerly Late)
3. bundle.social
4. Post for Me
5. Buffer API
6. Token custody and deletion rules of the platforms
7. Not found
8. Contradictions between sources

Not included: Blotato, Metricool, Publer, Hootsuite and others; their
developer pages were not read in this pass (see section 7).

## 1. Ayrshare

Sources: ayrshare.com/pricing/, ayrshare.com/docs/apis/overview,
ayrshare.com/docs/multiple-users/business-plan-overview,
ayrshare.com/docs/apis/ads/overview, ayrshare.com/terms/.

- Coverage (verified): 14 networks: Bluesky, Facebook, Google
  Business Profile, Instagram, LinkedIn, Pinterest, Reddit, Snapchat,
  Telegram, Threads, TikTok, WhatsApp, X, YouTube. Posting,
  scheduling, analytics, comments, reviews, direct messages
  (Facebook, Instagram, X), webhooks, post history including posts
  made outside Ayrshare.
- Pricing (verified): billed per "social profile" (one customer or
  brand, any number of networks). Premium $149/month, 1 profile.
  Launch $299/month, up to 10 profiles, 28-day free trial. Business
  $599/month with 30 profiles, then $8.99 (31-100), $3.49 (101-500),
  $2.49 (500+) per profile per month; annual rates lower. Enterprise
  custom, from 300 profiles. Unlimited posts and API calls on every
  plan. Max Pack add-on $300/month. Billing uses the peak daily
  count of profiles in the month (terms, "Fee Calculation").
- Inside a product sold to others (verified): Launch and above are
  described as for "SaaS platforms and agencies"; the customer
  connects accounts through a white-label connect page opened by a
  JWT URL; the customer never sees Ayrshare's dashboard. Full custom
  CSS, favicon, title and footer need Max Pack. Premium is
  single-user. Terms bar "commercially exploiting the site" (the
  terms' "Access to the Site" section); how that interacts with the
  resale use is not stated on the pages read.
- Per-profile limits (verified): Launch 10 profiles, up to about 130
  accounts; Business up to 390 or 420 (two figures, see section 8).
- Data location: not found (see section 7).
- Paid promotion (verified): Ads API on Launch, Business and
  Enterprise at no extra charge. Boost a post on Facebook,
  Instagram, TikTok (Spark Ad), Snapchat, Reddit; Google Search and
  Performance Max campaigns can be created and edited. Ad spend and
  insights readable; audiences manageable. The ad account must have
  a payment method attached at Meta. Meta ads need Pages linked
  after 1 April 2025.
- X: since 31 March 2026 the customer of Ayrshare must supply their
  own X OAuth 1.0a key pair (verified, API overview).
- Terms (verified): Delaware law; Ayrshare disclaims platform bans,
  rate limits and API changes; the customer indemnifies for end-user
  content.

## 2. Zernio (formerly Late; getlate.dev redirects to zernio.com)

Sources: zernio.com/pricing, zernio.com/tos (updated 2026-11-07),
zernio.com/dpa, zernio.com/subprocessors.

- Coverage (verified): X, Instagram, TikTok, LinkedIn, Facebook,
  YouTube, Threads, Reddit, Pinterest, Bluesky, Google Business
  Profile, Telegram, WhatsApp, Snapchat (DPA list); also blogs,
  SMS, calls. Posting, analytics, inbox (comments, DMs, reviews),
  webhooks, ads.
- Pricing (verified): per connected social account per month: first
  2 free, $6 (3-10), $3 (11-100), $1 (101+). No plans or seats.
  Inbox: first 10,000 sent messages a month free, then $1 per
  10,000. Managed ads: first 500 free, then metered per active ad
  (rate table not read). X usage passed through at cost. New Meta
  and Google Ads connections free until 31 December (page text).
  Enterprise custom past 2,000 accounts.
- Inside a product sold to others: not found. The terms and pricing
  pages say nothing on white-label or resale; rate limits "based on
  your subscription plan" (terms s.3).
- Data (verified): Zernio is processor under a DPA (Spanish law).
  Account identifiers and OAuth access tokens are named in the
  data categories. Database: London, UK (AWS eu-west-2); media in
  Western Europe; other subprocessors "not pinned to one region",
  with EU-US Data Privacy Framework or standard clauses. Deletion
  within 10 business days of service end; backups 30 days, logs 90.
  Encryption in transit and at rest stated.
- Paid promotion (verified): "Boost posts, create campaigns".
  Budget limits and spend reads not read.
- Terms (verified): may suspend "for any reason"; non-refundable
  fees; users agree to the YouTube Terms.

## 3. bundle.social

Sources: bundle.social/pricing, bundle.social/terms.

- Coverage: reported by a search result as 15 platforms; the pricing
  page names Instagram, Facebook, TikTok, X, Google Business
  Profile. DMs and reply automations on Instagram, Facebook
  Messenger and TikTok comments (verified, pricing FAQ).
- Pricing (verified): per organisation: Free $0 (20 posts, 3
  accounts per platform, no analytics); Pro $100 (10,000 posts,
  unlimited accounts, 14-day trial); Business $400 (100,000
  posts); Enterprise custom. Sent DMs 200 or 1,000 per account per
  month. X billed at X's own rates from prepaid credit.
- White-label (verified): Enterprise plans mention "white-label
  setup" and custom SLAs; the terms page names no resale clause.
- Data: messages and automation logs kept 30 days (verified,
  pricing FAQ). Server location: not found. Poland law; EU Digital
  Services Act clauses. States it does not train third-party AI
  models on customer or OAuth data (terms).
- Paid promotion: not found on the two pages read.
- Terms (verified): may rotate or revoke tokens and suspend; the
  customer is responsible for each platform's rules and ad policy.

## 4. Post for Me

Sources: postforme.dev/pricing, postforme.dev/terms.

- Coverage (reported, search result): TikTok, Instagram, Facebook,
  X, YouTube, LinkedIn, Threads, Pinterest, Bluesky.
- Pricing (verified): from $10/month for up to 1,000 successful
  posts; unlimited accounts, projects and team members; larger tiers
  by post volume; "contact us" above.
- Credentials (verified): the plan lists both "bring your own social
  media developer credentials" and "use our credentials".
- Analytics and feeds: verified as included. Paid promotion: not
  found. White-label terms and data location: not found. Delaware
  law (terms).

## 5. Buffer API

Source: developers.buffer.com (getting-started guide).

- Verified: GraphQL; a Bearer API key acts "against your own Buffer
  account". Operations listed: create, delete and retrieve posts,
  ideas, account, organisation and channel reads.
- Use inside a product sold to others: the guide describes access
  to the key holder's own account only; terms for building a product
  for other businesses: not found. Pricing of API: not found.
  Analytics, ads, inbox through the API: not found.

## 6. Token custody and deletion rules of the platforms

Dates read: 2026-12-06.

- Meta (developers.facebook.com/terms/): "Platform Data" includes
  access tokens and app secrets. Terms require administrative,
  physical and technical safeguards; token and ID sharing barred
  except to a service provider that helps run the app; delete
  Platform Data promptly on a user's request or when the user or, for
  tech providers, the client has no account; no collection of login
  credentials. Verified.
- Meta tokens (docs/facebook-login/guides/access-tokens/get-long-
  lived): short-lived tokens last hours; long-lived user tokens
  about 60 days; long-lived Page tokens from a long-lived user
  token have no expiry date but can be invalidated; exchange must be
  server-side (the app secret is used); an expired token cannot be
  exchanged. Verified.
- Meta deletion (docs/development/create-an-app/app-dashboard/
  data-deletion-callback): apps must tell users how to request
  deletion; an HTTPS callback returns a status URL and
  confirmation code; a 21-day alert lists IDs to delete. Verified.
- Google (developers.google.com/terms/api-services-user-data-
  policy): data secure in transit and at rest; restricted scopes
  may require an annual third-party security assessment. Refresh
  tokens "can expire" for user or policy reasons (OAuth page).
  Verified; exact expiry rules not read.
- TikTok (developers.tiktok.com/doc/oauth-user-access-token-
  management): access token 2 hours, refresh token 180 days; the
  refresh response returns a new refresh token that must replace the
  stored one; call from the server; store access token, refresh
  token, open_id, scope and expiry times on the server; revoke on
  disconnect. Verified.
- LinkedIn (learn.microsoft.com, programmatic refresh tokens):
  access token 60 days, refresh token 365 days, only for approved
  Marketing Developer Platform partners; refresh does not extend the
  365 days; LinkedIn may revoke at any time. Verified.
- X (docs.x.com/developer-terms/agreement-and-policy): no storing X
  passwords or asking for credentials; stored X content must be
  deleted or changed within 24 hours of a request or deletion on X;
  content got with one person's token may not be shown to others.
  Verified.
- Snapchat, YouTube-specific, Threads, WhatsApp token rules: not
  read.

## 7. Not found

- Ayrshare: data location; a security page (404); the resale
  reading of the terms.
- Zernio: white-label or resale terms; ads rate table; budget
  controls through the API.
- bundle.social: data location; ads; its full platform list from
  its own page.
- Post for Me: ads, white-label, data location, a docs page (404).
- Buffer: API pricing and terms for third-party products.
- Services not read: Blotato, Metricool, Publer, Hootsuite,
  Sprout and others.
- Google refresh token expiry rules; Snapchat, Threads, WhatsApp
  token rules.
- Pages that failed: ayrshare.com/terms-of-service/, /security/,
  the white-label connect page doc, docs.bundle.social pages,
  zernio.com/docs/ads, postforme.dev/docs/, Buffer rate-limit page
  (all 404). The first search tool ran out of credit; a second
  reading tool was used.

## 8. Contradictions between sources

- Ayrshare Business account ceiling: pricing page text says "up to
  420 accounts" in the plan card and "up to 390" in the comparison
  table; Launch says 140 in the card and 130 in the table.
- Ayrshare overview says its ads support Facebook only ("create
  Facebook ads"), while the ads page lists Facebook, Instagram,
  Google, TikTok, Snapchat and Reddit.
- Ayrshare Business is described as from 10 or 30 profiles
  (pricing FAQ) and as 30 included (plan card).
- Zernio's pricing page, fetched under the old getlate.dev address,
  is the same business; the old page omitted the "free until 31
  December" ads line.
