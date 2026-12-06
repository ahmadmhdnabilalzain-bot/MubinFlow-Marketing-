# Stage 3 scout: advertising billing (part 2 of 2)

Same tags and URL prefixes as s3-billing.md. Read 2026-12-06.
Prefixes: LI, LH, TH, SN, XA as in part 1.

## 4. LinkedIn (Marketing API)

1. Payment method. Verified (human help page), LH billing/answer/
   a420872 (read): "Only the ad account billing admin can add or
   update credit card information", on the ad account's Billing page
   in Campaign Manager; card must be re-added after a billing admin
   change; monthly-invoicing accounts use the Ads Billing Center in
   Business Manager. Reported (search results): no payment-method
   endpoint appears in the Marketing API pages. LI create-and-
   manage-accounts lists roles incl. ACCOUNT_BILLING_ADMIN, which
   the API can assign (Ad Account Users); only one such role per
   account is reported.
2. Read validity and restriction. Verified, LI create-and-manage-
   accounts: ad account `servingStatuses` is RUNNABLE or reasons
   STOPPED, BILLING_HOLD, ACCOUNT_TOTAL_BUDGET_HOLD,
   ACCOUNT_END_DATE_HOLD, RESTRICTED_HOLD, INTERNAL_HOLD; `status`
   ACTIVE, CANCELED, DRAFT, PENDING_DELETION, REMOVED. Card
   validity as such: not found. LH billing/answer/a420872: an
   account goes on hold after a failed charge.
3. Invoices. Verified for the screen only, LH learning/answer/
   a418837: billing admin or account manager can download card
   receipts from the Billing page, 24 to 48 hours after a charge.
   API access to invoices or receipts: not found.
4. Budget objects. Verified, LI create-and-manage-campaigns:
   campaign `dailyBudget` or `totalBudget` (one required), campaign
   group total budget (status CAMPAIGN_GROUP_TOTAL_BUDGET_HOLD),
   account total budget (ACCOUNT_TOTAL_BUDGET_HOLD in the status
   list); pacing LIFETIME or ACCELERATED. Whether an app sets the
   account-level total budget: not found.
5. Smallest budget. not found: LI campaign page (grep for minimum
   returned nothing); no dirham figure.
6. Boosting an organic post. Verified in part: Sponsored Content
   campaigns "provide the option to browse existing content to
   select"; Direct Sponsored Content (not shown on the Page) is
   created by users with DIRECT_SPONSORED_CONTENT_POSTER or
   ADMINISTRATOR roles (LI create-and-manage-campaigns). The call
   that sponsors an existing Page post: not found.
7. Creating accounts. Verified, LI create-and-manage-accounts:
   "LinkedIn Ad Accounts can be created via the LinkedIn API"
   (body: currency, reference organisation, name, type);
   ENTERPRISE type cannot be created through the API; test
   accounts need no card, one test account per developer app;
   only the billing admin can delete accounts; an account holds at
   most 5,000 campaigns and 15,000 creatives. Reported: no new
   accounts through the API in the Development Tier
   (https://learn.microsoft.com/de-ch/linkedin/marketing/
   getting-started). A limit on accounts per member: not found.

## 5. Snapchat (Marketing API)

1. Payment method. Verified, SN funding-sources: "Funding sources
   using credit cards and PayPal can be set up using Business
   Manager"; other types (line of credit, coupon) are created by the
   Partner Manager team. The API reads and lists funding sources;
   no create-card call exists on the page.
2. Read validity and restriction. Verified, same page: fields type
   (LINE_OF_CREDIT, CREDIT_CARD, COUPON, PAYPAL), status (ACTIVE,
   REDEEMED, SPENT, EXPIRED, DELETED), card brand, last four digits,
   expiry month and year, `daily_spend_limit_micro` for cards,
   available credit. Ad account `delivery_status` is read-only
   (SN ad-accounts). Account suspension reasons: the create page
   warns that missing flags "may cause the Ad Account to be
   suspended".
3. Invoices. Verified, SN invoices: "Invoices can only be created
   by Snap"; fetched per ad account by members in certain roles;
   fields invoice_id, amount_cent, currency (AUD, CAD, EUR, GBP,
   USD, SEK, DKK, NOK), due date. Billing centres page also exists
   (SN billing-centers; not read in detail).
