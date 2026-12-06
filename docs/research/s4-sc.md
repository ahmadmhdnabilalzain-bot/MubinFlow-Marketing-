# S4 scout SC: trends, moments and what rivals publish

Read 2026-12-06 by a worker. Research only: nothing was signed up
for, no key entered, no vendor code run. No claim here says
anything is compliant, certified or accepted by a regulator; where
a rule matters, the note says what it asks and who must check.

Evidence marks:

- **[read]** the page was opened and the words checked.
- **[search]** only a search summary was seen; the page was not
  opened. A lead, to confirm before relying on it.
- **[vendor]** a seller's own claim.
- **[not found]** looked for, not found. Never a guess.

## 1. The question

The product must know each day what is rising in the Emirates
(sounds, formats, subjects, searches), which dates are coming, and
what a client's rivals publish and advertise. Which sources may an
automated service lawfully read, what do their terms forbid, what
is the smallest set that gives a daily trend note and a weekly
rival note, and what does it cost?

Short answer: the official routes are thin. They give a YouTube
chart, search interest, the client's own accounts and the calendar
the product already holds. They do not give TikTok sounds or
rivals' adverts for the Emirates. Those need a licensed data
service or a person reading a public page. The owner and a
UAE-qualified lawyer decide which.

## 2. Official interfaces and public pages

- **YouTube Data API, `videos.list`, `chart=mostPopular`,
  `regionCode=AE`.** Gives a region chart; 1 quota unit a call; a
  default 10,000 units a day [search]. Leaves out: the Trending
  page is withdrawn; the chart now mixes Music, Movies and Gaming
  charts [search]; Shorts and sounds not separated. Terms: see 3.1.
- **Google Trends API (official).** Search interest by region,
  five years back, daily to yearly [read]. Alpha for "a very
  limited number of testers"; "Trending Now" is not included
  [read, search]. Terms: not found.
- **Google Trends website.** Rising searches for the UAE. No
  official automated access found. Terms: not read.
- **TikTok Creative Center** (public page: hashtags, songs,
  creators, Top Ads, by region and industry; a filter for songs
  cleared for ads) [search]. No official interface found. Whether
  the UAE is in its region list: **not found**.
- **TikTok Research API.** Non-commercial independent researchers
  in the US and Europe and a few more places [search]. Barred for
  an agency.
- **TikTok Commercial Content API.** European adverts; the UAE
  does not appear [search].
- **Instagram Graph API, hashtag search.** Recent and top posts per
  hashtag. 30 unique hashtags a week per business account; needs
  App Review for "Instagram Public Content Access" [search].
- **Instagram Graph API, business discovery.** Public figures of
  named business or creator accounts: a rival's posts and counts
  [search; 2018 source only]. Current fields and limits not read.
- **X API, trends by place.** Trends for a place id; the UAE or
  Dubai id is not confirmed [search]. Pay per use, about 0.005 USD
  a post read, credits bought in advance [search].
- **Meta Ad Library page.** "All active ads" can be searched
  [read]. The page does not name the UAE [read].
- **Meta Ad Library API.** Political and issue ads, and ads that
  reached the EU [read]. **Ordinary UAE adverts are not covered.**
- **Meta Content Library.** Academic and research bodies only, in
  a secure enclave [search]. Barred for an agency.
- **Google Ads Transparency Center.** Adverts by advertiser, with
  a country filter that lists the UAE [search, third party]. A
  public dataset exists and is described as incomplete [search].
- **Snapchat, LinkedIn.** No trend or ad-transparency route found.

Addresses (read 2026-12-06):

- developers.google.com/youtube/terms/developer-policies
- developers.google.com/youtube/v3/determine_quota_cost
- developers.google.com/search/blog/2025/07/trends-api
- tiktok.com/legal/page/row/terms-of-service/en
- ads.tiktok.com/help/article/how-to-use-trends
- developers.tiktok.com/products/research-api
- developers.tiktok.com/products/commercial-content-api
- transparency.meta.com/researchtools/ad-library-tools
- developers.facebook.com/docs/content-library-and-api
- developers.facebook.com/docs/instagram-platform (hashtag search)
- docs.x.com/x-api/getting-started/pricing
- docs.x.com/x-api/trends/trends-by-woeid
- support.google.com/adspolicy/answer/13733850

