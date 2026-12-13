# Playbook: site builders and commerce platforms

Verified: 2026-12-10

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
  Basic, 120 on CMS, Ecommerce and Business, custom on Enterprise; a
  429 answer carries `Retry-After`, usually 60 seconds. A site
  publish through the API is limited to one a minute. [S168]
- Check: the plan on the site, not the workspace; whether head code
  is allowed on that plan [unverified]; that CMS item counts fit
  the plan before importing a catalogue [unverified].
- Fit: marketing sites and landing pages where designers own layout
  and staff edit copy. Weak fit: a catalogue of thousands of
  products or logic-heavy checkout. [judgment]

### Framer
- A design-led site builder with its own hosting. The help pages for
  custom code and analytics could not be read on the check date, so
  no placement rule is given here [unverified]. Read the live help
  page before the first tag; test a tag in preview and in debug
  view as always.
- Fit: fast one-to-ten-page sites and campaign pages for teams
  that already design in it. Weak fit: anything needing server
  logic you control. [judgment]

### Wix
- Custom code goes in Settings, Custom Code, to head, start of body
  or end of body, on all pages or chosen ones; the site must be
  published with a connected domain. [S169]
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
  Plus and Advanced plans and some legacy plans. [S170]
- The order confirmation field is where a purchase event for
  platforms that need a thank-you page is placed. Test with a real
  low-value order or the platform's test mode, never by editing
  live without a restore note. [S170] [judgment]
- Check the plan before promising any tag. A site on a plan
  without injection cannot carry the tracking plan.

### Adobe Commerce
- The web APIs offer REST, GraphQL and SOAP. Third-party integrations
  authenticate with OAuth 1.0a, mobile apps with tokens, and admins
  and customers with login credentials. [S171]
- Fit: large catalogues, B2B pricing, complex rules, with a
  developer team and a hosting budget. It is not a first choice for
  a small UAE merchant. [judgment]
- Check: who hosts it, who patches it, which version, and what the
  yearly cost is. Ask the operations-manager for agency figures.

### BigCommerce
- API quota is shared by every app on the store and refreshes every
  30 seconds; the ceiling varies by store plan and resource;
  some Performance-plan clients have an unlimited-rate plan. On a
  429, back off and retry, spread load, cache results. [S172]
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
  a header is needed (security, caching), put a CDN or proxy in front
  only with the operations-manager's approval. [judgment]
- Page weight comes from the builder's runtime script as much as
  from images. Measure first; if the runtime alone breaks the
  [budget](../frameworks/performance-budget.md), say so.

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
