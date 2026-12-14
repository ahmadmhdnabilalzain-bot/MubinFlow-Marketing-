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
- TikTok Commercial Content Library: its own FAQ, read 2026-12-14,
  lists ads that ran in the European Economic Area, the United
  Kingdom, Turkey and Switzerland, kept one year after last shown.
  The UAE is not listed: treat it as no UAE coverage [S14612].
- LinkedIn Ad Library: LinkedIn accepts dates from one year ago to
  yesterday; impressions by country are shown where LinkedIn
  publishes them. [S3]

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
- Other providers (Adyntel, Upspring, Microsoft, SearchApi) are not
  part of the product. A rival's paid ads are read through the vendor
  endpoints above and the official libraries, or reported as not
  read.

## Method

1. Resolve the advertiser id first (company search or domain), by
   page id, never by name alone; confirm the page's category and
   Instagram handle with the user or the client's list.
2. Pull active ads with `country` AE, not ALL; ALL mixes markets.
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

## Choosing

- A rival's current Meta ads, any country: the Ad Library website;
  the official API will not return a UAE commercial ad [S24].
- A rival's Google ads: the Transparency Center with the region set to
  anywhere before reporting an advertiser as absent [S24].
- Spend or results: neither library gives them for UAE commercial
  ads; say so and do not estimate from impressions.
- Not suited: a library as proof an ad is not running; absence in one
  region is not absence everywhere.
