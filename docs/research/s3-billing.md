# Stage 3 scout: advertising billing, budgets, boosting

Read 2026-12-06. No recommendation is made. Tags: `verified` (page
read, URL given), `reported` (secondary source, e.g. a search result
summary), `not found: <where looked>`. Prefixes used for URLs:

- GA = https://developers.google.com/google-ads/api/docs/
- GR = https://developers.google.com/google-ads/api/reference/rpc/v26/
- MD = https://developers.facebook.com/documentation/ads-commerce/
- SN = https://developers.snap.com/api/marketing-api/Ads-API/
- XA = https://docs.x.com/x-ads-api/
- LI = https://learn.microsoft.com/en-us/linkedin/marketing/
  integrations/ads/account-structure/
- LH = https://www.linkedin.com/help/
- TH = https://ads.tiktok.com/help/article/

Each section answers, in order: 1 payment method; 2 read payment
validity and restriction; 3 invoices; 4 budget objects; 5 smallest
budget; 6 boosting an organic post; 7 creating accounts for others.

## Contents (sections 4 to 8 are in s3-billing-2.md)

1. Meta
2. TikTok
3. Google Ads
4. LinkedIn
5. Snapchat
6. X
7. Not found
8. Contradictions between sources

## 1. Meta (Marketing API)

1. Payment method. Verified, MD marketing-api/reference/ad-account
   (page was served in full as text). The Updating table (POST
   `/act_{id}`) lists name, spend_cap, spend_cap_action, business
   and agency fields and DSA payor fields; no payment-method or
   `funding_source` parameter was seen there. At creation, a
   `funding_id` (ID of a payment method) may be passed; with none,
   "it will still be possible to create ads but these ads will get
   no delivery". Error 23007 text: a card cannot be made primary
   when the account is billed after delivery. An endpoint that adds
   a new card: not found. Meta's own help page that says only the
   business adds cards: not found (help pages did not render; the
   page https://www.facebook.com/business/help/2102014773232997
   returned "Page Not Found"). Reported (search summaries of
   third-party guides, not Meta): cards are added in Payment
   Settings in Ads Manager or Business Settings > Payments, needing
   admin or finance editor rights.
2. Read validity and restriction. Verified, same page. Ad account
   fields: `account_status` (1 ACTIVE, 2 DISABLED, 3 UNSETTLED,
   7 PENDING_RISK_REVIEW, 8 PENDING_SETTLEMENT, 9 IN_GRACE_PERIOD,
   100 PENDING_CLOSURE, 101 CLOSED); `disable_reason` (includes
   3 RISK_PAYMENT, 1 ADS_INTEGRITY_POLICY); `funding_source` (ID,
   "Not available if the account is disabled"); `funding_source_
   details` (type incl. INVOICE and PAYPAL_BILLING_AGREEMENT,
   display string); `expired_funding_source_details`;
   `is_prepay_account`; `is_in_3ds_authorization_enabled_market`.
3. Invoices. Verified in part, same page: the ad account page
   lists a "Business Invoices" edge and the business node carries
   invoice parameters (`invoice`, `invoice_group_id`,
   `invoicing_emails`). Field list and permissions of the invoice
   edge: not read.
4. Budget objects. Verified. Ad set: `daily_budget`,
   `lifetime_budget` (account currency); minimum spend targets
   `daily_min_spend_target`, `lifetime_min_spend_target`
   (MD marketing-api/reference/ad-campaign). Account level:
   `spend_cap` (0 = none; "all delivery stops" at the cap; applies
   to spend after it is set), `spend_cap_action` reset or delete;
   app may update it by POST to `/act_{id}`. Campaign-level
   `min_campaign_group_spend_cap` is a read field on the account.
