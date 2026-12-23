# @payroll/marketing-site-shop

A small shop for a client's own site (rival gap rv-site-shop, closes
website rows lovable.cap25 and wix.cap36). A product list, a cart, a
checkout page, orders and refunds. UAE only (`LEDGER.md` 4fq): AED in
whole fils, the seven emirates, +971 mobiles, English and Arabic.

## What is the client's, never ours

- **Price**: read from the client's row, stated and dated; none is
  made up (4ro). `catalog.ts`.
- **Delivery fee**: the client's, per emirate; an emirate not listed is
  not served. `checkout.ts`.
- **Merchant account**: the client's own; a door that pays elsewhere is
  refused. `payment.ts`.
- **Refund rule**: the client's window and exclusions; no rule, no
  checkout. `checkout.ts`, `refund.ts`.
- **Refund approval**: the client owner; the shop never refunds alone.
  `refund.ts`.
- **Tax treatment**: the client's; the shop adds no tax line and makes
  no claim.

## Stock

The client's count is read, never changed. What orders have taken is
kept in one ledger, written only over the version read, so two servers
on one store cannot sell the same item (`stock.ts`). `inStock` gives
the catalogue with what is left, for the cart and the pages. When the
client states a new count, what was already delivered drops out.

## Unpaid orders

An online order not paid in 30 minutes lets its stock go
(`expireOrders`, `expiry.ts`); money that arrives afterwards is given
back. With no payment account of the client's own, an order is paid on
delivery and is not released.

## Card data

None is asked for, kept or logged. The checkout page has no card field;
the card is entered on the payment door's hosted page. If a buyer types
a card number into any field, the form is refused whole
(`card-guard.ts`). An order keeps the door's own reference and nothing
else about payment.

## The payment door

`PayDoor` (`payment.ts`) is the seam: `begin`, `status`, `refund`, and
`account()`, which must equal the client's `merchant.accountRef`. Only
the door's word says an order is paid. A real merchant account waits for
the owner (4uo); `recorded-door.ts` is the recorded stand-in (4sm).

## Run it

`pnpm --filter @payroll/marketing-site-shop test`, and the live run:
`node --import tsx packages/site-shop/scripts/live-run.ts`.
