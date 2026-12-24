# Playbook: site builders and commerce platforms

Verified: 2026-12-14 (Webflow, Wix, Squarespace, Framer, Adobe
Commerce and BigCommerce pages read; S18900 to S18906).

**Trigger**: a client already runs Webflow, Framer, Wix, Squarespace,
Adobe Commerce or BigCommerce, or asks to move to one; or a tracking,
speed or SEO job lands on a site made with one.
**Inputs**: `access-checklist`, the platform plan name and renewal
date, the measurement plan, the latest `assessment-website` if any.
**Output**: a platform note (what the site can and cannot do) added
to the `assessment-website`, `landing-page-build` or `qa-report`.

The rule for all of them: learn the platform's three limits before
promising anything: where custom code may go, how its API is
throttled, and who can export the content. [judgment]

## Platform notes

Each block is "what you can rely on", then "what to check".

### Webflow
- The Data API is limited per minute by site plan: 60 on Starter and
  Basic, 120 on CMS, eCommerce and Business, custom on Enterprise; a
  429 answer carries `Retry-After`, typically 60 seconds, and the
  headers `X-RateLimit-Remaining` and `X-RateLimit-Limit` show the
  minute's budget. A site publish through the API is limited to one
  successful publish a minute. Cached reads from the content
  delivery API have effectively no limit; uncached ones count.
  Read 2026-12-14. [S168][S18900]
- Plan table read 2026-12-14 (the pricing page now names Starter,
  Basic and Premium site plans): Starter is free, publishes to
  webflow.io only, with 2 static pages, 1 GB bandwidth, 50 form
  submissions a site and a limited CMS of 50 items and 20
  collections; Basic has a custom domain, 300 static pages, 10 GB
  bandwidth and unlimited submissions but no CMS; the CMS plan
  allows 20,000 items and 40 collections, with bandwidth from 50 GB
  upward. Form file upload is capped at 10 MB. A page counts as
  "static" when it is not generated from a CMS collection. [S18901]
- Read again 2026-12-14: the Starter CMS shows no item count, and
  the Team platform plan lists 20,000 items and 100 collections; the
  figures above for Starter and the CMS plan are not confirmed by
  today's page. Use [platform limits](../frameworks/platform-limits.md)
  for the numbers read today. [S34008]
- Custom code: the table lists "Custom code" as a plan feature and
  shows a dash for Starter. The tick marks for the paid columns
  did not survive the text read, so which paid plan carries head
  code is [unverified]; read the live table before promising a tag.
- Check: the plan on the site, not the workspace; that CMS item
  counts fit the plan before importing a catalogue (above).
- Fit: marketing sites and landing pages where designers own layout
  and staff edit copy. Weak fit: a catalogue of thousands of
  products or logic-heavy checkout. [judgment]

### Framer
- A design-led site builder with its own hosting. Custom code lives
  in Project Settings, Custom Code: add a script, name it, choose
  where it goes on the page, choose all pages or chosen ones (a CMS
  page can carry JSON-LD), and choose "Once" or "Run on every page
  visit". The page names GA4, Meta Pixel and LinkedIn as uses.
  Help page updated 19 November 2026, read 2026-12-14. [S18904]
- The placement list was not in the text read, so which head or body
  slots exist is [unverified]; test a tag in preview and in debug
  view as always. "Once" suits an event listener, "every visit"
  suits a page view tag. [judgment]
- Fit: fast one-to-ten-page sites and campaign pages for teams
  that already design in it. Weak fit: anything needing server
  logic you control. [judgment]

### Wix
- Custom code goes in Settings, Custom Code, to head, start of body
  or end of body, on all pages or chosen ones; the site must be
  published with a connected domain; read again 2026-12-14. [S169]
  [S18902]
- The page says Google Analytics, Google Tag Manager and Facebook and
  TikTok pixels do not work through custom code and must be
  connected through the marketing integrations. [S169] So a plan
  that says "paste the GTM snippet" fails here: use the
  integration, then confirm in Tag Assistant that one container
  loads once.
- Wix gives no help with faults in third-party snippets. [S169] Keep a
  log of what you pasted, where, and why.
- Velo is Wix's JavaScript layer for front-end and backend code.
  Use it only when no integration covers the need. [judgment]

### Squarespace
- Code injection runs in header, footer, lock page, and the order
  confirmation and order status pages; it is available on the Core,
  Plus and Advanced plans and some legacy plans; checkout pages do
  not support code, and the help page (updated 16 September 2026,
  read 2026-12-14) says support will not help with custom code.
  [S170][S18903]
