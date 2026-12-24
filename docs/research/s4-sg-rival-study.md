# S4 scout SG: can a rival study be run by machine, lawfully

Read 2026-12-06 by a worker. Research only: nothing signed up for,
no key entered, no vendor code run. No claim here that anything is
compliant, certified or accepted by a regulator; where a rule
matters, the note says who must check. Builds on `s4-sc.md`.

Marks: **[read]** page opened; **[search]** search summary only;
**[not found]**. Pages came through a summariser: every quotation
is a fragment; re-read the live clause before relying on it.
Prices are USD before tax, from the makers' pages, not quotes.
Addresses omit "https://www.".

## 1. Question and short answer

The owner's four steps: read the client; find rivals (search and
adverts, "similar accounts" and tags, directories and maps); read
each rival's site, last 10 to 15 posts with counts, and adverts;
write one comparison. Tools named: Firecrawl, Jina Reader, Apify,
SerpApi, DataForSEO, Tavily.

- Official routes exist for rivals' own sites, YouTube, Instagram
  business and creator accounts (under the client's grant), maps
  listings, and X (paid per read).
- None fits: search results, rivals' adverts, TikTok, LinkedIn,
  Facebook pages. The platforms' terms, as read, bar the machine
  reading that the named social tools do.
- Every named tool puts the legality of the use on the customer.
- A person must read adverts and the unreachable platforms. At a
  hundred clients that, not the fees, is what grows (7).

## 2. The platforms

### 2.1 Instagram and Facebook (Meta)

- Facebook Terms, facebook.com/terms, eff. 1 Jan 2025 [read]. s3.2:
  "You may not access or collect data from our Products using
  automated means (without our prior permission)". s4.5: business
  use means Meta's Commercial Terms.
- Automated Data Collection Terms, facebook.com/apps/
  site_scraping_tos_terms.php, eff. 7 Oct 2024 [read]: "You will
  not engage in Automated Data Collection without first obtaining
  Meta's express written permission". Its policy page says
  "Platform APIs are the only allowable means to access data
  programmatically" (developers.facebook.com/docs/development/
  terms-and-policies/automated-data-collection/ [read]).
- Platform Terms, developers.facebook.com/terms/, 3 Feb 2026
  [read]: s3.a.iv bars "Selling, licensing, or purchasing Platform
  Data"; s3.d.i.2 requires deleting data no longer needed.
  Instagram Terms of Use: **[not found]**.
- **Official: business discovery** (developers.facebook.com/docs/
  instagram-platform/instagram-api-with-facebook-login/
  business-discovery [read]). From a professional account's token,
  a username returns followers_count, media_count and media with
  comments_count, like_count, view_count (paid and organic mixed).
  Leaves out: age-gated and personal accounts [search], some media
  URLs, reach, saves, shares. Limit 240 to 1,000 queries per user
  an hour [search]. **Hashtag search:** 30 hashtags per 7 days.

### 2.2 TikTok

- Terms, tiktok.com/legal/page/row/terms-of-service/en, 1 Dec 2025
  [read]. s5: no "automated scripts to collect information from or
  otherwise interact with the Services"; none "without our express
  written consent, for any commercial or unauthorized purpose".
  Developer terms **[not found]**. Official route to a rival's
  posts: **none found**.

### 2.3 LinkedIn

- User Agreement, linkedin.com/legal/user-agreement, eff. 3 Nov
  2025 [read]. s8.2: no "bots or other unauthorized automated
  methods"; no "Copy, use, display or distribute any information
  ... obtained from the Services"; no monetising "related data".
  Official routes give a Page's own statistics to its administrator
  [search]; a competitor route: **[not found]**.

### 2.4 X

- Terms and Developer Agreement **[not found]** (HTTP 402); a Sept
  2023 ban on crawling and scraping is reported [search, techcrunch.
  com/2023/09/08/x-updates-its-terms-to-ban-crawling-and-scraping].
- Official: docs.x.com/x-api/getting-started/pricing, undated
  [read]: post read 0.005, user read 0.010; 3 million post reads a
  month cap (another page says 2). Fields returned: not read.

### 2.5 YouTube

