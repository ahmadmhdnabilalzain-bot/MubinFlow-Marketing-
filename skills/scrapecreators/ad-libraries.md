# Ad libraries

Verified: 2026-12-10

Questions answered: what is a rival running, for how long, with what
creative and offer. Questions not answered: spend, results, or the
audience for commercial ads outside Europe.

## What each library covers

- Meta Ad Library (website): all ads currently running across Meta
  technologies can be searched there. [S24]
- Meta Ad Library API (official): ads about social issues, elections
  or politics delivered anywhere in the last seven years, and ads of
  any type delivered to the UK or EU in the last year. Every ad has a
  library id, creative content, page name and id, delivery dates and
  placement; spend and impressions ranges exist for political ads;
  EU and UK ads add estimated impressions and targeting. "Ads that
  did not reach any location in the EU will only return if they are
  about social issues, elections or politics." AE is accepted as a
  reached country, but a UAE commercial ad does not come back from
  the official API. [S24]
- Google Ads Transparency Center: ads from verified advertisers;
  advertisers appear only in a region where they currently run ads,
  so retry with the region set to anywhere before saying a name is
  unknown. [S25]
- TikTok Commercial Content Library: paid ads shown in the EEA,
  Switzerland and the UK, kept about one year after the last view;
  no UAE coverage. [unverified]
- LinkedIn Ad Library: LinkedIn accepts dates from one year ago to
  yesterday; impressions by country are shown where LinkedIn
  publishes them. [S3]
- Microsoft (Bing) Ad Library: only ads served in the EU and
  EEA. [S18]

Consequence for the UAE: the only broad public source for a UAE
rival's commercial ads is the Meta Ad Library website, read through a
provider that scrapes it. Say so in every deliverable.

## ScrapeCreators endpoints (direct API)

- Meta: `adLibrary/search/ads` (`query`, `sort_by` impressions or
  most recent, `search_type` unordered or exact phrase, `ad_type`
  all or political, one `country` (two letters, default ALL),
  `language`, `status` ACTIVE by default, `media_type`, dates,
  `cursor`); `company/ads` (use `pageId`: a `companyName` lookup
  "can select the wrong company"); `search/companies` (finds the
  `page_id`); `ad` by id or URL (`get_transcript`); `ad/transcript`.
  GET or POST: switch to POST with the same fields when the cursor
  grows too long. [S3]
- Google: `google/adLibrary/advertisers/search` (name to
  `advertiser_id`, region default US), `google/company/ads` (by
  `domain` or `advertiser_id`, `platform`, `format`, `region`, dates;
  1 credit a list, 25 with `get_ad_details=true`), `google/ad`
  (`firstShown` can be null; keep the list date). [S3]
- TikTok: `tiktok/ad-library/search` (`query` or `advertiser_name`,
  `region` is the delivery country, `ad_status`, `ages`, `ad_reach`,
  `sort`, cursor; the API "cannot guarantee exhaustive or
  duplicate-free results") and `ad-library/ad` (Creative Center Top
  Ads first, then the transparency library). [S3]
- LinkedIn: `linkedin/ads/search` (`company`, `keyword` or
  `companyId`, `countries`, dates) and `linkedin/ad`; native media
  and impressions where exposed. [S3]
- Reddit: `reddit/ads/search`, `reddit/ad`. [S2]
- None of these is in the Firecrawl catalogue of the product's
  route (firecrawl-route.md); sibling providers are below.

## Providers on the Firecrawl route

- Adyntel: `meta-ads/library/advertiser` (by company domain or page
  URL; `country_code` one code or ALL; `media_type`; `active_status`
  omitted for active only; `continuation_token`), `meta-ads/library/
  search` (keyword), `google/ads`, `linkedin/company-ads`,
  `linkedin/keyword-search`, `tiktok-ads/company`. 9 credits when a
  page has ads (18 with text extraction on Google or influencer ads
  on TikTok); an empty page or HTTP 204 costs nothing. [S16]
- Upspring: Meta ads with scored hook, persona, offer and landing
  page, advertiser briefs with spend and traffic tiers, comparisons
  of two advertisers; taxonomy lookups are free. [S17]
- Microsoft Ad Library: Bing ads in the EU and EEA, with dates and
  impression ranges; 2 to 3 credits a call. [S18]
- SearchApi: Bing ads on a live results page for one query and
  market, 2 credits, "the Microsoft Ad Library only covers ads served
  in the EU". [S27]

## Method

1. Resolve the advertiser id first (company search or domain), by
   page id, never by name alone; confirm the page's category and
   Instagram handle with the user or the client's list.
2. Pull active ads with `country` AE (or the GCC country the client
   sells to), not ALL; ALL mixes markets.
3. Record per ad: library id, first shown, status, placements,
   format, headline or body, call to action, landing domain.
4. Run length is the only public performance signal: an ad running
   for 60 days is probably working for them; an ad of 3 days is
   untested [judgment]. Dates come from the library, not from the
   ad's content.
5. Count creative variants, not ads: one idea with ten crops is one
   idea. Group by hook and offer (recipes-competitors.md).
6. Read video ads' words with the transcript endpoint when the
   opening claim matters (short AI transcript 1 credit).

## Failure modes

- Zero ads is a finding about the library, not about the rival,
  unless the library covers the market and the status filter is
  right. Retry with `status=ALL` before reporting "no ads".
- A page name collision (two roasters with one name) gives the
  wrong advertiser; check follower count and category.
- A creative URL can expire; store the library id and the date, not
  only the image address. Do not republish a rival's creative
  (terms-and-privacy.md).
- Political and issue ads are a separate class with spend ranges;
  they are not commercial benchmarks.
