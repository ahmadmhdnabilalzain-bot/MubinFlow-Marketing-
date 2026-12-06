# Example: qa-report, Rimal Roastery

Fictional client from the fixture list. Numbers are invented.

```
# QA report (`qa-report`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-05
- Author: `web-developer`
- Status: in review
- Built from: `landing-page-build` v1 (gift-box collection, Shopify
  theme v2026.12.1), `measurement-plan` v2
- Reviews: `marketing-analyst`: agree, 2026-12-05
- Sign-off: pending, `operations-manager`

## 1. Scope
- Staging theme preview, 2026-12-05, tester: web-developer.
- URLs: /collections/gift-boxes, 3 product pages, cart, checkout, the
  Arabic versions.
- Not tested: live card payment (planned after a person releases, one
  refunded order).

## 2. Result in one line
- Pass with accepted defects: 0 blocker, 1 major, 3 minor.

## 3. Devices and browsers
- iPhone 15 Safari 375 px: pass. Android mid-range Chrome 360 px: pass.
  iPad 768 px: pass. Desktop Chrome and Safari 1280 px: pass.

## 4. Links and buttons
- 214 links crawled; 2 external 403 (a firewall), opened by hand: fine.
- WhatsApp link opens with the pre-filled text on iPhone and Android.

## 5. Forms and checkout
- Gift message field saves to the order note: pass (Arabic and English).
- Discount code test: pass. Failed card: returns to cart, items kept.
- COD: confirmation WhatsApp message sent within 1 minute: pass.
- Pay-later widget on product page loads in Arabic: pass.

## 6. Tracking
- view_item, add_to_cart, begin_checkout, purchase: each once in
  Tag Assistant; GA4 debug view shows each once; Meta test events show
  purchase once with the same event_id as the server event: dedup
  works. With consent denied: no ad events. Reload on the order status
  page: purchase does not fire again.
- Defect (minor): the Google Ads purchase tag fires with value in AED
  but currency missing in one path; fixed and retested.

## 7. Speed
- Collection page, throttled mobile: LCP 2.9 s (target 2.5), CLS 0.04,
  weight 1.4 MB against 1.5 MB budget. Cause: hero 310 KB JPEG.
  Fix proposed: AVIF 70 KB. Major defect, accepted for a person's
  release with the fix scheduled 2026-12-07. [judgment]

## 8. Accessibility
- Automated scan: missing alt on 6 gift-box images (fixed); contrast
  4.1:1 on grey caption (fixed to 4.6:1).
- Keyboard: sticky announcement bar hid focused links (minor, fixed).

## 9. Language and direction
- Arabic: arrows mirrored; prices keep Western digits; one product name
  in Latin inside an Arabic sentence displayed correctly with bdi.

## 10. Search basics
- Titles and canonicals present; hreflang en/ar reciprocal; collection
  in sitemap.

## 11. Security and privacy
- HTTPS; no mixed content; third-party register updated: 6 scripts,
  all with owners. Cookies after reject: only essential.

## 12. Content match
- Prices shown VAT-inclusive; cart, checkout and email totals
  identical on 3 test orders (one at AED 138).

## 13. Rollback
- Duplicate of live theme saved before publish; publish the duplicate to
  roll back; 3 minutes; tested on staging.

## 14. Defects
- D1 major: hero image weight (LCP 2.9 s). Owner: web-developer.
- D2 minor: Ads tag currency. Fixed.
- D3 minor: alt text. Fixed.
- D4 minor: sticky bar over focus. Fixed.

## 15. Automated UX checks
- Run 2026-12-05 on 5 pages, 4 widths, 2 languages: no horizontal
  scroll; 2 flagged links were firewall false alarms; lab LCP as in
  section 7.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| D1 hero 310 KB to AVIF 70 KB, accepted | web-developer | 12-07 |
| Real card test, one refunded order | web-developer | release |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| operations-manager | sign off with D1 accepted; a person releases | 12-06 |
| ppc-specialist | start the gift campaign once released | 12-06 |
```