- Terms, youtube.com/t/terms, 15 Dec 2023 [read]: no access "using
  any automated means (such as robots, botnets or scrapers)";
  "personal, non-commercial use". Developer Policies III.E.6: no
  scraping; III.E.4.c: stored data "no longer than 30 calendar
  days" (developers.google.com/youtube/terms/developer-policies
  [read]).
- **Official:** Data API v3, channel, playlist and video lists 1
  unit each, 10,000 units a day (developers.google.com/youtube/v3/
  determine_quota_cost [read]). Public counts only.

### 2.6 Google Search

- Terms, policies.google.com/terms, eff. 30 Jul 2026 [read]: no
  "using automated means to access content from any of our services
  in violation of the machine-readable instructions"; "scraping
  content that doesn't belong to you" is abuse; no general bar on
  business use. Spam policies call "sending automated queries to
  Google" machine-generated traffic (developers.google.com/search/
  docs/essentials/spam-policies [read]).
- **Official routes are closed:** Custom Search JSON API "closed to
  new customers" (developers.google.com/custom-search/v1/overview
  [read]); Bing Search APIs retired 11 Aug 2025 (learn.microsoft.
  com/en-us/lifecycle/announcements/bing-search-api-retirement).

### 2.7 Google Maps

- Current Maps Platform terms **[not found]**. Places policies
  (developers.google.com/maps/documentation/places/web-service/
  policies [read]): "Cache or store Google Maps Content only as
  expressly permitted"; "Don't export, extract, or scrape Google
  Maps Content for use outside the Services"; place IDs may be
  stored "indefinitely"; other content 30 days at most [search].
- **Official:** Places API (New), per 1,000, free allowance a
  month: Text Search Pro 32.00 (5,000); Details Enterprise (rating
  and count) 20.00 (1,000); with reviews 25.00 (1,000) (developers.
  google.com/maps/billing-and-pricing/pricing [read]).

### 2.8 Meta Ad Library; Google Ads Transparency Center

- Meta: the automated-collection terms (2.1) cover the public
  page. The API returns political, election and social-issue ads
  and ads delivered to the EU; ordinary UAE ads **not returned**
  (transparency.meta.com/researchtools/ad-library-tools, Aug 2023;
  graph-api ads_archive reference [read]; second is my reading).
  Public page 403 to the reader; UAE coverage **[not found]**.
- Google: use "subject to the Ads Transparency Center terms",
  **not found**. API for the EEA only; elsewhere regulators
  (support.google.com/adspolicy/answer/13733850 [read]). UAE
  coverage **[not found]**.
- Spend and reach for ordinary ads outside the EU are not shown
  [search, vendor blogs]. A person sees creative and dates.

## 3. The tools, in short

Detail, prices and terms clauses for each: `s4-sg-tools.md`.
Workload: one client, weekly, 8 rivals (about 390 page reads and 20
searches a month; per week 10 searches, 9 maps and 9 ad lookups, 9
profiles of 15 posts). Arithmetic mine, from the makers' pages.

- **Firecrawl** (sites): free for one client, 99 a month at a
  hundred. Refuses LinkedIn; others not stated. Terms: customer
  accepts "all risks associated with any third-party".
- **Jina Reader** (sites): free grant covers one client; paid price
  not found. Does not bypass blocks. Terms: customer "solely
  responsible ... for compliance with applicable law".
- **Tavily** (search and extract): free for one client, about 132 to
  264 a month at a hundred. Terms bar "data mining, robots" through
  the service: ask what that means.
- **Apify** (social, ads, maps): about 6.5 a month for one client,
  about 650 at a hundred. Customer "solely responsible for the
  legality ... and use of all Customer Data"; indemnity.
- **SerpApi** (search, maps, ads, some social): 25 a month for one
  client, 150 to 275 at a hundred. Legal Shield only if "your use
  ... is not illegal", US law only. Google's suit against it was
  dismissed twice (to 9 Nov 2026) on pleading, not on lawfulness.
- **DataForSEO** (search, maps, advertiser lookup): about 0.3 a
  month for one client, 25 at a hundred. No social. Customer
  indemnifies for use that violates "the terms of service or legal
  rights of the search engine providers".
