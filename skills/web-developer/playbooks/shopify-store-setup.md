# Playbook: set up and customise a Shopify store

Verified: 2026-12-14 (Shopify developer pages re-read; ids S16100
to S16106; Markets and Hydrogen S17700 to S17702; the Payments
country page refused a read, S17707)

**Trigger**: a new store, a theme change, or app, checkout or market
changes (Rimal Roastery).
**Inputs**: products and images, brand assets, policies, delivery and
payment decisions from the client, `measurement-plan`.
**Output**: working store, change log, `qa-report`.

## Facts that shape the work

- Themes use the Online Store 2.0 structure: JSON templates containing
  sections, sections containing blocks, section groups for header and
  footer, plus snippets. [S83]
- Admin API versions are released quarterly (YYYY-MM) at 5pm UTC on
  the first day of the quarter. Each stable version is supported for
  at least 12 months and stays accessible until the 16th of the same
  month a year on (2026-10 until 2027-10-16). Read 2026-12-14: 2026-10
  is the latest stable and 2027-01 is a release candidate. [S28][S16100]
- A request for a retired version is not refused; it is answered by
  the oldest accessible stable version, so a pinned old version can
  change behaviour without an error. [S16100]
- The old `checkout.liquid` is unsupported for the information,
  shipping and payment steps; use checkout extensibility (UI
  extensions, Functions, web pixels). [S30]
- Script tags on thank-you and order-status pages were sunset on
  2025-08-28 for Plus and 2026-08-26 for non-Plus; conversion tags
  there must move to pixels. Read again 2026-12-14: both dates have
  passed, so every store is now past the sunset. [S30][S16101]
- Theme code can be synced with GitHub; edits made in the admin are
  always committed back to the branch. [S31]

## Limits to design inside

Read from Shopify's own pages on 2026-12-14.

- Theme structure: a JSON template or section group renders up to 25
  sections, and each section up to 50 blocks. A landing page that
  needs more is split across templates or sections that hold more
  per block. [S16102]
- Theme speed: a theme entering the Theme Store must average a
  Lighthouse performance score of at least 60 across the home,
  product and collection pages. Treat 60 as the floor Shopify itself
  accepts, not as our target; our target is the
  [performance budget](../frameworks/performance-budget.md). [S16103]
- Platform: Shopify's CDN is backed by Cloudflare and serves files
  minified and compressed with Brotli and gzip, so do not add a
  second CDN in front of a Shopify store without a reason. [S16104]
- App weight: a Built for Shopify app must not lower the storefront
  Lighthouse performance score by more than ten points. Use the same
  ten points as our own rule when a client app is not badged: run
  Lighthouse with and without it. [S16105]
- API limits: rate limits differ by API and by plan and follow a
  leaky bucket that refills at a restore rate; a burst is allowed if
  the average stays under it. The figures by plan, the 1,000-point
  query cap and the bulk-operation limits are in [platform limits](
  ../frameworks/platform-limits.md); do the arithmetic there before
  a bulk job. [S16106][S34001]

## Steps

We take no token or staff access and never install on the client's
store (4dv, 4rz): we hand over a theme zip and a guide, and the client's
people do each step below on their store (4qt).

1. **Settings first.** Store currency AED; timezone; tax-inclusive
   prices if the client sells to consumers
   (Settings > Taxes and duties) [S81]; shipping zones by emirate;
   policies pages (returns, shipping, privacy) from the client.
   Done when a test cart shows the final AED total. See
   [UAE commerce](../frameworks/gulf-commerce.md).
2. **Payments**: Shopify Payments lists the United Arab Emirates among
   supported countries [S79] (the page showed a bot check on
   2026-12-14 and the render tool returned nothing; the 2026-12-06
   reading stands [unverified] [S17707]); add pay-later
   and COD per UAE commerce.
   Done when each method completes a test order.
3. **Theme.** A maintained theme is plumbing only: design layout,
   type, colour and story for this client, none of its stock look
   (4tj). Start from a maintained theme; duplicate the live theme
   before editing; work in a development theme via the CLI:
   `shopify theme dev` to preview, `shopify theme check` to lint, and
   `shopify theme push` only to a development theme (it can overwrite
   remote files). [S29] Put the theme in Git. [S31]
