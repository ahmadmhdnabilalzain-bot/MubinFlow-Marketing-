# Your steps: letting the product publish and read results

For the owner of the business. Written 2026-12-06 from the
platforms' own pages, read that day. Where a page could not be read
or a figure is only a forum report, this says so.

> **Never send a password, key or token in chat.** Not to the lead,
> not to a worker, not in a note. The product asks for each secret
> through a secure form that stores it where only the product can
> use it. If any page asks you to "copy a secret", do that into the
> form, never into a message.

## What this is, and why now

To publish for a client, read results and answer comments, the
product needs an "app" at each platform, approved to serve other
businesses' accounts, under your business's name. Only you can do
these steps: they need your trade licence and your name.

The waits are the long part. Start step 1 on the first day and do
the others while it waits. Where a platform publishes no time, this
says "not published". Order: **1 Meta**, **2 Google**, **3 TikTok**.
LinkedIn, Snapchat and X come later.

A posting service that already holds approved apps can serve the
first clients meanwhile (`docs/research/s4-sa.md`). Your own apps
matter when there are many clients.

## Before you start: have these at hand

- Your trade licence: a clear colour copy of the whole page. The
  legal name and address on it must match, letter for letter, what
  you type into every form below.
- A website you control showing the same legal name (or "trading
  as") and address, with a privacy policy page (each platform asks
  for its address).
- An email on your own domain and a phone that can receive a code.
- If asked, a second proof of address: a utility or phone bill, a
  bank statement or a VAT certificate (reported by third parties).
- A plain description of the product and a screen recording of it
  working. The lead makes the recording.

## 1. Meta (Instagram, Facebook, Meta adverts)

### 1.1 A business portfolio

- What: the account that owns your business's presence at Meta.
- Where: business.facebook.com. (Meta's developer pages call it a
  "business portfolio".)
- Have at hand: your business details as on the trade licence; a
  person who will be the administrator.
- What can go wrong: creating it under a personal profile that later
  leaves the business. Use a profile that you control long term, and
  add a second administrator.
- Tell the lead: "portfolio created", with its name (not a password).

### 1.2 Business Verification, with the UAE trade licence

- What: Meta checks that your business exists. Meta's page says an app
  that asks for "advanced access" must be connected to a business
  that completed it, and until then "app users from other Businesses
  will be unable to grant these apps permissions"
  (developers.facebook.com/documentation/development/release/
  business-verification.md, read 2026-12-06).
- Where: Meta Business Suite, Security Centre, "Start Business
  Verification". The verification itself can only be done by an
  administrator of the business, not by the person who built the app.
- Have at hand: the trade licence; the legal name, address, phone and
  website exactly as on it; a code sent to a domain email, phone or
  text; a second proof of address if asked.
- Time: Meta publishes no figure (its Business Help page needs a
  script and could not be read). Third parties report 10 minutes to
  14 working days (reported, a service provider's guide, via search
  2026-12-06). Forum posts report 10 days, and over 22 business days,
  "in review", one blocking an Instagram publishing app (reported:
  communityforums.atmeta.com, threads 177498, 181550 and 182337; each
  one user's experience).
- What can go wrong: the commonest reason reported is a mismatch
  between the licence and what you typed or what the website shows;
  also a cropped or dark scan; and a business account that Meta has
  restricted. A rejected request can be resubmitted after fixing it.
- Tell the lead: "verification submitted" and later "verified" or
  the reason given.

### 1.3 A Meta developer account

- What: lets you create the app. Where: developers.facebook.com, "Get
  Started" (developers.facebook.com/documentation/development/
  register.md, read 2026-12-06). Have at hand: your own login, a phone
  and an email for codes. Use a profile you control long term.
- Tell the lead: done (no login details).

### 1.4 The application ("app")

- What: the app the product will use at Meta.
- Where: developers.facebook.com, App Dashboard, "Create app",
  attached to your verified business portfolio. Pick use cases that
  the lead names; Meta says a use case cannot be removed once added.
  (create-an-app.md, read 2026-12-06.)
- Have at hand: an app name and a 1024 by 1024 app icon that carries
  no Meta logo; your privacy policy address; a contact email you can
  read; the app purpose set to "Clients" (the page says to choose that
  when the app serves other businesses).
- What can go wrong: a name or icon that uses Meta's trademarks;
  an app choosing Facebook Login and Instagram Login together
  (Meta's page says an app uses one or the other, not both; the lead
  decides which).
- Tell the lead: the app's name (not its secret).

### 1.5 The permissions to ask review for