- The order confirmation field is where a purchase event for
  platforms that need a thank-you page is placed. Customers can
  revisit the order status page, so a script that must fire once
  goes between `{.if firstPageView}` and `{.end}`; six tags
  (`{orderId}`, `{orderSubtotal}`, `{orderGrandTotal}`, the two
  cents versions and `{customerEmailAddress}`) fill order values.
  The page differs by product: gift cards, memberships and
  subscriptions land on the confirmation page; physical, download
  and service products on the order status page. [S18903] Test with a real
  low-value order or the platform's test mode, never by editing
  live without a restore note. [S170] [judgment]
- Check the plan before promising any tag. A site on a plan
  without injection cannot carry the tracking plan.

### Adobe Commerce
- The web APIs offer REST, GraphQL and SOAP. Third-party integrations
  authenticate with OAuth 1.0a, mobile apps with tokens, and admins
  and customers with login credentials; webhooks are not supported
  by the web API framework, so an integration polls or uses an
  extension. Read 2026-12-14. [S171][S18905]
- Fit: large catalogues, B2B pricing, complex rules, with a
  developer team and a hosting budget. It is not a first choice for
  a small UAE merchant. [judgment]
- Check: who hosts it, who patches it, which version, and what the
  yearly cost is. Take the figure from the provider's own page, with its date.

### BigCommerce
- API quota is shared by every app on the store and refreshes every
  30 seconds; the ceiling varies by store plan and resource. Read
  2026-12-14: Growth and Core 20k an hour (150 per 30 seconds),
  Scale 60k an hour (450 per 30 seconds); some Performance-plan
  clients have an unlimited-rate plan, still bound by
  infrastructure. Headers `X-Rate-Limit-Requests-Quota` and
  `X-Rate-Limit-Requests-Left` show the budget. On a 429, back off
  and retry, spread load, cache results. [S172][S18906]
- Fit: mid-size catalogues, multi-channel selling, headless builds
  on its API. [judgment]
- Check: the plan, theme, and the apps that use the shared quota.

## Steps

1. **Identify the plan and owner.** Done when the plan name, renewal
   date and account owner are in the note.
2. **Read the code-placement rule** for the platform and plan (above
   or the live help page). Done when you can say where a container
   goes, or that it cannot go anywhere on this plan.
3. **Run the standard measures**: lab and field speed
   ([Core Web Vitals](core-web-vitals.md)), tags
   ([tracking](tracking-implementation.md)), Arabic
   ([bilingual RTL](bilingual-rtl-pages.md)), forms
   ([forms](forms-crm-whatsapp.md)). Done when each has a reading.
4. **List the platform limits that will bite**: API quota, publish
   limits, form storage, code placement. Done when each limit has a
   number or "unknown, to check".
5. **Write what we will not change**: anything behind the platform's
   own wall (checkout, hosted forms). Done when a client reading it
   knows what a rebuild would buy.

## Decision points

- Move or stay: stay unless a requirement cannot be met inside the
  plan; a move mid-campaign is not allowed
  ([build choice](../frameworks/build-choice.md)).
- Builder sites rarely let you edit server headers or caching. Where
  a header is needed (security, caching), the guide gives the client the
  CDN or proxy steps to apply themselves (4rz). [judgment]
- Page weight comes from the builder's runtime script as much as
  from images. Measure first; if the runtime alone breaks the
  [budget](../frameworks/performance-budget.md), say so.

## Choosing

Pick by what the brief needs the platform to allow, not by which one
the designer likes.

- Webflow: fits a designer-led marketing site with a CMS of up to a
  few thousand items. Misfit: a Starter-plan site that must carry a
  tag or its own domain (Starter publishes to webflow.io only).
- Framer: fits a campaign or brand site of a few pages where code
  needs are a few scripts. Misfit: a build that needs a header or
  server rule you control.
- Wix: fits a small owner-run site; tracking goes through its
  integrations. Misfit: a plan that says "paste GTM in custom code".
- Squarespace: fits a small shop or portfolio on Core, Plus or
  Advanced. Misfit: a checkout-page tag (checkout pages take no
  code; use the order confirmation field).
- Adobe Commerce and BigCommerce: fit catalogues with a developer
  team. Misfit: an operator who cannot patch or watch an API quota.
- Rule of thumb: when two options both fit, pick the one whose plan
  limits the brief will not reach in two years. [judgment]

## Quality gate

Plan and owner named; code-placement rule proven by a live test;
every limit written; consent gate shown working; restore note.

## Failure modes

- Promising a tag the plan cannot carry (Squarespace plan, Wix
  custom code for GTM).
- Two containers loading: one pasted, one from an integration.
- Import of products or items over the plan's count, discovered
  after the build.
- Bulk edits through an API that hit a 429 and leave half the
  catalogue changed: write idempotent updates and log progress.
- Redirects forgotten on a platform move: see
  [schema and redirects](../frameworks/structured-data-redirects.md).

## Effort

Platform note: two hours. A tracking build on a builder: a day. A
migration plan: two days, written before any build.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
