# Platform limits: the numbers behind a build

Read 2026-12-14 from each vendor's own page. Use these before a bulk
job, an import, a plan choice or a quote. Each row is a rule: if the
job crosses the number, change the plan, the method or the scope. A
vendor can lower limits without notice; a 429 is the final word.
Prices are as listed by the vendor in dollars; confirm the dirham
price at checkout. [judgment]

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

- Data API: 60 requests a minute on Starter and Basic site plans,
  120 on CMS, eCommerce and Business, custom on Enterprise. The
  pricing page now names Premium, which the limit page does not
  list: confirm its figure before a job. One successful site publish
  a minute. Per API key. `Retry-After` is typically 60 s. [S34007]
- The Team platform plan lists: 20,000 CMS items, 100 collections,
  100 fields (20 reference) per collection, 500 static pages, a
  content-management API of 600 requests a minute, cache TTL for the
  delivery API of 2 minutes, and unlimited form submissions. [S34008]
- Localize: Team includes 2 locales. Localize Essential: up to 3
  locales and 10,000 words a month; Localize Advanced: up to 10
  locales and 50,000 words a month. Both cover CMS, static pages
  and localised SEO. Arabic plus English is one extra locale: count
  words of both languages' new content, not only the source. [S34008]
- Not read today: CMS item and collection caps of the Premium site
  plan, the 301 redirect cap and field caps by site plan (the help
  centre refused the read). Do not quote them; read the live plan
  table first. [S34008]

## Framer: caps and add-on arithmetic

| Cap | Basic | Pro | Ceiling with add-ons |
|---|---|---|---|
| Pages | 30 | 150, then $20 per 100 | 700 |
| CMS collections | 2 | 10, then $40 per 10 | 40 |
| CMS items | 1,000 | 2,500, then $20 per 10,000 | 40,000 |
| Automations | 3 | 10 | custom |
| Bandwidth | 50 GB | 100 GB, then $6 per 10 GB | 2 TB |

Free: 10 collections, 1,000 pages, one free locale, 5 MB uploads.
[S34009]

- Locales: up to 20, $20 per locale a month, paid from credits and
  the plan bill. [S34009]
- Site redirects are listed under Pro, not Basic; the count is not
  shown on the page. Static
  files: 50 (500 with Advanced Hosting). Advanced Hosting adds up
  to 6 rewrites, 6 firewall rules and custom Permissions-Policy,
  Referrer-Policy and X-Frame-Options headers. [S34009]
- Worked add-on: 400 products with four filter collections needs 5
  collections: Basic (2) fails, Pro (10) passes with no add-on. A
  catalogue of 6,000 items on Pro: 2,500 plus one pack (10,000) is
  12,500, enough, cost one $20 pack. A site of 450 pages: 150 plus
  3 packs of 100 = 450, $60 over the plan price. [S34009]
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