5. Smallest budget. Verified, ad-campaign page ("Bid/Budget
   Validations", values in US dollars, "can change"): lowest cost
   without cap: impressions $0.50 a day, clicks/likes/video views
   $2.50, low-frequency actions $40. With bid cap: at least the
   bid for impressions; five times the bid for clicks/actions.
   Non-USD amounts "converted and validated upon time of ad set
   creation". A UAE dirham figure: not found; the 2x-minimum
   country list (Australia ... United States) does not name the
   UAE. Account field `min_daily_budget` is readable per account.
6. Boosting an organic post. Verified.
   - Facebook Page post: create an ad creative with
     `object_story_id=<PAGE_ID>_<POST_ID>` on
     `act_<id>/adcreatives`, then an ad (reported by search
     summary of the Meta creative page; the example in
     MD instagram/ads-api/guides/use-posts-as-ads, "Facebook
     Posts", uses the same call with `instagram_user_id`).
     `is_instagram_eligible` on the post says whether it can be
     used in Instagram ads.
   - Instagram media: IDs from the Instagram Graph API; field
     `boost_eligibility_info` says whether media can be boosted;
     feed photo, video, carousel, reel and active Stories can be
     used; "Media posts containing copyrighted musics or
     interactive elements such as filters can not be boosted"
     (MD instagram/ads-api/guides/use-posts-as-ads, read).
   - Partnership-ad variant: MD marketing-api/ad-creative/
     partnership-ads/ads-creation/boost-existing-fb-post (page
     read; text mostly navigation; "limited availability" is
     reported by search summary).
   - Eligibility of the Page post itself (e.g. promoted-post
     rules): not found.
7. Creating accounts for a business. Verified, ad-account page,
   "Creating": POST `/<BUSINESS_ID>/adaccount` needs name,
   currency, timezone_id, end_advertiser, media_agency, partner;
   `end_advertiser` once set to a Page or app cannot change; `invoice`
   attaches the account to a credit line on file. Limits table:
   "Maximum number of ad accounts per person: 25"; people with
   access per ad account 25; 6,000 ads, ad sets and campaigns
   per regular account. `agency_client_declaration` records the
   agency advertising for a client (needs Business Manager Admin).
   Whether the Marketing API tier lets a third-party app do this
   for other businesses: see s3-meta-3.md section 5, item 6.

## 2. TikTok (Marketing API / Business Center)

1. Payment method. Verified (human help page), TH
   TikTok-billing-options (updated June 2026): three options,
   manual payment (100% advance deposit by bank transfer), automatic
   payment (cards, bank or other methods; "A primary payment method
   must always be on file") and monthly invoicing (eligible
   businesses); one-way moves between them. Add or update steps: the
   linked page https://ads.tiktok.com/resources/help/article/
   add-a-payment-method-for-automatic-payment-in-tiktok-ads-manager
   was not read (the other add-payment URL returned "no longer
   exists"). An API endpoint to add or change a method: not found
   (the API portal pages render by script and returned no text).
2. Read validity and restriction. Reported (search summary of SDK
   listings): `GET /advertiser/info/` (account details) and
   `GET /open_api/v1.3/advertiser/balance/get/` (balances for ad
   accounts under a Business Center where the caller is admin;
   a wrapper says it may also return a budget-change restriction
   and minimum amounts). Status values: not found. TH
   TikTok-billing-options: ads do not deliver beyond the balance.
3. Invoices. Verified in part: prepay invoices for manual payment
   and monthly invoices exist (TH page above). API access to them:
   not found.
4. Budget objects. Verified in part from round 1 (s3-others-2.md:
   campaign daily or total budget). Account-level spending limit
   set by TikTok under monthly invoicing ("TikTok may extend a
   spending limit"; TH page above); whether an app can set it: not
   found. Ad-group budgets: not found on a primary page.
5. Smallest budget. Reported only: one third-party blog states
   campaign daily budgets must exceed $50 and ad-group daily
   budgets $20 (https://www.lilachbullock.com/tiktok-ads-manager/).
   TikTok's own figure and any dirham amount: not found.
6. Boosting an organic post. Reported (search summaries of TikTok
   help results): Spark Ads use an authorisation code the video's
   creator generates in the TikTok app; code periods listed as 7,
   30, 60, 180 or 365 days by one source and 7, 30, 60 or 365 by
   TikTok's help text; a wrong code returns `auth_code_error`;
   bulk entry of up to 20 codes in Ads Manager. Round 1 verified
   that the Organic API supports Spark Ads (s3-others-2.md).
   The endpoint name: not found.
7. Creating accounts for a business. Reported: balance top-ups for
   Business Center accounts are controlled in the Business Center
   (https://ads.tiktok.com/resources/help/article/
   add-to-your-account-balance-in-tiktok-ads-manager). Whether an
   app may create ad accounts and any count limit: not found.

## 3. Google Ads (Google Ads API v26)

1. Payment method. Verified, GA billing/overview: the API manages
   "billing setups" (link between a Payments account and an Ads
   account; "determines who pays"), account budgets and invoices,
   and only when the account is on monthly invoicing ("must be
   configured for monthly invoicing ... in order to manage billing
   setups, account budgets, and invoices"). GA billing/
   billing-setups: a setup can use an existing Payments account or
   create a new one from a Payments profile ID; statuses PENDING,
   APPROVED_HELD, APPROVED, CANCELLED. Adding a card to an account
   through the API: not found (the pages mention no card).
   Help page for cards in the UI, https://support.google.com/
   google-ads/answer/2375375 (title only, from a search; not read).
2. Read validity and restriction. Verified, GR CustomerStatusEnum:
   `Customer.status` ENABLED, CANCELED, SUSPENDED ("May only be
   activated by Google support"), CLOSED. Billing setup status
   readable (above). Whether a card is valid: not found.
3. Invoices. Verified, GA billing/invoice: `InvoiceService.
   ListInvoices` by billing setup, year and month; PDF download;
   needs monthly invoicing; `login-customer-id` must be the paying
   manager; invoices from 1 January 2019 on.
4. Budget objects. Verified. Campaign budget (`CampaignBudget`):
   average daily `amount_micros`, or campaign total
   `total_amount_micros` for Demand Gen, Search, Standard
   Shopping, Performance Max and YouTube campaigns with start and
   end dates (GA campaigns/budgets/overview). Account budget:
   spending limit, start and end, changed only by account budget
   proposals reviewed and approved ("reviewed offline", GA
   billing/account-budgets); types CREATE, UPDATE, END, REMOVE;
   example sets a limit of 0.01 in account currency. An app may
   create both (monthly invoicing accounts only for the second).
5. Smallest budget. Verified in part, GA campaigns/budgets/
   restrictions-errors: Demand Gen needs at least 5 USD a day "or
   the local currency equivalent"; from v26 the
   `currency_constant.demand_gen_info.minimum_budget_per_day_micros`
   field returns it per currency. Other campaign types and a dirham
   figure: not found.
6. Boosting an organic post. Not applicable as a Google feature in
   the pages read; YouTube video promotion exists as campaign
   types (YouTube in the total-budget list above). A call that
   promotes an existing organic post: not found.
7. Creating accounts. Verified, GA account-management/
   create-account: `CustomerService.CreateCustomerClient` under a
   manager account; currency and time zone immutable; warning:
   "available only to advertisers who have spent more than $1,000
   USD and are in good standing"; errors `TOO_MANY_ACCOUNTS`,
   `TOO_MANY_ACCOUNTS_AT_MANAGER`, `MAX_DEPTH_EXCEEDED`,
   `CREATION_DENIED_INELIGIBLE_MCC`. The numeric limit: not found.

Parts 4 to 6 and the closing sections are in s3-billing-2.md.
