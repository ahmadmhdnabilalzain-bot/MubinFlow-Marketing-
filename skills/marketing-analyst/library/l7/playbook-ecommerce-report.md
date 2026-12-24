# Playbook: monthly ecommerce report

Trigger: month end for an online shop client.

Inputs: store orders export, GA4 or export tables, ad spend by channel,
product cost and delivery cost if the client shares them, sale calendar.

## Steps
1. Freeze the period and currency; state VAT basis and refunds basis.
2. Reconcile orders to GA4 and note the gap and cause
   ([ecommerce pack](ecommerce-reporting-pack.md)).
3. Build tiles, then cuts; recompute ratios from sums.
4. Contribution after ad spend; if costs are missing, say so on the
   page.
5. Compare to the same event last year when a sale fell in the month.
6. Write three findings and one recommendation with the limits
   ([insight writing](../../frameworks/insight-writing.md)).
7. Write it in the language the client chose for the order
   ([Arabic](../g7/arabic-reporting.md)).
8. Aggregates only; check names, phones and filters.

## Quality gate
- Every revenue figure is labelled gross or net, VAT in or out, AED.
- Gap to the store's orders is stated.
- ROAS never appears without contribution or a note why not.
- No cell with fewer than 10 people.

## Failure modes
Sale month against ordinary month; ROAS on gross; platform conversions
mixed with orders; a trend drawn from a few orders.

## Choosing
- Fits: shops with their own store platform. Does not fit: marketplace
  sellers (platform owns orders); use retail-media measurement in the
  `ecommerce` pack.
- Near alternative: the general monthly client report; it lacks
  contribution and the order reconciliation.

## Contribution arithmetic, run 2026-12-14
The Federal Tax Authority page lists VAT at 5 per cent [S14140]; where
registration or treatment is not clear, state neither and go on. Worked on
invented figures, run in code: gross takings AED 118,400 with VAT in; net of VAT
AED 112,762 (VAT AED 5,638); refunds AED 7,350 gross, AED 7,000 net; revenue
after refunds AED 105,762; cost of goods at 42 per cent of that AED 44,420;
delivery AED 6,800; ad spend AED 21,000; contribution after ads AED 33,542. ROAS
on net revenue after refunds is 5.04; on gross takings it prints 5.64, which
overstates by the VAT and refunds. Report the contribution and both bases beside
each other, never the gross ROAS alone.

## Methods
1. **One basis line** at the top: gross or net of VAT, refunds in or out,
   currency, period, time zone.
2. **Recompute ratios from sums**; never average a rate column.
3. **Reconcile orders to analytics** and state the gap and cause.
4. **Contribution waterfall**: revenue, refunds, cost of goods,
   delivery, payment fees, ads; "not known" where the client has not
   shared a cost.
5. **Event-aligned comparison**: the same sale or Ramadan week last
   year, aligned by event.

## Decision rules
1. ROAS never appears without contribution or a stated reason.
2. Sale month never against an ordinary month.
3. Platform conversions never mixed with store orders.
4. Fewer than 10 people in a cell: merge.
5. Costs missing: a "not known" row with an owner, not a guess.

## Traps
- Gross ROAS shown to a board as profit.
- Refunds booked in the month of the refund against orders of another
  month, with no note.
- A basket value moved by one corporate order.
- Free delivery thresholds changed mid-month with no annotation.
- Currency shown without VAT basis.

## Choosing
- Net-of-VAT revenue: fits contribution and ROAS; gross takings fit a
  reconciliation to the till.
- Contribution after ads: fits a client who shares costs; with costs
  missing, report revenue per AED of ad spend with the caveat.
- Own-store report: fits Shopify-type shops; marketplace sellers need
  the platform's own reports.
Choose by what the client will use the report to decide.

Sources: [S14140].