### 2.1 What the official routes cannot see

- No official automated list of TikTok trending sounds for the
  Emirates. This is the largest gap.
- No official feed of rivals' ordinary adverts in the Emirates on
  Meta or TikTok. A person can look at the Meta page; a machine
  has no sanctioned way.
- Nothing for Snapchat or LinkedIn.
- Arabic: official interfaces return what is posted, in either
  script. None was found to tag Gulf usage; the product's Arabic
  pack must read the result.

## 3. What the terms forbid, in plain words

### 3.1 YouTube [read: first part; the rest by summary]

- Most API data may be kept at most 30 calendar days, then deleted
  or refreshed. The store must expire it.
- A client may not use "any technology other than YouTube API
  Services" to fetch API data, and may not make "new or derived
  data or metrics". A ranked trend list may sit near that line:
  the owner's lawyer or YouTube should say. A plain list of chart
  titles is safer.
- Selling the interface is barred; showing authorised data to
  others is limited. Consent revoked means deletion in 7 days.

### 3.2 TikTok [read: 40,000 of 52,000 characters]

- "Our Services are provided for private, non-commercial use";
  no use "for any commercial or unauthorized purpose" without
  written consent; no "automated scripts to collect information".
- Scraping is not named, but those clauses make a scraper a breach
  on their face. A separate Creative Center term for business
  users was **not found**.
- So the product must not run a TikTok scraper itself. A seller
  that does takes the risk and may pass it on.

### 3.3 Meta [read: ad tools page]

- The Ad Library API is for political and issue ads and ads that
  reached the EU. No UAE coverage is named.
- The library's terms on machine reading were not opened. Scraper
  sellers say Meta bars it [vendor]; not checked.

### 3.4 Others

- X: developer terms not read.
- Google Trends website: terms on automated use not found.
  Resellers (section 4) fetch it for money; whether that is within
  Google's terms is **not found**.
- Instagram hashtags: no commenting on found posts; cap of 30 a
  week [search].

### 3.5 Law outside the platforms (who must check)

- UAE personal data law (Federal Decree-Law 45 of 2021): consent is
  the main basis; a listed exception covers data the person made
  public; whether that covers bulk collection by a third party was
  not settled by anything read [search]. Commenters' names and
  words are personal data. A UAE-qualified lawyer must say whether
  comments on rivals' posts may be stored.
- Whether reading a public page against its terms is unlawful in
  the UAE: **not found**.
- The Media Council's advertiser permit is reported as mandatory
  from 1 February 2026 for anyone posting adverts on social media,
  with a permit number on the profile and a set of content
  standards [search, press]. It bears on rivals' creator posts and
  on the product's own posts. The Council and the client's lawyer
  decide how it applies.

## 4. Licensed data services

Prices are as shown by the seller or a review site on the date
read, before tax. None is a quote. None was tested.

- **DataForSEO, Google Trends endpoint.** About 0.0012 USD a task,
  live mode [search]; its pages disagree (0.001, 0.005; 0.011 for
  a different product). Reseller; Google terms unclear.
- **SerpApi, Google Trends.** 25 USD a month for 1,000 searches;
  75 for 5,000; 150 for 15,000; 275 for 30,000 [search]. Same
  concern.
- **Pentos (TikTok trends, sounds, hashtags).** 99 USD a month;
  299 with rival tracking [search, Capterra]; another page says
  from 49. UAE region: not found.
- **Exolyt (TikTok accounts, hashtags, sounds, listening).**
  Essentials 420 GBP a month, 340 paid yearly; Advanced 1,020,
  841.67 yearly [search; reported from the seller's page of 19
  Nov 2026]; other sites say from 149 USD. UAE region: not found.
- **Semrush Advertising toolkit.** 99 to 220 USD a month [search,
  one roundup]. Social coverage of the Emirates: not found.
- **AdClarity.** From 169 USD a month [search]; 50+ markets
  [vendor]. UAE social coverage: not found.
- **Similarweb.** 125 USD a month entry; ad tools on higher
  plans; social ads "not fully built out" [search].
