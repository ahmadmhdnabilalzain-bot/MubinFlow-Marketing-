# Playbook: set up WooCommerce

Verified: 2026-12-06

**Trigger**: a new WooCommerce shop or a fault in an existing one.
**Inputs**: a working WordPress site per
[WordPress](wordpress-build-maintain.md), catalogue, policies, delivery
and payment decisions.
**Output**: working shop, change log, `qa-report`.

## Facts

- WooCommerce stable is 11.3.1 (listed 2026-11-19). [S85] The
  requirements page recommends PHP 8.3+, MySQL 8.0+ or MariaDB 10.6+;
  minimums for 11.x were not confirmed. [S86]
- High-performance order storage (HPOS) keeps orders in dedicated
  tables, is on by default for new installs, and plugins must declare
  compatibility. [S32]
- The REST API lives at `/wp-json/wc/v3`, uses consumer keys over
  HTTPS with Read, Write or Read/Write permission, and needs pretty
  permalinks. [S33]

## Steps

1. **Install and set up** Woo on a staging copy. Currency AED, country
   UAE, emirates as states, units. Done when the setup wizard's
   store details are correct.
2. **Taxes.** Set "Prices entered with tax" and "Display prices in the
   shop" consistently for the client's registration status (see
   [Gulf commerce](../frameworks/gulf-commerce.md)). [S87]
   Done when product, cart and checkout agree.
3. **Payments.** Gateway plugin from a vetted provider with UAE
   support ([Gulf commerce](../frameworks/gulf-commerce.md)); Cash on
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
   VAT shown.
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
  disabled): check Scheduled Actions status weekly.
- Plugin conflict after an update on the checkout: roll back the
  plugin, not the database, so orders survive.
- Stock oversold during sales: set a hold-stock minutes limit and test
  concurrent baskets.

## Effort

Small shop, 30 products, one gateway, COD: four to seven days.
Monthly care: three hours. [judgment]
