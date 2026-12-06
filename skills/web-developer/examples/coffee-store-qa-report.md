# Pre-launch QA: tracking, links, speed, access (`qa-report`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-05
- Author: `web-developer`
- Status: signed off
- Built from: `landing-page-build` v1 (gift-box collection, Shopify
  theme v2026.12.1), `landing-page-spec` v1, `measurement-plan` v2
- Reviews: `seo-specialist`: agree, 2026-12-05; `cro-specialist`: change,
  2026-12-05
- Sign-off: `operations-manager`, 2026-12-06

## Scope
- Staging theme preview, 2026-12-05, tester `web-developer`.
- URLs: /collections/gift-boxes, 3 product pages, cart, checkout, and
  the Arabic versions.
- Not tested: live card payment (one refunded order after a person
  releases the theme).

## Result
- Pass with accepted defects: 0 blocker, 1 major, 3 minor.

## Devices and browsers
- iPhone 15 Safari 375 px: pass. Android mid-range Chrome 360 px:
  pass. iPad 768 px: pass. Desktop Chrome and Safari 1280 px: pass.

## Links and buttons
- 214 links crawled; 2 external 403 (firewall), opened by hand: fine.
- WhatsApp link opens with the pre-filled text on iPhone and Android.

## Forms
- Gift message saves to the order note: pass in Arabic and English.
- Discount code: pass. Failed card returns to the cart, items kept.
- Cash on delivery: confirmation message sent within 60 s: pass.
- Pay-later widget on the product page loads in Arabic: pass.

## Tracking
- view_item, add_to_cart, begin_checkout, purchase: each once in Tag
  Assistant and the analytics debug view; Meta test events show
  purchase once with the same event_id as the server event, so
  de-duplication works. With consent denied: no ad events. Reload on
  the order status page: purchase does not fire again.
- Minor defect fixed and retested: the Google Ads purchase tag lacked
  the currency in one path.

## Speed
- Collection page, throttled mobile: LCP 2.9 s (target 2.5 s), CLS
  0.04, weight 1.4 MB against a 1.5 MB budget, 61 requests. Cause: a
  310 KB JPEG hero; AVIF at about 70 KB proposed. Field status: Not
  known: read after release.

## Accessibility
- Automated scan: missing alt on 6 gift-box images and a 4.1:1 caption
  (both fixed; caption now 4.6:1); the sticky bar hid focused links
  (fixed). Keyboard and 200% zoom pass.

## Language and direction
- Arabic: arrows mirrored; prices keep Western digits; one Latin
  product name inside an Arabic sentence renders correctly with bdi.

## Search basics
- Titles and canonicals present; hreflang en and ar reciprocal;
  collection in the sitemap.

## Security and privacy
- HTTPS, no mixed content; script register updated (6 scripts, each
  with an owner); cookies after reject are essential only.

## Content match
- Prices VAT-inclusive; cart, checkout and email totals identical on 3
  test orders (one at AED 138).

## Rollback
- Duplicate of the live theme saved before publishing; publishing the
  duplicate rolls back in 3 minutes; tested on staging: yes.

## Defects
| Id | Severity | Where | Evidence | Owner | Status |
|----|----------|-------|----------|-------|--------|
| D1 | major | hero | LCP 2.9 s | `web-developer` | accepted |
| D2 | minor | Ads tag | helper log | `web-developer` | fixed |
| D3 | minor | alt text | scan | `web-developer` | fixed |
| D4 | minor | sticky bar | keyboard | `web-developer` | fixed |

## Automated UX checks
- Run 2026-12-05 on 5 pages, 4 widths, 2 languages: no horizontal
  scroll; the 2 flagged links were firewall false alarms; lab vitals
  as in Speed.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| D1 hero to AVIF 70 KB, accepted for release | `web-developer` | 2026-12-07 |
| Real card test, one refunded order | `web-developer` | 2026-12-06 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | start the gift campaign once released | 2026-12-06 |
| `cro-specialist` | read the speed and accessibility results | 2026-12-08 |
| `seo-specialist` | read the search basics and crawl results | 2026-12-08 |
| `marketing-analyst` | use the tracking test log | 2026-12-08 |
