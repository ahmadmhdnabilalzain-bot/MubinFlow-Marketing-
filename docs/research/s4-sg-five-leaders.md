# S4 scout SG: ranking "the five leaders of a field in a city"

Since ruled: a website client's rivals are the biggest companies
worldwide in the same kind of service; for trend watch, the dossier's
rivals come first. No agency step waits for a person (4er).

Companion to `s4-sg-rival-study.md` (read 2026-12-06), added at the
owner's standard (LEDGER 4ax): rivals are the five strongest
businesses of the client's field in the client's city. Marks:
**[read]** page opened; **[search]** summary only; **[not found]**.
Quotations are fragments; re-read before relying. Prices USD. No
client is named; nothing here claims compliance. No signal below
measures "strongest"; each is a proxy, and the client confirms.

## 1. Signals a machine can read, and what each misses

### 1.1 Google Places API (New): the main signal

- **Text Search**, developers.google.com/maps/documentation/places/
  web-service/text-search, undated [read]. A category query in a
  place ("coffee roaster in Dubai") with `includedType` (one type
  only) and `locationRestriction` or `locationBias` (not both).
  Ranking: "`RELEVANCE` ... is the default"; also `DISTANCE`. The
  only account of ranking: results ordered "based on their
  perceived relevance", "not guaranteed to be consistent for
  identical requests". No weighting is documented. Pages of at most
  20; "a maximum of 60 results across all pages". A field mask is
  required.
- **Types**, .../web-service/place-types [read]: `dentist`,
  `dental_clinic`, `cafe`, `coffee_shop` and `coffee_roastery`
  (marked new in the 12 Feb 2026 release, so possibly thinly
  tagged: cross-check with a text query "roastery Dubai").
- **Fields:** `rating` and `userRatingCount` are Enterprise tier;
  `businessStatus` Pro; `minRating` is a filter.
- **Price** (developers.google.com/maps/billing-and-pricing/
  pricing, undated [read]): Text Search Enterprise 35.00 per 1,000
  (1,000 free a month). One field in one city is a handful of
  calls: well inside the free allowance.
- **Terms**, .../web-service/policies, undated [read]: "You can
  therefore store place ID values indefinitely"; latitude and
  longitude may be cached 30 days; "Don't export, extract, or
  scrape Google Maps Content for use outside the Services"; "Don't
  create content based on Google Maps Content". Nothing is said
  about ranking or comparing places; the second ban is the nearest
  rule. Service Specific Terms **[not found]**.
- **Reading for the product (not a legal view):** keep the place ID
  only; fetch rating and count when the note is made; whether a
  ranked list of five counts as "content based on" Google's is
  **unresolved**: a lawyer's question.
- **Misses:** Google's ranking is relevance, not quality, and is
  unstable between calls; ratings are the crowd's, and a business
  must hold a Maps listing. Sixty results cap a sweep.

### 1.2 Review ratings and counts, read with care

- Fake reviews are common: Google says it removed over 292 million
  policy-violating reviews and over 13 million fake profiles in
  2025 (blog.google/products/maps/how-google-maps-protects-
  against-fake-content/; seroundtable.com, 2025 [search]). The
  UK's CMA took undertakings from Google on fake reviews, 24 Jan
  2025 (gov.uk/government/news/cma-secures-important-changes-from-
  google-to-tackle-fake-reviews [search]). A UAE statement:
  **[not found]**.
- Chains score higher than independents: about 1.1 stars against
  0.6 over Yelp in one study of 21,841 restaurants (Business
  Insider write-up [search]).
- Few reviews lower a score and averages mislead: Yale SOM
  (insights.som.yale.edu/insights/can-you-trust-bad-online-ratings
  [search]); 41% of simple averages were off by over 0.15 stars
  (NBER w18567 [search]). The usual fix is a Bayesian average
  (shrink towards the category mean, with a minimum count); no
  study of it on Google Maps was found.
- Arabic reviews and language bias: **[not found]**.

### 1.3 Licence registers: a gate, not a ranking

