# Platform limits: the numbers behind a build

Read 2026-12-14 from each vendor's own page. Use these before a bulk
job, an import, a plan choice or a quote. Each row is a rule: if the
job crosses the number, change the plan, the method or the scope. A
vendor can lower limits without notice; a 429 is the final word.
Prices are as listed by the vendor in dollars; confirm the dirham
price at checkout. [judgment]

## The limits that decide a job (read 2026-12-14)

| Platform | Limit | Value |
|---|---|---|
| Shopify REST | scope of the bucket | per app, per store |
| Shopify REST | bucket and refill | 40, 2 a second; x10 on Plus |
| Shopify GraphQL | nodes per connection page | 250 at most |
| Shopify orders | history an app sees | last 60 days |
| Shopify orders | for older orders | `read_all_orders` scope |
| Shopify lists | deepest page walk | 25,000 objects |
| WooCommerce REST | default page size | 10 (`per_page`) |
| Webflow Data API | records per list call | `limit` 100 |
| Webflow Localize | locales counted | secondary only |
| Webflow Localize Essential | locales, words | 3; 10,000 per locale a month |
| Webflow Localize Advanced | locales, words | 10; 50,000 per locale a month |
| Framer | bandwidth add-on | $50 per 100 GB, 2 TB max |
| Framer | extra editor | $20 a month |

[S39106][S39107][S39108][S39109][S39110][S39113] Prices in dollars.

**Order backfill rule.** Loading past orders into a tracking or CRM
job: 1. Ask for the oldest order date. Shopify older than 60 days
needs `read_all_orders`, which the store owner must approve for the
app; without it the job silently stops at 60 days. 2. Page by cursor
at `first: 250`, never above. 3. Past 25,000 orders, use a bulk
operation, not pages. 4. Pace to the bucket (REST 2 a second).
Worked case: 18,000 orders at 250 a page is 72 calls; the same job
on WooCommerce at the default `per_page` of 10 is 1,800 calls, so set
`per_page` and read `X-WP-TotalPages`. Its page states no maximum:
raise it step by step and keep the largest value that does not fail.
[S39106][S39107][S39113][judgment, arithmetic]

## Shopify: API limits by plan

Most limits are a leaky bucket: each request adds marbles, the
bucket leaks at a restore rate, a burst passes while the average
stays under the rate. [S34000]

| Plan | GraphQL restore | GraphQL bucket | REST rate | REST bucket |
|---|---|---|---|---|
| Standard | 100 points/s | 2,000 | 2/s | 40 |
| Advanced | 200 points/s | 4,000 | 4/s | 40 |
| Plus | 1,000 points/s | 20,000 | 20/s | 400 |
| Enterprise (Components) | 2,000 points/s | 40,000 | 40/s | not stated |

- The REST bucket is stated only for default (40) and Plus (400); for
  Advanced the 40 is the default and Enterprise is not stated: read
  the call-limit header. [S34001][S34002]
- GraphQL: one query may not exceed 1,000 points on any plan. Field
  cost: scalar 0, enum 0, object 1, connection sized by `first` and
  `last`, mutation 10. The bucket must hold the requested cost before
  the query runs; the difference to the actual cost is refunded.
  [S34001]
- Arithmetic: never-throttled requests a minute = restore x 60 /
  requested cost. A query that requests 90 points on Standard: 100 x
  60 / 90 = 66 a minute; 2,000 / 90 = 22 back to back from a full
  bucket; an empty bucket refills in 20 s on every plan. A query
  requesting 90 points at 2 a second is throttled after about 24 s.
  [S34001]
- REST is legacy since 2024-10-01: build new work on GraphQL. A page
  offset over 100,000 (250 x page 401) returns 429; use cursors.
  Header `X-Shopify-Shop-Api-Call-Limit: 32/40` is used/bucket;
  `Retry-After` is in seconds. [S34002]
- Every API: array inputs hold at most 250 items; a paginated list
  stops at 25,000 objects, and counts too. Back off one second after
  a throttle. [S34000]
- Variants: from 500,000 variants a store may create only 10,000 new
  variants a day on any API; Plus stores are exempt. [S34000]
- Storefront API: buyer traffic has no fixed request limit, bots and
  checkout creation are throttled (a `200` with a Throttled error);
  tokenless access has a complexity cap of 1,000; send the
  `Shopify-Storefront-Buyer-IP` header from a server or all buyers
  share one bucket; at most 100 active storefront tokens per shop.
  [S34003]
- Bulk operations: from API version 2026-01 an app may run up to five
  bulk queries per shop at once; before 2026-01 only one of each
  type. A run is stopped after 10 days. The access must be enabled
  in the Dev Dashboard and is lost after 31 days without a run.
  Pin the API version in the job. [S34004]

## WooCommerce: store API and scheduler defaults

- Store API rate limiting is off by default. When on: 25 POST
  requests in 10 seconds per user or IP; other methods are not
  counted. The checkout switch (WooCommerce, Settings, Advanced,
  Features) limits place-order to 3 requests per 60 seconds.
  Behind a proxy or CDN, proxy support is off by default, so every
  visitor shares the proxy's address: turn it on first. [S34005]
- Action Scheduler (runs emails, subscriptions, syncs): 30 s of work
  per request, a batch of 25 actions, one concurrent batch. Raise
  batch size only when actions take milliseconds; raise concurrent
  batches only on a host that can take the loopback load. Failed
  actions are kept three months from 4.0.0. [S34006]
- Check: a queue of 5,000 actions at 25 a batch is 200 batches; the
  runner starts at most once a minute from WP-Cron, so over three
  hours. Process big queues with WP-CLI, the page's best route.
  [S34006][judgment]

