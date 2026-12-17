# Contingency sized by uncertainty

Verified: 2026-12-14

Contingency is money held for risks inside the scope, never for
scope the client adds later. Size it from how uncertain the budget
is, not as a habit.

Where it is allowed: the agency's cost sheet carries none and the
price is the owner's fixed price with nothing added (owner, LEDGER 4ml;
[price rule](../../frameworks/price-rule.md)). It is a line in a
shoot or licence budget kept apart from the sheet
([budget structure](../g5/production-budget-structure.md)), and a
reporting figure for margin at risk. For the sheet, the same sizing
sets the retry allowance, which is already priced.

## Three ways, in order of preference

1. Simulated: P80 minus the sum of likely values, from the
   [simulation](cost-simulation.md). Used when ranges exist.
2. By class: a percentage of the likely sum from the estimate class
   ([classes](estimate-classes.md)): Class 5 20% to 30%, Class 4
   15% to 20%, Class 3 10% to 15%, Class 2 5% to 10% [judgment]. The
   top of each band for new service routes, the bottom for routes
   with 6 months of actuals.
3. Line-by-line: on each uncertain line only, the retry or reject
   rule ([retries](../../frameworks/retries-and-rejects.md)).

Never apply one flat percentage to fixed lines such as a licence
quote with a stated price.

## Where it sits

- A separate line "contingency", not folded into unit rates, so the
  [variance check](../../playbooks/monthly-variance-check.md) can
  show how much was used.
- Apart budgets: above the fee base, shown to the client as a
  line; unused contingency is returned or shown as unspent, never
  kept as a hidden margin.
- The cost sheet: no line. A hidden contingency is a margin by
  another name ([quotes](../../frameworks/hybrid-shoot-and-quotes.md)).
- Pass-through lines carry none: the supplier's quote is the cost
  ([pass-through](../../frameworks/pass-through-lines.md)).

## Rule, start, depart, trap

- Rule: size from uncertainty, state method and figure.
- Start: by class, then replace with the simulated figure.
- Depart: raise it when a quote has lapsed or a vendor price moved
  more than 10% in 30 days; the sheet's rate was then not current.
- Trap: using contingency to cover the client's change. That is a
  [change order](quote-validity-and-change-orders.md).

## Worked

Apart shoot budget, likely sum USD 244, Class 3 with a new film
route: by class 15% = USD 36.60; simulated P80 gave USD 91.39. The
gap shows the class figure is thin for this film-heavy mix: take the
simulated figure for the contingency line. On the agency sheet the
same USD 91.39 is only the margin-at-risk reading.

## Choosing

- Fits simulated: three or more ranged lines. Fits by-class: a
  first reply with no ranges. Does not fit either: a fully quoted
  sheet of pass-throughs.
- Near alternative: a management reserve held by the owner. Not
  chosen: it is a business decision and no sheet can assume it.