- **All six** put legal answerability on the customer and take an
  indemnity; none offers UAE hosting. Only Apify and SerpApi claim
  Instagram, TikTok or Meta ads, by means the platforms' terms bar.
  A platform's terms bind whoever orders the reading.

## 4. UAE law as reported (no conclusion; a lawyer judges)

- **Personal data**, Decree-Law 45 of 2021: it "prohibits the
  processing of personal data without the consent of its owner"
  (u.ae, 4 Dec 2025: u.ae/en/about-the-uae/digital-uae/data/
  data-protection-laws [read]). Chambers (2026) calls consent "the
  default" and links scraping to it (chambers.com/practice-guides/
  guides/ai-intellectual-property-2026/uae/law-and-practice
  [read]). Executive regulations still "expected" on 25 Nov 2026;
  "no authority has to date exercised visible oversight" (stephen
  sonharwood.com/insights/one-region-multiple-regimes-regulatory-
  divergence-in-gcc/ [read]). An exception for data a person made
  public: **[not found]**.
- **Computer misuse**, Decree-Law 34 of 2021: offences of
  "unauthorised access to systems and data" were split out (Clyde &
  Co, 30 Mar 2022, clydeco.com/en/insights/2022/03/uae-updates-
  cybercrime-law [read]). Scraping named in the law or a UAE case:
  **[not found]**.
- **Copyright**, Decree-Law 38 of 2021: no "text and data mining
  safe harbour"; an agent that "autonomously scrapes or retrieves
  copyright-protected content" exposes its deployer (Chambers
  [read]).
- DIFC and ADGM on public pages: **[not found]**. The Media
  Council advertiser permit (from 1 Feb 2026 [search]) concerns
  publishing adverts, not collecting data.

## 5. How reliable the facts are

- **A rival's post:** public counts only; any account may hide
  like counts (Meta, 26 May 2021, about.instagram.com/blog/
  announcements/giving-people-more-control [read]). Reach,
  saves, shares belong to the owner; a tool's reach is an
  estimate [search].
- **Login walls:** logged-out Instagram shows little, anecdotally
  [search]; no official page for Instagram, TikTok, Facebook or
  LinkedIn.
- **Blocking:** Proxyway, 4 Dec 2025, 15 scraping APIs [read]:
  average success about 60% on Instagram, 95% on Google; four
  providers passed 80% on hard targets. LinkedIn, TikTok not
  tested; no independent rate.
- **"Similar accounts":** Meta says suggestions are personalised
  to a viewer's interests (transparency.meta.com/features/
  explaining-ranking/ig-suggested-accounts/ [search]): one
  viewer's list, not a market map. A study of wrong or stale lists:
  **[not found]**. Similarweb says small sites give "more limited
  results" [search]; the small local rival is the usual case.
- **Search results** vary by place, language and history. A weekly
  list from search is a sample, not a ranking.

## 6. The owner's four steps, sorted

**A. By an official way today**

1. The client's site and papers (4aw); its profiles by its grant.
2. A rival's website: the product's own fetch (`site_look`), a
   page a second, obeying robots.txt.
3. Rivals on maps: Places Text Search and Details; keep place IDs,
   other content 30 days at most.
4. A rival's Instagram posts and counts (business or creator):
   business discovery under the client's grant.
5. A rival's YouTube channel: Data API, kept 30 days at most.
6. A rival's X posts: X API per read (terms not read).
7. Rivals by tag on Instagram: hashtag search, 30 a week.

**B. By a tool the platform forbids or does not cover**

8. Search results at scale (SerpApi, DataForSEO): Google's terms
   (2.6); the Google v. SerpApi case does not settle it.
9. A rival's TikTok, LinkedIn, Facebook posts (Apify and the
   like): TikTok s5, LinkedIn s8.2, Meta s3.2.
10. Rivals' adverts at scale (Apify, SerpApi): Meta's terms; the
    Google Centre's terms not found; no official UAE route.
11. An Instagram rival with no grant or a personal account.

**C. Cannot be done by machine**

12. "Similar accounts" to find rivals: a person picks rivals from
    the client's words, search and maps; the client confirms.
13. Why a rival's ad or post worked: reach and spend are not
    public. The note says what was shown, no more.