## Webflow: API, plan and locale caps

Two Webflow pages disagree on plan names. The pricing page (read
2026-12-14) lists site plans Starter, Basic and Premium; the Data API
rate-limit page still lists Starter and Basic, CMS, eCommerce and
Business. The pricing page governs the plan, the developer page
governs the rate limit and is not yet updated for Premium: confirm
Premium's figure from the `X-RateLimit-Limit` header. [S39108][S39109]

- Data API: 60 requests a minute on Starter and Basic, 120 on CMS,
  eCommerce and Business, custom on Enterprise. 429 carries
  `Retry-After`, typically 60 s; every reply has `X-RateLimit-Limit`
  and `X-RateLimit-Remaining`. One successful publish a minute. Per
  API key. List calls: `limit` at most 100. [S34007][S39109]
- Site plans (yearly price): Starter free, 2 static pages, 50 CMS
  items, 20 collections, 1 GB; Basic $15, 300 static pages, 10 GB,
  no CMS; Premium $25, 40 collections, 20,000 CMS items, 50 GB.
  Premium bandwidth steps, yearly price a month: 100 GB $20, 150 GB
  $40, 200 GB $60, 300 GB $100, 400 GB $140, 500 GB $174, 750 GB
  $274, 1 TB $374, 1.5 TB $574, 2 TB $774, 2.5 TB $974. [S39108]
- Platform plan Team ($2,500 a month, annual contract): 500 static
  pages, 100 collections, 100 fields with 20 reference fields per
  collection, 600 CMS API requests a minute, 2 locales included.
  [S34008][S39108]
- Workspace seats, yearly price: full $39, limited $15, free viewers
  $0; Team includes 5 full and 5 limited seats. [S39108]
- Localize, price per locale a month (yearly; monthly): Essential $9
  ($12), up to 3 locales, 10,000 words per locale a month; Advanced
  $29 ($35), up to 10 locales, 50,000 words per locale a month. The
  primary locale is not counted. Both cover CMS, static pages and
  localised SEO. [S39108]
- Locale flag: `GET /v2/sites/{id}` returns `locales.primary` and
  `locales.secondary[]`, each with `id`, `cmsLocaleId`, `enabled`,
  `subdirectory`, `tag`. Count only `secondary`. CMS calls take
  `cmsLocaleId`, not `id`. Whether a locale with `enabled: false`
  still counts against the cap is not stated: ask before disabling
  one to save money. [S39109]
- Arabic plus English: Arabic is the secondary locale, one locale;
  Essential at one locale is $9 a month. Word caps are per locale, so
  an Arabic copy of 8,000 words fits Essential once and is exhausted
  by a second pass; translate once, then edit by hand.
  [S39108][judgment, arithmetic]
- Not stated on the pricing page: the 301 redirect count and the
  field caps for Basic and Premium (the redirect row shows no number).
  The help centre refused an automated read today. Do not quote a
  figure; read the live plan table first. [S39108]

## Framer: caps and add-on arithmetic

Site plan prices a month: Basic $10, Pro $30, shown at the billing
cycle chosen at checkout. Page caps match the earlier read. [S39110][S34009]

| Cap | Basic | Pro | Ceiling with add-ons |
|---|---|---|---|
| Pages | 30 | 150, then $20 per 100 | 700 |
| CMS collections | 2 | 10, then $40 per 10 | 40 |
| CMS items | 1,000 | 2,500, then $20 per 10,000 | 40,000 |
| Automations | 3 | 10 | custom |
| Bandwidth | 50 GB | 100 GB | 2 TB |

- Bandwidth: past the plan, overage is $6 per 10 GB; the add-on is
  $50 per 100 GB, 2 TB at most, a lower rate. At 100 GB over the
  plan, overage is $60 and the add-on $50: buy the add-on once usage
  is steady. [S39110][judgment, arithmetic]
- Seats: 10 editors on Basic and Pro; extra editors $20 a month;
  viewers free. [S39110]
- Free plan: 10 collections, 1,000 pages, one free locale, 5 MB
  uploads, 5 GB bandwidth, 1 automation. [S39110]
- Locales: up to 20, $20 per locale a month, paid from credits and
  the plan bill. [S39110]
- Site redirects are listed under Pro, not Basic; the count is not
  shown on the page. Static files: 50 (500 with Advanced Hosting).
  Advanced Hosting adds up to 6 rewrites, 6 firewall rules and custom
  Permissions-Policy, Referrer-Policy and X-Frame-Options headers.
  [S39110]
- Worked add-on: 400 products with four filter collections needs 5
  collections: Basic (2) fails, Pro (10) passes with no add-on. A
  catalogue of 6,000 items on Pro: 2,500 plus one pack (10,000) is
  12,500, enough, cost one $20 pack. A site of 450 pages: 150 plus
  3 packs of 100 = 450, $60 over the plan price. [S39110]
- The page gives ceilings, not the total at each pack; where a
  number lands on a ceiling (40,000 items needs 4 packs, but 2,500
  plus 40,000 would pass 40,000), confirm in the purchase dialogue.

## Rules for reading a limit

1. **Rule per row.** A limit table is read one row, one plan, one
   resource at a time. Write the row you used beside the number in
   the quote; a "300 pages" on Basic is not "300" on Premium.
2. **Limit against the job, not the plan.** Divide the job by the
   rate: items to import / requests a minute = minutes; if the
   answer is over the maintenance window, change the method (bulk
   operation, CSV import, cached read) before the plan.
3. **Date the figure.** A limit carries the read date and the
   source tag; a figure older than the vendor's last plan change
   is read again. [judgment]