4. **Apps**: each app passes [vet an app](vet-app-or-plugin.md). The
   Built for Shopify badge means the app met published criteria on
   safety, performance, ease of use and usefulness, reviewed yearly; it
   is a positive signal, not proof. [S84]
5. **Languages and markets.** Use Markets for local pricing and
   translated content. [S82] A market is a group of buyers matched by
   conditions (location, retail location, company location), not by
   geography alone; markets nest and inherit from their parents, and a
   buyer who matches several gets the most specific one. Market IDs
   and handles are not stable identifiers for targeting: use market
   metafields. Never show visitors the merchant's own market names.
   Read 2026-12-14 on the developer page; the help-centre pages
   (pricing, translation) showed a bot check [S17700][unverified].
   Whether the chosen theme supports right to left was not confirmed
   from documentation; test the theme with real Arabic before buying
   or committing. [unverified]
   Follow [bilingual RTL](bilingual-rtl-pages.md).
6. **Tracking.** Use the store's customer events or pixel settings, the
   tag manager and server-side events where planned; the thank-you
   step is where purchase fires; test one real order per payment
   method. [tracking](tracking-implementation.md)
7. **Speed.** Remove unused apps and their theme code; compress
   images; keep app scripts to the
   [budget](../frameworks/performance-budget.md).
8. **QA and launch** with [pre-launch QA](pre-launch-qa.md): test
   orders, emails, invoices, refund, COD confirmation, discount code,
   abandoned checkout.

## Program access

- Admin API and Shopify CLI are for our own test store only; no client
  token is taken (4dv, 4rz). 

## Decision points

- **Plus-only features** (checkout customisation depth): confirm the
  client's plan before promising a checkout change. [S30]
- **App or custom code?** If an app adds script to every page for one
  small feature, write the feature in the theme (Tier 2 change).
- **Subscriptions** (Rimal Roastery's subscription is 18% of revenue):
  use a maintained subscription app and test renewals and the pause flow;
  tell the crm-email-specialist the event names.

## Failure modes

- Editing the live theme directly; no way back. Duplicate first.
- App uninstalled but its code remains in the theme (slow, errors).
- Two Meta or Google tags: the app's and the manual one: duplicate
  events. Search source for each pixel ID.
- Theme update overwrites custom edits: keep edits in version control.

## Effort

New store, 30 products: three to five days. Theme change with Arabic:
three to six days. The client's own monthly care: about two hours; we sell
no care plan (4qt). [judgment]

## Choosing

- **Maintained theme with edits, or a custom theme**: a maintained
  theme as plumbing, newly designed (4tj), for catalogues under a few hundred
  products; custom Liquid sections only for a layout the theme cannot reach.
- **Shopify Payments, or a third-party gateway**: Shopify Payments where
  the plan lists the UAE; a UAE gateway app when the client needs a
  local method; read the plan page the same day, because lists move.
- **App, or theme code**: theme code for display; an app for reviews,
  subscriptions, loyalty and shipping, each vetted by
  [vet an app](vet-app-or-plugin.md).
- **Markets: one store, or two**: one store with Markets and the chosen
  languages (5bf) unless tax or legal entity differ. For a
  UAE-only shop, one market is enough; add a child
  market only when price, catalogue or domain differ. [S17700]
- **Checkout**: use checkout extensibility; never plan on
  `checkout.liquid` for the information, shipping or payment steps
  [S30].
- **Theme sections or a new template**: stay inside 25 sections and
  50 blocks per section; when a page nears that, split it by purpose
  rather than nesting more blocks. [S16102]
- **Pin an API version, or follow the latest**: pin the latest stable
  and move each quarter; the fall-forward rule means an old pin does
  not fail loudly. [S16100]
- **Install an app, by weight**: keep it only if the Lighthouse
  performance score drops by under ten points with it on. [S16105]
- **Trap**: pixels pasted into the theme that the sunset of script tags
  on order-status pages removes; use customer events.
