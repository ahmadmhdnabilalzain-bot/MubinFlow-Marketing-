# Choosing the build

Use when starting a site or page and choosing the technology. Skip when
the client's platform is fixed by contract or existing store.

Map: the pick from "Decision rule"; other platforms from "Choice table";
re-reading sources from "Currentness"; the written choice from "Decision
record"; costs from "Costs to name to the client".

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

## Currentness

At the start of every build, before choosing or coding, re-read the
primary pages and record the date read in the build file. [judgment]

- The official docs and release notes of each chosen framework and
  library: current version, migration notes, deprecations, licence and
  last release. A named library is an option, not a default.
- Browser support: check the feature on Baseline, then the client's
  own analytics for the oldest browser they must serve. [S45716]
- The W3C WCAG 2.2 pages and their Understanding notes, the Core Web
  Vitals pages, Google Search Central guidance, and security advisories
  for each dependency and the platform.
- Code in this pack shows a principle; refresh its syntax from the
  primary docs before copying it.
- Anything not re-read is marked UNVERIFIED in the build file.

## Decision record

When the stack choice is not the obvious row of the rule above, write
one record into the build file. [S45715][judgment]

- Decision: one sentence.
- Context and requirements: what the brief needs (pages, editors,
  personalisation, traffic, languages, budget).
- Options: the two nearest, and why each lost.
- Choice and trade-offs: what we accept.
- Implications: security, performance, operations and cost.
- Risks and owner: who carries them.
- Revisit when: the conditions that would change the choice (editor
  count passes a number, traffic or catalogue outgrows the plan, a
  vendor ends support, the client's team changes).

Repository and lockfile inspection applies only when the host gives
workspace access; otherwise say the build was not inspected.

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

Read the table as "option: build, upkeep, risk". Quote no figure: every
price is held except the two social content packages (4ro, 4vf).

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

We never host or sell hosting (4rz): the account is the client's own;
we give the zip and the set-up guide.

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
