# Standard costing, rate-versus-usage and mix variance

Verified: 2026-12-14

A standard cost is the cost the sheet said a unit would have: the
rate card figure at the sheet date times the counted quantity. The
[variance split](../../frameworks/variance-split.md) already splits
a month into volume, yield, rate, usage and one-offs. This file adds
the rules for updating the standard and the mix part.

## The three textbook parts

For one line with standard rate Rs and quantity Qs, actual Ra, Qa:

- Rate (price) variance = (Ra - Rs) x Qa. Vendor moved or sheet was
  stale.
- Usage (efficiency) variance = (Qa - Qs) x Rs. More runs, seconds
  or tokens than counted.
- Mix variance: with the same total quantity, a shift between lines
  of different unit cost.

Mix for lines i: sum over i of (Qa_i - Qa_total x share_std_i) x
Rs_i. It is zero when actual shares equal standard shares.

## Worked mix (invented)

Standard: 100 runs, 80 still runs at USD 2.00 and 20 film runs at USD
8.00: 80 x 2 + 20 x 8 = USD 320. Actual: 100 runs, 70 and 30, rates
as standard: 70 x 2 + 30 x 8 = USD 380. Rate variance 0; usage (total
runs) 0; mix USD +60: (70 - 80) x 2 + (30 - 20) x 8 = -20 + 80 = 60.
The client asked for more films. The right action is a
[change order](quote-validity-and-change-orders.md) if outside the
signed mix, or a re-count if inside.

## When to update the standard

1. At each [rate-card refresh](../../playbooks/refresh-rate-card.md)
   the standard for new sheets moves to the new rate.
2. A signed package keeps its standard until its validity or term
   ends; its variance is read against that standard, and the drift
   to the current card is shown beside it, not in it.
3. A change of model or route starts a new standard and a new line
   in the [bias log](estimate-calibration.md).
4. Never re-state last month's standard to make a variance vanish.

## Rule, start, depart, trap

- Rule: split rate, usage and mix before explaining a month.
- Start: rate and usage only; add mix when the sheet has two or more
  service types per client.
- Depart: skip mix for a package with a single service type.
- Trap: reading a rate variance as bad when the vendor cut a price;
  it is a saving and the price still follows the sheet.

## Choosing

- Rate and usage only: fits single-service packages. Add mix: fits
  mixed packages and any month where the film share moved.
- Near alternative: report only total variance. Not chosen: it has
  no owner to act on it.