- **Dubai Pulse** open data, mainland licences: `ded_license_
  master-open` (all approved licences, "not the Free Zones") and
  `ded_business_activities-open` (activity list, 20 Nov 2025)
  [search; the pages returned 503]. Reading needs a permission
  request ("confirmation within 14 days") and a token that lapses
  in about 30 minutes: an API meant for machines. Fields (activity
  code, address, status per licence): **[not found]**. Licence
  text found is a draft: a "worldwide, royalty-free, non-exclusive
  licence to Use the Information", "as-is" [search].
- **Dubai Municipality**, dm.gov.ae/open-data/ [read]: food health
  certificates with "inspection results and compliance status";
  rule: "The source of the data must be mentioned when used".
  Food-business dataset on Pulse [search; not opened]. Its Food
  Elite programme named winners at the Food Safety Conference, 16
  to 18 Nov 2026 [search]: a recognition list.
- **Dubai Health Authority:** the Sheryan portal; a public list of
  licensed clinics as a PDF, Feb 2025, which could not be read for
  text, so whether dental clinics are on it is **[not found]**.
- Use: confirms a business exists, is licensed and (food) its grade.
  Free zones are outside the mainland licence list. None says who is
  best.

### 1.4 Awards and press: a bonus, by hand

- Time Out Dubai, Khaleej Times and What's On Dubai run annual
  lists, mostly food and drink (a coffee or dental category not
  confirmed) [search]. Reuse terms: **[not found]**: assume
  copyright; cite "winner of X, year" with its source, never copy.
- Annual and slow; they miss new and non-restaurant businesses.

### 1.5 Followers, where an official way gives them

- YouTube Data API: `subscriberCount` is public, "rounded down to
  three significant figures", and hidden if the owner chooses
  (developers.google.com/youtube/v3/docs/channels [read]).
- Instagram business discovery: `followers_count` for a business or
  creator account, with the client's grant (see main note 2.1).
- TikTok, LinkedIn, Facebook: no official route (main note).
- Misses: followers measure audience, not trade, and can be bought.

### 1.6 Search standing

- No official route gives another business's search standing;
  Search Console is for verified owners only (general knowledge,
  not researched). The official search interfaces are closed (main
  note 2.6). A person may look at one search page by eye.

## 2. A ranking the product can defend

1. **Candidates:** Places Text Search for the field's type and the
   city, plus a second text query; business status operating; a
   person adds any rival the client names.
2. **Gates:** licence found where a register allows it (mainland,
   and food grade where it exists); a site that works; no sign of
   closure.
3. **Score:** a Bayesian-adjusted rating, with review count and a
   minimum count; chains flagged and shown apart from independents;
   awards and followers as notes, not as the score.
4. **Each of the five carries its evidence and its date:** place
   ID, rating and count as read, the query, the licence check, the
   awards, and the day it was read. A list with no date is refused.
5. **The client confirms** the five, may swap one for a named
   reason, and the reason is kept. The agents never present the
   five as "the best", only as "leaders on these signals".
6. **Re-run each quarter**, not weekly; the weekly note reads the
   five already chosen.

## 3. What it costs

- One field in one city: Places calls inside the free allowance;
  licence data free after the permission request; a person about 30
  minutes to confirm the five. At a hundred clients, many share a
  field and city: cache the candidate list (place IDs) and fetch
  ratings once a quarter; fees stay in the low hundreds a month at
  most (my estimate).

## 4. Decisions for the owner and what remains unknown

- **Owner:** accept "leaders on these signals", not "the best"; a
  Google Cloud key; the Dubai Pulse permission request in the
  business's name; whether a ranked list of five from Google data
  may be shown to a client (a lawyer, the derived-content ban).
- **Unknown:** Google's Service Specific Terms in force; whether a
  ranked list counts as derived content; the Pulse field lists and
  final licence; DHA list coverage; award-list reuse terms; any
  UAE study of review quality; Arabic review bias; the Instagram
  permission names for business discovery.
