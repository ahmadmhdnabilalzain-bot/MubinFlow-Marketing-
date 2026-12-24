# Set-up: TikTok, Snapchat, LinkedIn, app stores

Verified: 2026-12-13. Read when a client buys paid media outside
Google and Meta, or has an app. Campaign builds sit in the
ppc-specialist playbooks (`tiktok-campaign-build`,
`snapchat-campaign-build`, `linkedin`); this file holds the account,
tag and role side. Access rules:
[platform access models](platform-access-models.md).

Map: choosing a platform first (1); TikTok (2); Snapchat (3);
LinkedIn (4); Apple (5); Google Play (6); fails (7).

## 1. Choose before you set up

Set up only what the plan buys. An unused account is a security and
billing surface with no return. Rule of thumb [judgment]:
- TikTok: product or place that sells to under-35s, video exists or
  can be made, budget at least AED 10,000 a month for the test.
- Snapchat: strong with 18 to 34 in the UAE; fits retail,
  food, entertainment, app installs. It does not fit B2B.
- LinkedIn: business buyers, high deal values; the cost per click is
  the highest of the four, so it fits only deals worth more than
  about AED 20,000.
- Apple and Google Play consoles: only for a client with an app.
The plan names the platform and the reason; set-up follows the plan.

## 2. TikTok

- Business Center: the client's owner creates it (business-
  center.tiktok.com) in the licence name; ad accounts, pixels and
  Pages sit inside it [unverified]. The client presses Connect; only where no
  button exists do they add us with the smallest role to named assets,
  removed when the order ends.
- Ad account: set currency and time zone at creation; both fixed.
- Pixel and Events API: Pixel or Events API set-up is a prerequisite
  for the Web Conversions objective; TikTok recommends the Pixel and
  the Events API together with event deduplication [S5613]. Install
  the Pixel through Tag Manager or the store plugin; check events in
  Events Manager before a campaign exists.
- Identity: the brand's TikTok account (for Spark Ads) connected to
  the Center; authorisation codes for creator posts are time-limited
  and held in the creator's own app [judgment].
Choosing: the store plugin fits Shopify-type shops. Tag Manager fits
a custom site. Events API as well fits any account whose optimisation
event is a lead or sale, because browser loss is greatest there.
Depart: a brand-awareness-only test needs no pixel work; still install
it for retargeting later.
Trap: ad account made inside a personal ads account rather than the
Center; assets then cannot be moved.

## 3. Snapchat

- Business Manager (business.snapchat.com): the client owner creates
  the organisation, ad account and a Public Profile; the client presses
  Connect, else adds us with the smallest role, removed at the end
  [unverified].
- Public Profile: required for most ad formats; verify the brand name
  before the first creative.
- Pixel and Conversions API: the same unique identifier must travel on
  the pixel event and the server event for the same Pixel ID; the id is
  per conversion, not per session or visit, and an order or
  transaction number is the usual choice [S5614]. A template token left
  unreplaced (an order placeholder) or the words null or NA are the
  common mistakes: the events then look unique and are counted twice
  [S5614].
- Snap Pixel through Tag Manager for custom sites; the partner plugin
  for shops.
Choosing: the app fits a client whose goal is app install (use the
mobile measurement partner's integration). The web pixel fits leads
and shop sales. A client with no website and a WhatsApp number runs
click to chat with a placed destination and a mapped event [judgment].
Trap: audience under 1,000 matched users after upload gives nothing:
check the minimum before promising a lookalike [unverified].

## 4. LinkedIn

- Role names and what each can do, as LinkedIn's help page spells
  them today: the platform-specs pack,
  [LinkedIn](../../platform-specs/organic/linkedin.md), section "Page
  admin roles". Where the list below differs, that file governs.
- Page roles to request, exact [S37809]: super admin (everything,
  including manage admins and edit Page; stays with the client);
  content admin (post, boost, post jobs, events, messages, analytics;
  no admin management or Page edit); analyst (view and export
  analytics only). The client presses Connect; only where it cannot do the
  task, the smallest of these roles, removed when the order ends.
- Paid media roles, added on the Manage admins screen, Paid media
  admins tab [S37810][S37811]: Sponsored Content poster admin (create
  and edit Sponsored Content, sponsor Page posts in Campaign Manager,
  create direct sponsored content that does not show on the Page);
  Lead Gen Forms manager (download leads in Campaign Manager);
  Landing Pages admin (landing pages and their leads in Recruiter).
  They can be given without a Campaign Manager ad account.
- Campaign Manager account created by the client owner for the
  company Page. Sponsored Content ads can only be made on behalf of a
  Page through a Campaign Manager ad account [S37809].
- Adding someone: the super admin does it (Settings, Manage admins);
  the person must be a 1st, 2nd or 3rd-degree connection and follow
  the Page, with a verified account [S37811][S37812]. When it fails:
  pending requests unanswered, an unverified account, the Page's
  admin limit (it varies by Page and counts all roles), or the daily
  limit (wait 24 hours) [S37812]. A super admin of the parent Page
  is not made admin of a Showcase Page automatically [S37811].
- Insight Tag: Measure, Signals manager, Insight Tag, then the
  install route: copy, send to a developer or tag manager [S5609]. Use
  straight quotes when pasting, place it once in the global footer
  [S5609]. A source status of Unverified clears within up to 24 hours
  of a visit to a page that carries the tag [S5609].
- Keep the tag off pages that collect sensitive data such as specific
  health or finance services for consumers [S5609]; confirm with the
  client's counsel. A clinic's booking page is the example to avoid.
- Conversions: set up in Campaign Manager and fire from the tag by URL
  or event; the server route is the Conversions API (see
  performance-lead `conversion-setup-by-platform`).
Choosing: Insight Tag through Tag Manager fits an agency that audits;
the direct tag fits a one-page site. Lead Gen Forms fit B2B offers that
need two fields; a landing page fits offers that need a long form or
a calculator.

## 5. Apple: Developer account and App Store Connect

- The client enrols as an organisation with a D-U-N-S number; the
  account holder is the client's legal signatory, not the agency
  [unverified]. Enrolment as an organisation takes days; start early.
- Roles (App Store Connect, Users and Access): Account Holder, Admin,
  App Manager, Developer, Marketing, Customer Support, Finance
  [unverified]. Give the agency Marketing or App Manager for the app
  only; Finance and Admin stay with the client.
- Ad tracking: SKAdNetwork and App Tracking Transparency shape what
  install data returns; the mobile measurement partner is set up
  before the first campaign.
Trap: a developer's personal account holding the app. Ask for an app
transfer to the company account before any launch work.

## 6. Google Play Console

- The client creates the developer account in the company name; the
  owner or an admin invites users, can grant account-level or
  app-level permissions, can group them, and can give access an expiry
  date [S5608]. The agency gets app-level permissions with an expiry
  date matched to the project term [S5608].
- Only the account owner links a payments profile for paid apps
  [S5608].
- Without an expiry date a user keeps access indefinitely [S5608].
Choosing: permission groups fit an agency with several named staff on
one app; a single user entry fits one named person. Account-level rights
are for the client only.

## 7. What fails in practice

- Business Center, Business Manager or Campaign Manager created by a
  freelancer: ownership transfer is the first job, before any spend.
- A pixel installed twice (plugin plus Tag Manager): events double.
- A dead number for the verification code, or a code to an inbox the
  former agency still holds.
- Currency or time zone fixed wrongly at creation: a new account is
  the only fix; say so before spend, not after.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
