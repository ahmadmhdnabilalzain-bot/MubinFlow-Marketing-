# Search Console API: search analytics query parameters

Verified: 2026-12-14 on the API reference [S31429], the guide to
getting performance data [S31430] and the performance report help
[S31431]. The query call only reads data. The product's adapter list
([adapter today](adapter-today.md)) does not name this API, so treat
it as a manual or analyst-side pull.

Read when a client asks for organic search figures by query, page,
device or country, a branded against non-branded split, how much of
search clicks come from AI features, or Google Lens traffic.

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
- The pages read do not state a retention period or a separate
  "platform" property setting; do not quote either [unverified].

Worked case: a Dubai clinic asks how much of its organic traffic is
people searching its name. Query `type=web`, `dimensions=[date]`, one
call with `brandedClassification equals BRANDED` and one with
`NON_BRANDED`, both with `device` unfiltered, over the same Pacific
dates. Branded share = branded clicks over the sum. If the property
lacks volume the filter returns nothing: say so, do not guess a split.
