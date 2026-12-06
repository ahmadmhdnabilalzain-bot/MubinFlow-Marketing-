# On-page and technical changes to implement (`seo-change-set`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `seo-audit` v1, `keyword-map` v1
- Sign-off: `performance-lead`, 2026-12-09
- Release: Omar, 2026-12-14, level 1

Example of the [template](../templates/seo-change-set.md).
Store `rimalroastery.example`
on Shopify. Figures illustrative.

## Header

Change set CS-02, author SEO specialist, implementer web-developer.
Class: content, template and indexing. Planned launch 2026-12-14, review
on 2026-01-18 (after the December gifting peak, so read it against last
year's curve). It is a test on product titles.

## Why this set

Answers findings F-03 (parameter URLs: 22,000 crawled), F-05 (category
pages without copy) and clusters K-02 "whole bean coffee uae" and K-05
"gift coffee box dubai" from the `keyword-map`. Expected effect:
cleaner crawl; more impressions on K-02 and K-05 within 6 to 10 weeks,
medium confidence [judgment].

## Change rows

### CR-01 Category: Whole bean coffee
- URL: `/collections/whole-bean-coffee`
- Title: from "Whole Bean Coffee – Rimal Roastery" to "Fresh Roasted
  Whole Bean Coffee UAE | Rimal Roastery".
- Description: from empty to "Roasted in Al Quoz and delivered across
  the UAE within five days of roasting. Single origins and blends,
  free delivery over AED 150." (the offer must match the live terms).
- H1: "Whole bean coffee, roasted in Dubai".
- Body: add a 150-word intro above the grid: roast-to-door freshness,
  how to choose by roast level, link to the brewing guide and
  subscription. Written by the copywriter, client approval by Layla.
- Internal links in: add to the main menu; link from three blog posts
  with anchor "whole bean coffee" and "freshly roasted beans".
- Structured data: BreadcrumbList.
- Language pair: `/ar/collections/whole-bean-coffee` exists with the
  title untranslated English; replace with Arabic:
  "حبوب قهوة كاملة محمصة طازجة في الإمارات | رمال" (freshly roasted whole
  bean coffee in the UAE, with the Arabic brand name Rimal).
- Checks: title 58 characters, within the width heuristic
  ([titles](../frameworks/titles-media.md)).

### CR-02 Gift box
- URL: `/collections/gift-boxes`. Title: "Coffee Gift Box Dubai and UAE |
  Rimal Roastery". Add Eid and December delivery dates visible on the
  page (dated). H1 and intro as above. Add the page to the sitemap
  (it is missing) and the home page gift link.

## Template rules

- Product title pattern: "{Product} {Roast} Coffee {Weight} | Rimal".
  Sample of five rendered titles reviewed, including a long product name
  that exceeds 70 characters: the rule drops the weight first.
- Product schema: name, images, brand, Offer with price in AED and
  availability from stock; shipping details; omit rating until real
  reviews display. [S37]
- Parameter handling: disallow `?sort_by=`, `?filter.` and `?q=` in
  robots.txt; canonicals on collection pages stay self-referencing; keep
  filtered URLs out of internal links and the sitemap. Three filter
  combinations with demand become clean pages in CS-03.
  [S10]
- Pagination: `?page=n` crawlable links; each page self-canonical;
  "Page n" added to page titles from page 2. [S9]

## Redirect map

Two retired gift collections: `/collections/ramadan-2025` to
`/collections/gift-boxes` with 301, one hop. [S12]

## Do not touch

`/products/ethiopia-guji-250g` (position 2 for its head term, good CTR).

## Pre-launch checks and rollback

Run the [change-set review](../checklists/change-set-review.md): the
store's theme file revert is available within an hour; if non-brand
clicks to changed pages fall more than 15 per cent below forecast with
no external cause for two weeks, revert titles only.

## Measurement

Metric: non-brand clicks to 70 changed product pages against 70 matched
controls (the test in [testing](../frameworks/forecasting-testing.md)),
six weeks from launch. Keep if the variant is above forecast with an
interval excluding zero; extend four weeks if inconclusive. Not read
during the gifting peak week itself.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Theme revert tested on staging | web-developer | 2026-12-12 |
| Gifting-peak week excluded from the read | seo-specialist | 2027-01-18 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Apply CR-01, CR-02, templates, redirect | 2026-12-14 |
| `web-developer` | Send `qa-report`; SEO confirms its section | 2026-12-15 |
| `copywriter` | Category intros (150 words each) | 2026-12-10 |