The lead confirms the final list before you submit; Meta says to
request only what the app needs. Expected: Instagram (basics,
publish, comments, messages, insights); Facebook Pages (publish,
comments, insights, listing Pages, messaging); Meta adverts
(`ads_read`, `ads_management`, `business_management`). Names from
`docs/research/s4-sa.md`, Meta pages read 2026-12-06. A person with
a role on the app can always grant a permission; any other business
needs this approval ("Advanced Access").

### 1.6 The test call Meta wants before review

- Meta's rule: "Make at least 1 successful API call using each
  permission for which you are requesting advanced access", within
  30 days of submitting; the request button stays grey until a call
  is logged, which takes up to 2 days (submission-guide.md, read
  2026-12-06). The lead makes the calls; you grant the permissions on
  a test account. Risk: letting the 30 days pass.
- Tell the lead: when you are ready to start the 30 days.

### 1.7 App Review

- What: Meta tests the app using your screen recordings and your
  written answers.
- Where: App Dashboard, App Review.
- Have at hand: one screen recording for each permission (Meta: any
  permission without one "will not be approved"); the recording shows
  a person granting the permission and the product using it, at 1080
  or better, with English captions; your privacy policy; test access
  instructions that do not include your personal login; data-handling
  answers.
- Time: not published by Meta. Forum reports only (see 1.2). Meta
  limits a developer to 3 open submissions and 15 in 30 days
  (s3-meta-1 note). Plan for weeks.
- What can go wrong: a recording that does not show each permission
  in use; changing app settings after submitting, which "may require
  re-review"; an app that cannot be tested by Meta's own accounts.
- Tell the lead: submitted, then Meta's answer in full (without
  secrets).

Note: an older step, "Tech Provider access verification", was
retired; Meta's page says it "is no longer required" (blog dated
2026-10-09, page read 2026-12-06). Some guides still mention it.

## 2. Google (Business Profile, Google Ads, YouTube)

### 2.1 A Google Cloud project

- What: the project that holds the app's settings for every Google
  service.
- Where: console.cloud.google.com, "Create project".
- Have at hand: a Google account of the business, ideally a
  Workspace account on your own domain.
- What can go wrong: a personal account owning the project. Use a
  business account with a second owner.
- Tell the lead: the project's number (not a key). Business
  Profile asks for it on its form.

### 2.2 Brand verification (the OAuth consent screen)

- What: Google checks that the app's name, logo and website are
  genuinely yours. For Google Ads it is "a prerequisite for applying
  for the Basic access level"; it is not needed for the Test or
  the automatic Explorer level (developers.google.com/google-ads/api/
  docs/api-policy/brand-verification, read 2026-12-06).
- Where: Cloud Console, APIs and Services, OAuth consent screen:
  fill in the branding, set it to production, then "Verify Branding".
- Have at hand: the app name, logo, home page address, privacy policy
  address, a domain you control and have verified.
- Time: Google says it "takes a few minutes"; errors show on the page.
- What can go wrong: a home page that does not match the app name; a
  privacy page that is missing.
- Tell the lead: verified, or the error text.

### 2.3 Business Profile access

- What: permission to publish to and read from clients' Business
  Profiles (posts, reviews and replies).
- Where: the "Application for Basic API Access" choice on Google's
  Business Profile API contact form, reached from
  developers.google.com/my-business/content/prereqs.
- Have at hand: the project number (2.1); a verified, active Business
  Profile of 60 or more days, which may be your own or a client's;
  a website listed on it; the applicant email must own or manage that
  profile. Quota shows 0 until approved.
- Cost: not found. Time: not found; Google states no review time
  (prereqs page, read 2026-12-06).
- What can go wrong: a profile under 60 days old, or an applicant
  email without a role on it.
- Tell the lead: submitted, and the answer.

### 2.4 Google Ads access

- What: permission for the product to create and read campaigns in
  clients' own Ads accounts.
- Where: the app's access level is attached to the Cloud project.
  Google says: Test (test accounts only); Explorer (production,
  2,880 operations a day, automatic); Basic (15,000 a day, needs 2.2);
  Standard (unlimited, manual audit, "about 10 business days", for
  tools "that serve many users"). (access-levels page, read
  2026-12-06.)
- Have at hand: the brand verification; for Standard, a description
  of the product, a demo sign-in for the reviewer, and proof that it
  meets Google's minimum functionality list.
- Cost: no fee stated for the API. The client's own Ads account pays
  for the adverts.
