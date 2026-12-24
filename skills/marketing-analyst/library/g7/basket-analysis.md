# Basket, AOV and repeat analysis

Use for e-commerce and retail questions about what is bought together,
what lifts order value and what brings customers back. Unit economics
are in [unit economics](../../../measurement/unit-economics.md).

Decision rule: decompose order value into items per order x price per
item, read rules by lift with a minimum support, and act only on
associations with enough orders and a margin case.

## AOV decomposition
- AOV = items per order x average item price. Report both; a rise from a
  bundle looks like growth but may lower margin.
- Read AOV by median beside mean (heavy tail,
  [descriptive statistics](descriptive-statistics.md)).
- Repeat rate: share of customers with a second order within 90 days of
  the first; time to second order by acquisition channel.

## Association rules
- Definitions: support = share of orders with both items; confidence =
  share of orders with A that also hold B; lift = confidence divided by
  B's share of all orders [S6213].
- Starting point: minimum support 0.5 to 1 percent of orders (at least
  30 orders), lift above 1.2 to be interesting; below 1 means the items
  repel.
- Depart: for few orders (under 2,000 a quarter) list the top pairs and
  read each one.
- Traps: a bestseller appears with everything (high confidence, lift
  near 1); a rule from 8 orders; stock-outs create false "never
  together"; promotions create pairs that vanish at full price.

## Using it
Cross-sell placement, bundles, "bought together" blocks, and which
products to sample. Test with a randomised placement; check incremental
margin, not clicks.

## Choosing
- Pair counts and lift: fits catalogues up to a few hundred items.
- Apriori or FP-growth (mlxtend): fits thousands of items, many orders.
- Category-level baskets: fits sparse catalogues such as fashion.
- Recommendation models: fit large catalogues with history; need a
  platform and are out of scope here.

## Worked figures
Invented: 1,000 orders; item A in 200, item B in 150, both in 60.
Support 0.06, confidence 0.30, lift 2.0 (computed 2026-12-13): the pair
is twice as likely as chance, and 60 orders clear the 30-order floor.

Sources: [S6213].