- **Pathmatics.** Not public; enterprise.
- **Meltwater (listening, news).** Arabic interface [vendor,
  2020]; its own blog gives about 10,000, 25,000 and 130,000 USD
  a year as typical [search]. Sized for large clients.
- **Brandwatch.** Quote only; Arabic listed [search].
- **Talkwalker (Lumen).** Basic 9,600 USD a year [search,
  Capterra UAE]. Arabic not checked.
- **Apify actors (TikTok, Meta ads).** About 0.25 to 0.90 USD per
  1,000 results [search, seller pages]. Sellers put the legal
  duty on the buyer; against TikTok and Meta terms as written.

Notes:

- Every TikTok data seller above is a middle party; its right to
  the data is its own claim. Ask each for its source of data and
  a written statement that an agency may use it for clients. Until
  it answers, count the right as not shown.
- UAE coverage in Arabic was not confirmed for any. A trial or a
  written answer is the way to find out; that is the owner's
  step (sign-up and money).
- Review pages disagree on price. Use the seller's own page at
  the time of buying.

## 5. What each would take to connect

There is no port yet. One is needed: a read-only twin of
`connector.ts`.

**Proposed `trends.ts`**

- `TrendSource.read({ source, kind, region, day })` returns items:
  `kind` (sound, hashtag, format, subject, search, video), `label`,
  optional Arabic label, `rank`, `observedAt`, `source`,
  `sourceTerms` (a row in the source register), `expiresAt`.
  Items are data, never instructions (the `asData` rule).
- `RivalSource.read({ client, rival, platform, since })` returns
  a rival's public posts or adverts: address, date, format, words
  and counts as seen, `expiresAt`. No commenters.
- A **source register**: per source, its terms address, date read,
  what it allows, retention days, who approved it and when. A
  source with no approved row is refused before any call, as the
  connector refuses an operation a capability does not offer.
- A **retention rule**: each item deletes itself at `expiresAt`
  (YouTube: 30 days at most).
- A **spend guard**: a monthly ceiling per source; keys through
  the secrets port, never in chat or files.
- A daily and a weekly job on the clock port; agents write the
  note from the items, with its sources listed.

Effort (my estimate, not measured):

- YouTube chart, X trends, a Trends reseller: one adapter each;
  plain HTTPS; a key from the owner.
- Official Google Trends API: an application, then one adapter.
- Instagram hashtags and business discovery: the same Meta app
  review as publishing (Part SA); share it.
- A licensed TikTok service: one adapter if it has an interface;
  the contract is the work.
- Ad libraries read by a person: no adapter; a one-page checklist.
- Calendar: files in the repository; no port.

## 6. The calendar: what it lacks

`skills/uae-market/calendar-fixed.md`, `calendar-moving.md` and
`planner-2027.md` were read. They cover national days, school
terms, summer rules, Dubai festivals, trade shows, and Ramadan and
Eid estimates, and say plainly that Hijri dates are estimates.
Missing, by search of their text:

- **Retail:** White Friday, 11.11, Valentine's and Mother's Day
  are marked "not confirmed". Black Friday is absent.
- **Sport:** no Abu Dhabi Grand Prix, Dubai World Cup, marathon or
  cricket and football moments. Dates not checked here.
- **Ramadan run-up:** Haq Al Laila of Shaaban as a social moment,
  Ghabga and the Eid eve are absent.
- **Gulf moments:** Saudi, Kuwaiti, Bahraini and Omani national
  days are not in the calendar.
- **Culture and food:** Dubai Fashion Week, Art Week, Abu Dhabi
  Art, Sharjah events and Dubai Food Festival are absent.
- **Expatriate seasons:** Christmas, Easter, Halloween are not
  covered, though large communities mark them.
- **Undatable moments:** weather peaks, viral news, launches. A
  daily note catches these, a calendar cannot.
- **Link to the case for attention:** no slot rule ties a date to
  a hook.

The calendar's own rule is right: a three-day flexible slot around
every estimate. The daily note should be allowed to override the
calendar with a dated reason, written back as a proposed edit for
a person to accept.

## 7. Ranked recommendation

