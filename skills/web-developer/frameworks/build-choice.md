# Choosing the build

Use when starting a site or page and choosing the technology. Skip when
the client's platform is fixed by contract or existing store.

Verified: 2026-12-10

## Decision rule

Pick the first row whose condition is true. [judgment]

1. **Sells products with a basket**: a store platform (Shopify or
   WooCommerce). See the choice below.
2. **One page or a few pages, changed by us only**: static HTML or a
   static generator on a CDN host.
3. **Client staff must edit pages weekly, five to fifty pages**:
   WordPress on a block theme (design in `theme.json`) with few
   plugins and staff editor roles. See the
   [no-code playbook](../playbooks/no-code-and-cms-builds.md).
4. **Needs strong design freedom and editors who want layout control**:
   WordPress with a page builder, with a budget check.
5. **Web app, member area, custom logic**: out of this pack's scope:
   escalate to the operations-manager.

## Choice table for other platforms

Use when the client already runs one, or asks to move. Stay unless a
requirement cannot be met inside the plan. [judgment]

- Salla: store selling beyond the UAE. Check token refresh and the call
  limit. Read [Salla and Zid](../playbooks/salla-and-zid.md).
- Zid: the same fit. Check the two token headers and 60 calls a
  minute. Same playbook.
- Webflow: design-led marketing site. Three plan checks, as a list:
  (1) CMS item and collection limits against the content model;
  (2) page, form-submission and bandwidth limits against the site;
  (3) code placement and API limit against the tracking plan. Read
  each figure from the live plan table, never from memory (the
  no-code playbook lists the ranges, unverified). Rate each feature
  Easy, Moderate, Hard or Not on this plan. Read
  [Site builders](../playbooks/site-builders.md).
- Framer: fast brand or campaign pages. Check code placement. Same.
- Wix: small site run by staff. GTM and pixels need its integrations.
- Squarespace: small site, simple shop. Check the plan allows code.
- Adobe Commerce: large catalogue, B2B rules. Check host, patching
  and the developer team.
- BigCommerce: mid-size, multi-channel. Check the shared API quota.
- Framework app: custom front end. Read [Headless](headless-and-spa.md).

The Salla and Zid entries hold only platform mechanics; market rules
go to the operations-manager until the `gcc-markets` pack exists.

## Acceptance test for a platform the client already owns

Run before a rebuild or a move. Four yes or no questions; any "no"
names the work, not automatically a new platform. [judgment]
1. Can staff edit pages without a developer?
2. Does one change update everywhere it should (menu, footer, shared
   blocks, language versions)?
3. Does it serve a mobile layout that passes the speed and layout
   checks ([Core Web Vitals](../playbooks/core-web-vitals.md))?
4. Are its pages indexed (robots, sitemap, canonical OK)?
Done when each answer has a check behind it and the failing item has
a repair estimate. Two or more "no" with no repair: a move is
justified; ask the SEO specialist for the migration plan first. See
[redesign diagnostic](../playbooks/redesign-diagnostic.md).

## Costs to name to the client

| Option | Build | Yearly upkeep | Main risk |
|--------|-------|---------------|-----------|
| Static page | Low | Hosting only | Edits need us |
| WordPress | Medium | Updates, backups, security | Plugin sprawl |
| Page builder | Medium | As above, plus licence | Heavy pages |
| Shopify | Medium | Plan, apps, theme | App cost creep |
| WooCommerce | Higher | WordPress upkeep plus extensions | You own security |

Read the table as "option: build, upkeep, risk". Ask the
operations-manager for the agency's current prices; do not quote
figures from here.

## Shopify or WooCommerce

- **Shopify** when the client wants less to maintain, fast launch,
  hosted checkout and security, and the catalogue is simple to medium.
  Its API is versioned quarterly, with each version supported at least
  12 months. [S28] Checkout changes go through checkout extensibility;
  the old `checkout.liquid` is unsupported for the main steps. [S30]
- **WooCommerce** when the client already runs WordPress content that
  must sit with the shop, needs unusual product logic, or wants to own
  the data and hosting. You carry updates, performance and PCI-related
  hosting duties yourself. [judgment]
- Current stable versions at the check date: WordPress 7.1.5 [S75],
  WooCommerce 11.3.1 [S85]. Recheck before every build.
- Rimal Roastery sits on Shopify; moving would cost more than the
  gain. Stay unless a requirement truly cannot be met.

## Page builders

Use only with a measured budget. Before choosing one: build the
standard landing section on staging and measure weight and the three
vitals on throttled mobile. Reject when the page exceeds 2x the
budget. Do not install two builders. [judgment]

## Hosting for the choice

- Static: a CDN host with atomic deploys and instant rollback; two
  such hosts document it. [S148][S149]
- WordPress: managed hosting with staging, daily backups, PHP 8.3 or
  later (recommended) [S22], and a CDN with a Dubai location. [S39][S122]
- Shopify: hosted; domain and theme only.

## When the standard move is wrong

- A client demands WordPress because "everyone uses it" for a
  three-page campaign: static is cheaper to keep fast and safe.
- A tiny clinic site wants a booking engine, member area and shop:
  split them; do not force one platform.
- Moving platforms mid-campaign: do not; schedule between campaigns.

## Failure modes

- Choosing by what you know rather than the upkeep the client can
  afford. State yearly upkeep in the build file.
- Plugin count above about twenty on WordPress without a reason per
  plugin. [judgment]