4. Budget objects. Verified. Ad account `lifetime_spend_cap_micro`
   (required when billing type is IO). Campaign: `daily_budget_
   micro`, `lifetime_spend_cap_micro` (raise or remove; lowering
   only to 1.1 times spend so far; SN campaigns). Ad squad:
   `daily_budget_micro` or `lifetime_budget_micro`, with minimum
   spend constraints (SN ad-squads). An app may set campaign and
   ad squad values; ad account cap is a field of the ad account
   create and update calls (SN ad-accounts).
5. Smallest budget. Verified, SN ad-squads: daily budget "Minimum
   value 5000000 across all supported currencies" (5 currency
   units in micro-currency). Funding source currencies listed:
   USD, CAD, GBP, AUD, EUR. AED: not found on these pages.
6. Boosting an organic post. Round 1 verified that the Public
   Profile API states promoting posted items with paid media as a
   purpose (s3-others-3.md). The promotion call itself: not found.
7. Creating accounts. Verified, SN ad-accounts: create an ad
   account in an organisation with funding source IDs; agencies set
   `agency_representing_client`; for France a client-paying-invoices
   flag and client details are required; housing, credit and
   employment advertising needs `restricted_delivery_signals`.
   A count limit: not found.

## 6. X (Ads API v12)

1. Payment method. Verified, XA campaign-management/reference.md
   (read in full): funding instruments can be listed (GET
   `accounts/:id/funding_instruments`, example "Visa ending in
   0650", type CREDIT_CARD); the create call is "SANDBOX ONLY" with
   no cost. Reported (search summary of an X developer page):
   funding instruments are set up by the advertiser's account
   manager at X (credit lines) or on ads.x.com (cards).
2. Read validity and restriction. Verified, same page: funding
   instrument fields `able_to_fund`, `reasons_not_able_to_fund`,
   `entity_status`, `credit_limit_local_micro`, `credit_remaining_
   local_micro`, `funded_amount_local_micro`, `deleted`. Account
   restriction status: not found.
3. Invoices. not found: no invoice endpoint in the reference page
   or its index (XA campaign-management.md).
4. Budget objects. Verified, same page: campaign
   `daily_budget_amount_local_micro` (required for most funding
   instrument types; must not exceed the total) and
   `total_budget_amount_local_micro`, both settable by an app;
   `budget_optimization` CAMPAIGN or LINE_ITEM. Account-level
   spending limit: not found.
5. Smallest budget. not found for budgets. Verified: the bidding
   rules endpoint returns minimum cost-per-engagement bids (example
   `minimum_cpe_bid_local_micro` 10000). Currency list verified,
   XA fundamentals/currency.md: includes AED.
6. Boosting an organic post. Verified in part, same page: promoted
   Tweets attach a Tweet to a line item (`promoted_tweets`); a
   `TWEET_COMPOSER` permission allows nullcasted ("Promoted-only")
   Tweets. A call that "boosts" an existing organic Post as such:
   not found by that name.
7. Creating accounts. Verified, same page: `POST accounts` is
   "SANDBOX ONLY"; a limit of 200 active campaigns per account,
   raisable to 8,000 on the advertiser's request. Creation of
   production accounts by an app: not found.

## 7. Not found

- Meta: Meta's own page stating cards are added only by the
  business; invoice edge fields; dirham minimum; Page-post boost
  eligibility rules; the boost-posts guide page.
- TikTok: official API pages (portal renders by script); account
  status values; ad-group budget rules; official minimum; Spark
  Ads endpoint name; invoice API; account creation by apps.
- Google Ads: card payments through the API; minimum for non-Demand
  Gen budgets; dirham figure; account count limit; boosting.
- LinkedIn: invoice API; minimum budget; sponsoring an existing
  Page post call; account count limit.
- Snapchat: AED support; promotion call; account count limit.
- X: invoices; spending limit; minimums; production account
  creation.
- Pages that refused or did not render: Meta Business Help
  Center; TikTok API portal; TikTok add-payment help article;
  Firecrawl scrape (out of credits again).

## 8. Contradictions between sources

- TikTok Spark Ads code periods: 7/30/60/180/365 days in one
  source, 7/30/60/365 days in TikTok's help text (both reported).
- Google Ads: the billing overview page says billing management
  needs monthly invoicing, while the round 1 note (s3-others-1.md)
  says the business's own account is charged; they describe
  different account types and do not conflict, but the pages do not
  say how card-paying accounts are handled through the API.
