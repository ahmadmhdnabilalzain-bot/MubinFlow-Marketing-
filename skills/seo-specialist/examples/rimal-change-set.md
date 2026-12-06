# On-page and technical changes to implement (`seo-change-set`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `seo-audit` v1, `keyword-map` v1
- Sign-off: `performance-lead`, 2026-12-09
- Release: Omar, 2026-12-14, level 1

## Scope and purpose
- Change set id and class: CS-02; content, template and indexing, on
  `rimalroastery.example` (Shopify).
- Answers: findings F-03 (22,000 parameter URLs) and F-05 (category pages
  without copy); clusters K-02 whole bean coffee uae, K-05 gift coffee box.
- Planned launch: 2026-12-14, applied by `web-developer`.
- Test or rollout: test on 70 product pages; the rest is a rollout.

## Changes
| Id | Page | Change | Priority | Effort |
|----|------|--------|----------|--------|
| CR-01 | /collections/whole-bean-coffee | Title, H1, intro | 1 | 2 h |
| CR-02 | /collections/gift-boxes | Title, dates, sitemap | 2 | 2 h |
| CR-03 | Product template | Title pattern, markup | 3 | 6 h |
| CR-04 | robots.txt | Disallow filter parameters | 4 | 1 h |

## Field changes
- CR-01 title: "Whole Bean Coffee – Rimal Roastery" to "Fresh Roasted
  Whole Bean Coffee UAE | Rimal Roastery"; cluster K-02.
- CR-01 H1: "Whole bean coffee" to "Whole bean coffee, roasted in
  Dubai"; K-02.
- CR-01 body: none to a 150-word intro linking to the brewing guide;
  finding F-05.
- CR-01 Arabic title on the paired page: English text to حبوب قهوة كاملة
  محمصة طازجة في الإمارات | رمال (freshly roasted whole bean coffee in the
  UAE | Rimal); K-02.
- CR-02 title: "Gift boxes" to "Coffee Gift Box Dubai and UAE | Rimal
  Roastery"; K-05.
- CR-02 body: no dates to Eid and December delivery dates; K-05.
- CR-03 title: "{Product}" to "{Product} {Roast} Coffee {Weight} |
  Rimal"; finding F-03.
- CR-04 robots: allows filters to disallow sort_by, filter. and q=;
  finding F-03.

## Template rules
- Product title pattern: product, roast, weight, brand; five rendered
  samples reviewed; a name over 70 characters drops the weight first.
- Product markup: name, images, brand, Offer with price in AED and stock
  status, shipping; no star rating until real reviews display.
- Edge cases: missing roast field uses the origin; Arabic products use
  the Arabic name and the paired English URL.

## Redirects
| Old URL | New URL | Status | Reason |
|---------|---------|--------|--------|
| /collections/ramadan-2025 | /collections/gift-boxes | 301 | Retired |

## Do not touch
- /products/ethiopia-guji-250g: position 2 for its head term, good CTR.

## Checks and rollback
- Checks: change-set review checklist, run by `seo-specialist` on
  staging and again within an hour of launch.
- Rollback: restore the theme file within an hour; `web-developer`
  reverts titles if non-brand clicks fall 15 per cent below forecast
  for two weeks with no external cause.

## Measurement
- Metric: non-brand clicks to 70 changed product pages against 70
  matched controls; window 2026-12-14 to 2027-01-25; the gifting peak
  week is not read.
- Decision rule: keep if the variant is above forecast and the interval
  excludes zero; extend four weeks if inconclusive.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Intro copy for category pages (150 words each) | `copywriter` | 2026-12-10 |
| Theme revert tested on staging | `web-developer` | 2026-12-12 |
| Client approval of the intro copy | Layla, founder | 2026-12-11 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Apply CR-01 to CR-04, send the `qa-report` | 2026-12-14 |
| `copywriter` | Write category intros, brief B-05 | 2026-12-10 |