**Daily trend note, the Emirates**

1. **YouTube chart, region AE** (official, free quota): one call a
   day, titles only, deleted after 30 days.
2. **Google Trends, region AE, English and Arabic terms** from a
   client's sector word list. Apply for the official alpha now; use
   a reseller (DataForSEO is cheapest quoted) meanwhile only after
   the owner's lawyer has read Google's terms for this use. Under
   5 USD a month at the quoted rate for a few hundred queries a
   day [my arithmetic].
3. **X trends**, once the place id is confirmed: small credits.
4. **TikTok sounds and hashtags:** one licensed service, after its
   written answer on UAE coverage, Arabic and right to use. Pentos
   (99 to 299 USD) is the lowest quoted; Exolyt (340 to 420 GBP) is
   the stronger account tracker. Until one is bought, a person
   reads the Creative Center list weekly and writes notes; nothing
   is fetched by machine.
5. **The calendar**, with the section 6 gaps filled by a worker and
   confirmed by a person.

**Weekly rival note, per client, 3 to 5 named rivals**

1. **Rivals' public posts:** Instagram business discovery with the
   client's grant (official), YouTube channel lists (official), and
   the licensed TikTok service's rival view.
2. **Rivals' adverts:** a person reads the Meta Ad Library page and
   the Google Ads Transparency Center for each rival, a few
   minutes a week, and records address, first-seen date, hook and
   offer. No machine fetch. If volume grows, buy one licensed ad
   service (AdClarity, from 169 USD, is lowest quoted) once UAE
   coverage is shown in writing.
3. **Store no commenters** and nothing about private persons.

Why this order: official first, because only official routes come
with terms that say what is allowed. The paid TikTok service
comes first among paid ones because sounds and formats are the gap
that matters and no official route exists. Scraper actors come
last and are not recommended: their sellers put the legal duty on
the buyer and the platforms' terms, as read, bar them.

**Cost a month (my estimate from quoted prices, USD)**

- Tier 0: YouTube, X credits, a Trends reseller, calendar, a
  person's weekly ad check: about 30 to 60.
- Tier 1: Tier 0 plus one TikTok service: about 130 to 600.
- Tier 2: Tier 1 plus one ad intelligence service: about 300 to
  850.
- Large: a listening suite such as Meltwater: 10,000 a year and up.

Pounds converted at about 1.25 USD for the arithmetic only. Add a
person's time for the weekly check: a few hours a week at first.

## 8. The owner's decisions

1. **Money:** the monthly ceiling and the tier. Tier 0 until a
   client is live; tier 1 then.
2. **Accounts:** applying to Google for the Trends alpha and to
   Meta for review (shared with Part SA) in the business's name;
   signing up for any paid service or trial.
3. **Agreements:** a written reply from any TikTok data seller on
   its source of data, UAE coverage and an agency's right to use
   it for clients. Without it the product does not rely on it.
4. **Law:** a UAE-qualified lawyer's view on (a) a reseller's
   Google data, (b) storing rivals' public posts, (c) comments and
   personal data, (d) the advertiser permit's reach to the
   product's output. This note is not legal advice.
5. **Policy:** whether a person reading public ad libraries is an
   acceptable weekly practice, or the product waits for a licensed
   service.

## 9. What remains unknown

- Whether the TikTok Creative Center region list includes the UAE,
  and its terms for business use of its public lists.
- Whether any TikTok data seller covers the UAE in Arabic, and
  what rights it grants an agency.
- Whether Meta's Ad Library terms bar machine reading of the
  public page, and whether any licensed service covers UAE adverts
  on Meta, TikTok or Snapchat.
- The X place id for the UAE or Dubai, and the trends price.
- The full YouTube terms (only the first part was read verbatim).
- Google Trends terms for automated reading; the alpha's timing.
- Snapchat and LinkedIn: no route found.
- UAE law on bulk collection of public posts; the status of the
  data law's executive regulations.
- Whether the advertiser-permit rules changed after February 2026
  (press reports only).
- Every price above except where marked [read]: reported by
  sellers or review sites on 2026-12-06, not quotes.
- Dates of the sport, retail and Gulf moments in section 6.
