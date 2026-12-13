# Places cost, free caps and quota

Verified: 2026-12-10

## Use this when

Before a run that bills, when quoting a client, and when a quota
error appears. Prices are USD on the global list [S6]; the Central
Bank of the UAE publishes 3.6725 dirhams to the US dollar [S31]
(updated 10 Dec 2026), so
multiply by 3.6725 and say it is an estimate.

## How billing works

- Pay as you go, per request, at the highest SKU of the fields
  asked [S5][S6].
- Each SKU has a monthly free usage cap: Essentials 10,000, Pro
  5,000, Enterprise 1,000 events; IDs Only SKUs are unlimited and
  free [S6].
- After the cap, prices fall by volume tier: for Text Search
  Enterprise USD 35 per 1,000 up to 100,000, then 28, 21, 10.50
  and 2.63 at higher bands [S6].
- Tiers are decided by usage across all projects on the same
  billing account in the calendar month [S6]. A client's key on
  a shared account shares the free cap with every other pull on
  that account; decide who owns the account before promising "free".
- The usage page's summary mentions a USD 200 monthly credit
  that applied until 28 February 2025; do not assume any credit
  now [S5].

## Price per request (first tier, USD)

- Text Search IDs only 0; Pro 0.032; Enterprise 0.035; Enterprise +
  Atmosphere 0.040 [S6].
- Nearby Search Pro 0.032; Enterprise 0.035; Atmosphere 0.040 [S6].
- Details Essentials 0.005; Pro 0.017; Enterprise 0.020 [S6].
- Autocomplete per request 0.00283 above the free 10,000;
  session usage free when it ends in a Details call [S5][S6].

## Costing a run

1. Count queries: categories x areas x pages.
2. Choose the mask; find the highest SKU (places-fields-and-skus.md).
3. Requests x price, minus the free events left for that SKU
   this month. State both the gross and the net figure.
4. Convert to AED and add nothing else; Google bills the account
   holder.
5. Compare to the alternative mask one tier down; say what is lost.

Worked example: 12 categories x 5 districts x 3 pages = 180
Enterprise requests = USD 6.30 gross (AED about 23). If the
account has used under 820 of its 1,000 free Enterprise events
this month, the net is zero. [judgment: figures are estimates]

The product's estimator (`estimatePlaces`) uses the first tier
price and ignores free events, so it overstates until the cap is
used; it refuses a table older than 45 days (adapter-today.md).

## Quota

- Rate limits are per API method per project and per minute [S5].
  The numbers are shown on the Cloud console Quotas page of the
  project, not on any public documentation page (searches of the
  Google developer pages found none). Read them from the console
  and record them; do not assume.
- To raise a quota: Cloud console, Google Maps Platform, Quotas,
  select the API and the limit, Edit, submit the request [S5].
- At quota the service stops responding to requests [S5].
- Photos: loading many at once can give HTTP 429; the page says
  to load on demand and ask support for more quota [S8].

## Controls to set before any bulk run

- A cap in the Cloud console budget alerts and a per-day quota
  lower than the budget; an unbounded loop is the real cost
  risk. [judgment]
- A call budget per operation, as the adapter does (maximum 20
  calls an operation unless raised).
- A stop on the first error; no retries on 4xx.

## Failure modes

- Quoting "free" because one SKU has a free cap, while the mask
  mixes tiers.
- Paging three pages to be safe: triples the cost when the first
  page held every relevant place.
- Forgetting Details after search: a search with `id` only plus
  a Details Enterprise call per place costs 0.020 each, more than
  an Enterprise search page that returns 20 for 0.035.
- A table of prices copied into a quote and left to age: re-read
  the pricing page before a client quote (the page changes).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