- What can go wrong: Standard is for tools that need unlimited
  operations; start with Explorer.
- Tell the lead: which level, and the answer.

### 2.5 YouTube

Nothing to apply for at first: the default is 10,000 units and 100
uploads a day; more needs an audit form (quota page, read
2026-12-06; time and fee not found). The same project and consent
screen (2.1, 2.2) serve it.

## 3. TikTok

### 3.1 A developer account, and an organisation

- What: the account that owns the app. Where: developers.tiktok.com,
  sign up with a business email, then create or join an "organisation".
  TikTok says that is "highly recommended but not required" and
  registering under a person "is not recommended" for real use
  (register-your-app page, read 2026-12-06).
- Tell the lead: done.

### 3.2 The application

- What: the app the product uses to post to client accounts, read
  results and comments.
- Where: Manage apps, "Connect an app". Add the products the lead
  names (Login, Content Posting with "Direct Post", and the data
  reading products). TikTok also asks you to verify ownership of the
  website address the product will post media from.
- Have at hand: an app icon that meets TikTok's size rules; a
  description shown to users when they authorise; your website
  address; terms and privacy policy addresses; a demo video of the
  product. (The exact fields are on the page above.)
- What can go wrong: the rule that matters most. TikTok's sharing
  guidelines say a tool that is "a utility tool to help upload
  contents to the account(s) you or your team manages" is not an
  acceptable use (developers.tiktok.com/doc/content-sharing-
  guidelines, read 2026-12-06). Whether an agency tool for clients
  falls inside that sentence is not stated; the lead has a letter for
  you to send (see `docs/owner/letters-to-vendors.md`) before you
  submit.
- Tell the lead: app created (name only).

### 3.3 Review, and the audit

- Review: TikTok says "several days to two weeks" (getting-started-
  faq, read 2026-12-06). Approval of a permission does not give
  access to an account until that person authorises it.
- Audit: until TikTok audits the app, every post it makes is private
  (viewable only by the poster) and at most 5 users may post in 24
  hours; accounts must be private (content-sharing guidelines).
  The audit has its own form. Its time and fee: not found. So the
  first real public posts depend on the audit as well as the review.
- Tell the lead: the answer in full (no secrets).

## Costs, in one place

No fee was found on any official page read for the Meta, Google or
TikTok steps above. "Not found" does not mean free: confirm on each
form. You will pay for the adverts (from each client's own account),
the posting service if used, and any lawyer's time.

## The UAE Media Council advertiser permit

What the sources I read say (news and law-firm summaries, read
through search on 2026-12-06; the Media Council's own page was not
read):

- The UAE Media Council introduced an "advertiser permit" in July
  2025 for people who post promotional content on social media
  (The National, 2025-07-30; Tamimi; Gulf News; Pinsent Masons).
- It applies whether or not money is earned, to people aged 18 or
  over with no earlier breach of media content rules, holding a trade
  licence for electronic media, or a free-zone licence issued as a
  sole establishment (Tamimi).
- The licence number must be shown on the account; there are 20
  content standards; fines are reported under Cabinet Resolution 42
  of 2025 (Gulf News). More than 1,800 permits had been issued by
  2025-09-10 (The National).
- Foreign creators promoting while in the UAE need a "Visiting
  Advertiser Permit" through a licensed agency (reported).

Where the sources disagree:

- The start date: October 2025 (The New Arab); 31 January 2026
  (Pinsent Masons); 1 February 2026 (others).
- Cost and length: free for three years for citizens and residents
  (Gulf News); valid one year and renewable (Tamimi).
- Who qualifies: whether a company licence counts, or only a sole
  establishment (Tamimi, "sole establishments only").

Questions for a UAE-qualified lawyer:

1. Is a marketing agency that writes and posts promotional content
   for clients under the client's accounts a person who needs a
   permit, or is it the client, or both?
2. Does the permit cover content made by software that a person
   approves, and who is named as the advertiser?
3. Can a company licence (not a sole establishment) hold one, or must
   the permit sit with a named individual?
4. Must the permit number appear on every client account the product
   posts to, and who adds it?
5. What does the Media Council expect when a post is made with a
   generated person, voice or film?

Questions for the Media Council (its published channel; the address
was not read):

1. Does the permit apply to an agency posting for clients? Which
   licence activity codes should the agency hold?
2. Is a permit needed per client account or per person?
3. What is the current fee and renewal period?

The product's release rules can carry a "permit shown" flag per
account once these are answered. Nothing here says the product or any
post complies with a rule; a lawyer and the Media Council decide.
