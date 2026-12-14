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
7. Arabic version if the reader needs it ([Arabic](../g7/arabic-reporting.md)).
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
