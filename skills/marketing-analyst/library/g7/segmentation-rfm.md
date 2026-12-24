# Customer segmentation: RFM and clusters

Use when "all customers" hides who buys, who is lapsing and who is worth
contacting. Cohorts and lifetime value are in
[cohort, LTV and funnel](../../frameworks/cohort-ltv-funnel.md). Personal
data rules are in
[personal-data reports](../../frameworks/personal-data-reports.md).

Decision rule: start with RFM because anyone can read it; move to
clusters only when RFM leaves a large middle that behaves differently;
every segment needs a size, a profile and one action, or it is dropped.

## RFM
- Rule: recency (days since last order), frequency (orders in the
  window) and monetary value (AED) each scored 1 to 5 by quintile;
  recency is scored high for recent.
- Starting point: a 12-month window for retail, 24 months for high
  ticket; rank before cutting (`rank(method="first")`) so ties do not
  break the quintiles.
- Do not use 125 cells. Collapse to 6 to 9 named groups: Champions
  (R 4-5, F 4-5), Loyal, Promising, New, At risk (R 1-2, F 3-5), Lost
  (R 1, F 1-2), Needs attention.
- Depart: with fewer than about 1,000 buyers, use terciles or three
  hand-set bands; quintiles on 300 customers give 12 per cell.
- Trap: most customers buy once; frequency scores tie at 1. Use "bought
  once" as its own group and score the rest.

## Clusters (k-means and others)
- Rule: scale features (log money, then standardise), choose k by the
  silhouette score and by whether the groups are describable, not by
  the score alone [S6202].
- Starting point: 4 to 8 features, k from 3 to 7, ten random starts, fixed
  seed, rerun on a later month to test stability.
- Depart: for odd shapes or noise points use DBSCAN or HDBSCAN [S6202];
  for mixed data (categories and numbers) use k-prototypes or cluster
  after reducing.
- Trap: clusters that only restate spend; unstable groups that change
  every refit; segments no one can act on.

## Profile every segment
Size, share of revenue, average order, repeat rate, top category,
channel mix, language of contact (Arabic or English), and the action:
win back, upsell, protect, or leave alone.

## Choosing
- RFM: fits retail, e-commerce, F&B loyalty with repeat purchase; not
  one-off purchases such as a villa.
- Value tiers (top 10, 20, 70 percent of revenue): fits B2B accounts and
  few customers.
- k-means: fits 5,000 or more customers with rich behaviour data.
- Needs-based (survey) segments: fits positioning; cannot be rebuilt
  from CRM alone.

## Own run on 2026-12-13
pandas and numpy, 1,000 invented customers: quintile scores gave 25
non-empty recency and frequency cells; "R at least 4 and F at least 4"
held 17 percent of customers. Real data was not used.

Sources: [S6202], [S6217].
