# Verification note: ecommerce pack

Branch `claude/kb-ecommerce`. Shared pack, built 2026-12-06 to
`docs/standards/knowledge-pack.md` and `docs/briefs/ecommerce.md`.

## What was built

- `skills/ecommerce/`: `SKILL.md` (router), 17 topic files, `sources.md`
  with 33 sources.
- `evals/ecommerce/questions.md`: 24 factual questions with answers and
  the file that holds each.

## Coverage map (brief topic to file)

1. UAE landscape: `uae-landscape.md`
2. Platform choice: `store-platforms.md`
3. Payments: `payments.md`
4. Store structure: `store-structure.md`
5. Product page: `product-page.md`
6. Marketplace listings: `marketplace-listings.md`
7. Product feeds: `product-feeds.md`
8. Pricing and promotions: `pricing-promotions.md`
9. Checkout: `checkout.md`
10. Delivery and returns: `delivery-returns.md`
11. Retention: `retention.md`
12. Store KPIs and unit economics: `unit-economics.md`
13. Marketplace advertising: `marketplace-advertising.md`
14. Selling across the Gulf: `gcc-selling.md`
15. Seasonal playbooks: `seasonal-playbooks.md`
16. Reviews and user content: `reviews-ugc.md`
17. Customer service: `customer-service.md`

## Checks

Run `node tools/validate-pack.mjs skills/ecommerce` and
`node tools/check-lines.mjs`; results are recorded in the lead's
review. Links to `measurement`, `compliance` and `uae-market` are
deferred until those packs merge.

## What remains

- Provider fee schedules for payment gateways and pay-later are quoted
  on request by the providers and are not in the pack.
- Marketplace ranking signals, other GCC countries' customs rules,
  festival registration rules and social catalogue requirements are
  tagged `[unverified]` or `[judgment]` where not confirmed on a page.
- Three-week return period under UAE Decree-Law 14 of 2023 is tagged
  [unverified]: it rests on a
  secondary source; the official text was not reachable.

## Mastery build (2026-12-10)

Unit: marketplace and quick-commerce advertising.

- Amazon Ads (Sponsored Brands, display ads, DVA+, Attribution, Marketing
  Cloud): `amazon-ads.md`.
- noon ads (products, rank and bids, budget, attribution, incentives):
  `noon-ads.md`.
- talabat and talabat mart, Careem, Carrefour, Lulu:
  `quick-commerce-retail-media.md`.
- Closed-loop against blended return, incrementality check, off-site
  retail media, feeds: `retail-media-measurement.md`.
- Existing file `marketplace-advertising.md` updated with the noon bid
  kinds and links; evals Q17 revised, Q25 to Q35 added.

Still to measure: the incrementality test has no result yet; talabat,
Careem Quik and Lulu formats and prices were not found on public pages;
Amazon UAE attribution windows for sponsored ads and any UAE minimums
for display and DVA+ are unconfirmed.
