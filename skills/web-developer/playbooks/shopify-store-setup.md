# Playbook: set up and customise a Shopify store

Verified: 2026-12-06

**Trigger**: a new store, a theme change, or app, checkout or market
changes (Rimal Roastery).
**Inputs**: products and images, brand assets, policies, delivery and
payment decisions from the client, `measurement-plan`.
**Output**: working store, change log, `qa-report`.

## Facts that shape the work

- Themes use the Online Store 2.0 structure: JSON templates containing
  sections, sections containing blocks, section groups for header and
  footer, plus snippets. [S83]
- Admin API versions are released quarterly (YYYY-MM), each supported
  for at least 12 months; the latest stable is 2026-10. [S28]
- The old `checkout.liquid` is unsupported for the information,
  shipping and payment steps; use checkout extensibility (UI
  extensions, Functions, web pixels). [S30]
- Script tags on thank-you and order-status pages were sunset on
  2025-08-28 for Plus and 2026-08-26 for non-Plus; conversion tags
  there must move to pixels. [S30] Recheck before relying on this.
- Theme code can be synced with GitHub; edits made in the admin are
  always committed back to the branch. [S31]

## Steps

1. **Settings first.** Store currency AED; timezone; tax-inclusive
   prices if the client sells to consumers
   (Settings > Taxes and duties) [S81]; shipping zones by emirate;
   policies pages (returns, shipping, privacy) from the client.
   Done when a test cart shows the VAT-inclusive total. See
   [UAE commerce](../frameworks/gulf-commerce.md).
2. **Payments**: Shopify Payments lists the United Arab Emirates among
   supported countries [S79]; add pay-later and COD per UAE commerce.
   Done when each method completes a test order.
3. **Theme.** Start from a maintained theme; duplicate the live theme
   before editing; work in a development theme via the CLI:
   `shopify theme dev` to preview, `shopify theme check` to lint, and
   `shopify theme push` only to a development theme (it can overwrite
   remote files). [S29] Put the theme in Git. [S31]
4. **Apps**: each app passes [vet an app](vet-app-or-plugin.md). The
   Built for Shopify badge means the app met published criteria on
   safety, performance, ease of use and usefulness, reviewed yearly; it
   is a positive signal, not proof. [S84]
5. **Languages and markets.** Use Markets for local pricing and
   translated content. [S82] Whether the chosen theme supports right to
   left was not confirmed from documentation; test the theme with
   real Arabic before buying or committing. [unverified]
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

- Admin API (GraphQL) and Shopify CLI let a program manage products,
  orders, themes and metafields with an app token; use a custom app with
  the narrowest scopes and a pinned API version. [S28][S29]
- Never store the token in the theme.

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
three to six days. Monthly care: two hours. [judgment]

## Choosing

- **Maintained theme with edits, or a custom theme**: a maintained
  theme and its settings for catalogues under a few hundred products;
  custom Liquid sections only for a layout the theme cannot reach.
- **Shopify Payments, or a third-party gateway**: Shopify Payments where
  the plan lists the UAE; a UAE gateway app when the client needs a
  local method; read the plan page the same day, because lists move.
- **App, or theme code**: theme code for display; an app for reviews,
  subscriptions, loyalty and shipping, each vetted by
  [vet an app](vet-app-or-plugin.md).
- **Markets: one store, or two**: one store with Markets and Arabic
  and English translations unless tax or legal entity differ.
- **Checkout**: use checkout extensibility; never plan on
  `checkout.liquid` for the information, shipping or payment steps
  [S30].
- **Trap**: pixels pasted into the theme that the sunset of script tags
  on order-status pages removes; use customer events.
