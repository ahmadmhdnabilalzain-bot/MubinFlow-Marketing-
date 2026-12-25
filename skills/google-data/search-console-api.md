# Search Console API: search analytics query parameters

Verified: 2026-12-14 on the API reference [S31429], the guide to
getting performance data [S31430] and the performance report help
[S31431]; limits and property forms in the table below. The query
call only reads data. The product reads it with a client's sign-in
(`packages/connect-google`, `gsc-query.ts`); check there which of
the fields below it sends.

Read when a client asks for organic search figures by query, page,
device or country, a branded against non-branded split, how much of
search clicks come from AI features, or Google Lens traffic.

## Properties, limits and who sees what, read 2026-12-14

| Item | Value |
|---|---|
| URL-prefix `siteUrl` | `https://www.example.com/` (trailing slash) |
| Domain `siteUrl` | `sc-domain:example.com` |
| Platform property | `sc-creator-profile:tiktok.com/user/xyz` |
| List properties | `GET https://www.googleapis.com/webmasters/v3/sites` |
| Query | `POST .../sites/{siteUrl}/searchAnalytics/query` |
| `permissionLevel` | `siteOwner`, `siteFullUser` |
| | `siteRestrictedUser`, `siteUnverifiedUser` |
| `rowLimit` | 1 to 25,000, default 1,000; page with `startRow` |
| Rows exposed | at most 50,000 a day per search type, by clicks |
| Interface tables | at most 1,000 rows |
| `dataState` | `final` (default), `all` (fresh), `hourly_all` |
| Quota per site | 1,200 queries a minute; per user 1,200 |
| Quota per project | 40,000 a minute; 30,000,000 a day |
| URL inspection | 2,000 a day and 600 a minute per site |

Sources [S37015][S37016][S37017][S37018][S37019][S37020].

- Pass the `siteUrl` exactly as `sites.list` returned it, URL-encoded
  in the path [S37015][S37017]. A Domain property is the form with
  `sc-domain:`; a URL-prefix property is one exact address. What each
  covers is not stated on the pages read [unverified].
- `sites.list` returns each property the signed-in user can see with
  its `permissionLevel`; a platform property also carries
  `platformProperty.platform` (`youtube`, `instagram`, `tiktok`,
  `x`) and an optional `handle`, and its `siteUrl` starts with
  `sc-creator-profile:` [S37015][S37016]. This replaces the earlier
  line that a platform property was not documented.
- Over quota: the error text is the same for load and rate limits.
  Wait 15 minutes; if one query still fails it is the daily load
  quota. Queries grouped or filtered by page and query cost most,
  and cost rises with the date range [S37018].
- The 50,000 rows a day cap means a large site's long-tail queries
  are never returned, whatever `startRow` you use; the interface
  cannot show them either (1,000 rows a table) [S37019][S37020].
- Hourly rows exist only for the recent 24-hour window [S31431], and
  `hourly_all` data includes partial data [S37017].
- Interface only, not in the query method: the indexing and page
  experience reports. Retention: no length is stated on the pages
  read; keep your own daily copy [unverified].

## The request, field by field

One `searchanalytics.query` call takes [S31429]:
- `startDate`, `endDate`: required, `YYYY-MM-DD`, in Pacific time
  (UTC-7 or UTC-8), both ends included. A UAE day (UTC+4) therefore
  does not line up with an API day: a report "for Monday" in Dubai
  time mixes two Pacific days. State the time zone in the report.
- `dimensions`: any filter dimension plus `date` and `hour`; results
  group in the order given; no dimension means one row.
- `type` (replaces the deprecated `searchType`): `web` (default, the
  "All" tab; not Discover or Google News), `discover`, `googleNews`
  (news.google.com and the News app), `news` (the News tab), `image`,
  `video`, and `webMultimodal` (Google Lens, Circle to Search on
  Android, and image uploads in Google Search).
- `scope`: `overall` (default, includes generative AI features) or
  `generativeAi` (AI features only). `generativeAi` works with `web`,
  `webMultimodal` and `discover`; data starts on 18 May 2026
  [S31429]. So AI-feature share is `generativeAi` clicks over
  `overall` clicks for the same filters, and nothing before 18 May
  2026 can be split this way.
- Start dates of every AI-feature report and filter (read 2026-12-14):
  `scope=generativeAi`: data from 18 May 2026 [S39218]; the
  Generative AI performance report (Search: AI Overviews, AI Mode) and
  its Discover version: "As of August 31, 2026, we've rolled out these
  insights to all properties worldwide" [S39219][S39220]; the
  Discover help page adds that not every property has it yet; the
  `brandedClassification` filter: data from 21 February 2026 [S39218].
  Interface filters on the Search report: "Web: text-based" and "Web:
  multimodal" [S39219]. Two dates are not a conflict: 18 May is when
  the API data starts, 31 August is when the interface report reached
  all properties. Write each with its own date. Whether a property
  without the interface report still returns `generativeAi` rows
  before 31 August is not stated [unverified].
- `dimensionFilterGroups[]`: groups combine with "and" only (`or` is
  not yet supported); each filter is a dimension, an operator and an
  expression of up to 4,096 characters.
- `aggregationType`: `auto`, `byPage` or `byProperty`; use `auto`
  when you filter or group by page [S31429].
- `rowLimit` and `startRow`: the maximum response is 25,000 rows;
  page by raising `startRow` by 25,000 until a call returns 0 rows
  [S31430].

## Filter dimensions and operators

- `country`: ISO 3166-1 alpha-3 code, so the UAE is `ARE`.
- `device`: `DESKTOP`, `MOBILE`, `TABLET`.
- `page`, `query`, `searchAppearance` (list the values by grouping on
  it first, in a two-step query [S31430]).
- `brandedClassification`: `BRANDED` or `NON_BRANDED`, operator
  `equals` only. It cannot be combined with a `query` filter in the
  same request. Data starts 21 February 2026 and only for top-level
  properties with enough query and impression volume [S31429].
- Operators: `contains` and `notContains` (not case sensitive),
  `equals` and `notEquals` (case sensitive for page and query),
  `includingRegex` and `excludingRegex` (RE2). `filterLists[]` takes
  several exact values for `country` or `device` in one filter; a
  request cannot use the same dimension in `filters` and `filterLists`
  [S31429].

## Reading the numbers

- Data usually arrives after 2 to 3 days; find the latest day with a
  query grouped by date over the last 10 days [S31430].
- One call per day of data per `type` keeps within quota [S31430].
- Grouping by page or by page and query can drop some data; grouping
  by query, country, device or date aggregates by property, while
  pages and search appearance aggregate by page, so totals differ
  between views [S31430][S31431]. Never add rows from two groupings.
- The newest data can be preliminary and change within hours; the
  hourly view exists only for the 24-hour window [S31431].
- The pages read do not state a retention period; do not quote one
  [unverified]. A platform property is documented: see the table.

Worked case: a Dubai clinic asks how much of its organic traffic is
people searching its name. Query `type=web`, `dimensions=[date]`, one
call with `brandedClassification equals BRANDED` and one with
`NON_BRANDED`, both with `device` unfiltered, over the same Pacific
dates. Branded share = branded clicks over the sum. If the property
lacks volume the filter returns nothing: say so, do not guess a split.