14. A rival's Arabic and Gulf register: the Arabic pack reads and
    judges it; no person confirms (ruled).

## 7. The smallest lawful set for a weekly rival note

**Machine, official routes only**

- Client papers and site; rivals' sites by `site_look` (home,
  about, offers, ten pages at most).
- Places lookups for the client's sector and area: candidates,
  rating, count.
- Business discovery (last 15 posts, counts); YouTube Data API;
  X API for active rivals if the owner approves the price.
- The source register of `s4-sc-calendar-and-port.md`: a source
  with no approved row is refused.

**A person, by eye, each week**

- Rivals' TikTok, LinkedIn and Facebook pages.
- Meta Ad Library and Google Ads Transparency Center, per rival:
  address, first-seen date, format, hook, offer.
- One search page in Arabic and English for the client's main
  terms, to check the rival list.

**Cost a month (my estimate)**

- One client: fees about 0 to 5 (X about 3 if used; the rest
  inside free allowances; Firecrawl Free only if `site_look`
  cannot read script-built pages). Person about 40 minutes a week
  (8 rivals at about 5 minutes: a guess, untested): 3 hours.
- A hundred clients: fees under about 800 (X about 260; Places
  beyond its free allowance; Firecrawl 99 if used). A person:
  about 66 hours a week. That does not scale: at that size the
  choice is a licensed ad and social service (`s4-sc.md`), after
  written answers, not scrapers. Decide before the tenth client.

For the owner's standard of "the five leaders of a field in a
city" (LEDGER 4ax), see `s4-sg-five-leaders.md`.

Business discovery's rate limit and review burden (shared with
Part SA) are the first checks; neither could be read.

## 8. Questions to put in writing

To every vendor: may an agency use your output for clients'
marketing; who is answerable if a platform objects; what is the
source of your data and your right to it; where is data stored and
for how long; UAE region, DPA, Arabic; credit cost per request.

- **Firecrawl:** which platforms are refused in practice; how
  robots.txt is applied; a zero-retention option.
- **Jina (Elastic):** paid token price; terms in force after sale.
- **Tavily:** what s3.2(viii) means for a product built on you;
  can you read Instagram, TikTok, LinkedIn, X, and by what right.
- **Apify:** per named Actor, its author, its source, and a
  written statement that its use does not breach the platform's
  terms.
- **SerpApi:** what the Legal Shield excludes; credits per engine;
  the Google case after 30 Nov 2026; source of its Meta data.
- **DataForSEO:** what s7.1 and s7.2 mean for a business studying
  rivals; Arabic and Gulf locations; storage place.
- **Meta, TikTok, LinkedIn, Google:** may a business read a public
  page by machine to study a client's rivals, and under what
  permission (Meta's terms offer "prior written permission").

## 9. The owner's decisions

1. **Scope:** official routes with a person reading adverts,
   TikTok and LinkedIn (recommended), or wait for a licensed
   service.
2. **Accounts:** Meta app review for business discovery (shared
   with Part SA); an X developer account; a Google Cloud key for
   Places and YouTube.
3. **Money:** a monthly ceiling for X and Places; any vendor seat.
4. **Agreements:** written vendor answers (8) and permission
   requests to the platforms; nothing relied on until answered.
5. **Law:** a UAE-qualified lawyer reads 2 to 4: whether reading
   a public page against its terms is an offence; whether storing
   rivals' public posts is lawful processing; the permit's reach
   to the output; whether the client's grant covers a rival's
   public data.
6. **Policy:** how much eye-reading is acceptable before a
   licensed service replaces it.

## 10. What remains unknown

- Instagram's Terms; TikTok's developer terms and any business
  route; X's terms; current Maps Platform terms; the Ads
  Transparency Center terms.
- Whether either ad library lists ordinary UAE adverts.
- Business discovery's rate limit and permissions.
- Credits per request at SerpApi and Apify; Jina's paid price.
- Whether Google refiled against SerpApi.
- Any UAE ruling on reading public pages; the data law's
  regulations; free-zone views.
- Independent success rates for TikTok, LinkedIn, Google; accuracy
  of "similar account" lists.
