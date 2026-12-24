# Playbook: set up WooCommerce

Verified: 2026-12-06

**Trigger**: a new WooCommerce shop or a fault in an existing one.
**Inputs**: a working WordPress site per
[WordPress](wordpress-build-maintain.md), catalogue, policies, delivery
and payment decisions.
**Output**: working shop, change log, `qa-report`.

## Facts

- WooCommerce stable is 11.3.2, updated 2026-12-10, per the WordPress.org
  plugin directory feed read on 2026-12-14; its header asks for
  WordPress 7.0, PHP 7.4 as the floor, and lists WordPress 7.1.5 as
  tested. [S14800] The earlier read was 11.3.1. [S85] The
  requirements page recommends PHP 8.3+, MySQL 8.0+ or MariaDB 10.6+;
  minimums for 11.x were not confirmed. [S86]
- High-performance order storage (HPOS) keeps orders in dedicated
  tables, is on by default for new installs, and plugins must declare
  compatibility. [S32]
- The REST API lives at `/wp-json/wc/v3`, uses consumer keys over
  HTTPS with Read, Write or Read/Write permission, and needs pretty
  permalinks. [S33]

Limits to design inside: [platform limits](
../frameworks/platform-limits.md) holds the Store API rate limit
(off by default, 25 per 10 s) and the Action Scheduler defaults (30 s,
batch of 25, one batch). [S34005][S34006]

## Steps

1. **Install and set up** Woo on a staging copy. Currency AED, country
   UAE, emirates as states, units. Done when the setup wizard's
   store details are correct.
2. **Taxes.** Set "Prices entered with tax" and "Display prices in the
   shop" consistently for the client's registration status (see
   [UAE commerce](../frameworks/gulf-commerce.md)). [S87]
   Done when product, cart and checkout agree.
3. **Payments.** Gateway plugin from a vetted provider with UAE
   support ([UAE commerce](../frameworks/gulf-commerce.md)); Cash on
   Delivery under offline payments, limited to chosen shipping
   methods; COD orders stay Processing until paid. [S88]
4. **Shipping.** Zones by emirate, rates or carrier plugin; delivery
   notes; cut-off times.
5. **Checkout fields.** Remove postcode as required; add emirate,
   area, building, notes and a second phone; validate phones to
   E.164. [uae](../uae.md)
6. **Compatibility.** Before each extension, check it declares HPOS
   compatibility; reject if not. [S32]
7. **Performance.** Disable cart fragments on pages without a cart,
   cache everything except cart, checkout and account, use object
   caching if the host offers it, compress images. Done when product
   pages meet the [budget](../frameworks/performance-budget.md).
8. **Tracking**: purchase event with value and currency, items,
   `event_id`; see [tracking](tracking-implementation.md); test with
   real orders.
9. **Emails and invoices**: branded, bilingual if the store is,
   VAT shown only if the client is VAT registered.
10. **QA** per [pre-launch QA](pre-launch-qa.md): guest and account
    checkout, coupon, refund, failed payment, COD, stock change.

## Decision points

- **Caching rule for logged-in or cart users**: never cache cart,
  checkout or account pages.
- **Extension vs custom code**: extension for payments, shipping and
  subscriptions; custom code for small display changes in a child theme.
- **Staging data**: use a copy with customer data removed.

## Failure modes

- Gateway in test mode left on after launch.
- Orders stuck because a scheduled-actions job stopped (host cron
  disabled): the guide tells the client to check Scheduled Actions weekly (4rz).
- Plugin conflict after an update on the checkout: roll back the
  plugin, not the database, so orders survive.
- Stock oversold during sales: set a hold-stock minutes limit and test
  concurrent baskets.

## Effort

Small shop, 30 products, one gateway, COD: four to seven days.
The client's own monthly care: about three hours; we sell no care plan
(4qt). [judgment]

## Choosing

- **WooCommerce, or Shopify**: WooCommerce when the client owns a
  WordPress site, needs custom checkout logic or a local gateway that
  lacks a Shopify app, and has someone to keep it patched; Shopify for
  a catalogue under a few thousand products with no one to maintain
  hosting (see [Shopify set-up](shopify-store-setup.md)). Does not fit:
  a client who cannot name who applies monthly updates.
- **Gateway plugin, or a custom integration**: plugin always, from a
  vendor whose own page lists UAE support that day; custom only for a
  workflow no plugin covers, with a webhook test plan.
- **Extension, or code in a child theme**: extension for payments,
  shipping rules and subscriptions; child-theme code for display
  changes. A plugin that declares no HPOS compatibility is refused.
- **Cache hard, or lightly**: hard for catalogue pages; never cart,
  checkout or account; test with a logged-in user and a full basket.
- **Run stable minus one for a shop in peak season**: update on
  staging the week before a sale, then freeze. [judgment]
- Trap: reading the plugin header's PHP floor as the recommended
  version; host on the version the requirements page recommends.
