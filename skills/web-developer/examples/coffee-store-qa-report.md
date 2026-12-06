# Pre-launch QA: tracking, links, speed, access (`qa-report`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-05
- Author: `web-developer`
- Status: signed off
- Built from: `landing-page-build` v1, `landing-page-spec` v1,
  `measurement-plan` v2
- Reviews: `seo-specialist`: agree, 2026-12-05; `cro-specialist`: change,
  2026-12-05
- Sign-off: `operations-manager`, 2026-12-06

## Scope
- Environment tested: staging theme preview, 2026-12-05, tester
  `web-developer`.
- Build or theme version tested: Shopify theme v2026.12.1 (gift-box
  collection).
- URLs tested: /collections/gift-boxes, 3 product pages, cart,
  checkout, and the Arabic versions.
- Not tested: live card payment; one refunded order is planned after a
  person releases the theme.

## Result
- Pass with accepted defects.
- Defects: 0 blocker, 1 major, 3 minor.

## Devices and browsers
| Device | Browser | Width (px) | Result | Evidence |
|--------|---------|------------|--------|----------|
| iPhone 15 | Safari | 375 | pass | shots/iphone-375.png |
| Android mid-range | Chrome | 360 | pass | shots/android-360.png |
| iPad | Safari | 768 | pass | shots/ipad-768.png |
| Desktop | Chrome | 1280 | pass | shots/desk-chrome.png |
| Desktop | Safari | 1280 | pass | shots/desk-safari.png |

## Links and buttons
- Crawl summary: 214 links checked, 0 broken; 2 external links returned
  403 because of a firewall and opened by hand: fine.
- Manual checks: the footer tel link opens the dialler on iPhone and
  Android: pass; the WhatsApp link opens with the pre-filled text on
  both: pass.

## Forms
| Case | Result | Record seen | Seconds |
|------|--------|-------------|---------|
| Sign-up valid | pass | list profile | 40 |
| Sign-up invalid email | rejected | none | 0 |
| Sign-up empty | rejected | none | 0 |
| Sign-up Arabic name | pass | list profile | 41 |
| Sign-up long text | trimmed, pass | list profile | 40 |
| Sign-up duplicate | merged | one profile | 0 |
| Sign-up spam bot | blocked | none | 0 |
| Gift message | pass | order note | 0 |
| Discount code | pass | order total | 0 |
| Failed card | back to cart | none | 0 |
| Cash on delivery | pass | order, unpaid | 60 |
| Pay-later widget | pass in Arabic | none | 0 |

Seconds is the time to the welcome email or the cash on delivery
confirmation; 0 means none is sent.

## Tracking
| Event | Preview | Debug | Helper | Denied | Reload |
|-------|---------|-------|--------|--------|--------|
| view_item | once | once | pass | none | fires |
| add_to_cart | once | once | pass | none | no action |
| begin_checkout | once | once | pass | none | fires |
| purchase | once | once | pass | none | none |

- Tools and versions: Tag Assistant (current extension), analytics
  debug view, Meta test events tool, 2026-12-05.
- Test traffic excluded: internal-traffic filter in analytics; the
  Meta test code removed before sign-off.
- Server and browser de-duplication: purchase counted once, with the
  same event_id in both; a changed id counted twice, as expected.

## Speed
- Method: throttled mobile profile, 2026-12-05.
- LCP 2900 ms against a target of 2500 ms, CLS 0.04, 61 requests.
- Interaction: total blocking time 140 ms.
- Weight 1433 KB against a budget of 1500 KB.
- Main cause and proposed fix: a 310 KB JPEG hero; convert to AVIF at
  about 70 KB.
- Field status: Not known: read the three vitals after a week of
  traffic.

## Accessibility
- Automated tool and result: axe DevTools; missing alt on 6 gift-box
  images and a 4.1:1 caption, both fixed (caption now 4.6:1).
- Keyboard pass after the sticky bar fix; 200% zoom pass; VoiceOver on
  iPhone pass.
- Six common categories: contrast and alt found and fixed; the other
  four none.

## Language and direction
- Arabic layout: pass, arrows mirrored, Western digits in prices.
- English layout: pass.
- Language switch: keeps the current product page: pass.
- Mixed-direction text: a Latin product name inside an Arabic sentence
  renders correctly with bdi: pass.

## Search basics
- Title and description: present on all tested pages.
- Canonical: present. Robots: index. hreflang en and ar: reciprocal.
- Schema: product markup valid. Redirects: Not applicable: none
  changed.
- Sitemap: the collection is in it.

## Security and privacy
- HTTPS and mixed content: pass.
- Headers: Not known: Shopify sets headers at the platform; read the
  response headers on the live site.
- Cookies after reject: essential only: pass.
- Scripts register: updated, 6 scripts, each with an owner.
- Secrets check: none in the theme files: pass.

## Content match
- Price: VAT-inclusive; cart, checkout and email totals identical on 3
  test orders (one at AED 138): pass.
- Offer: the gift-box offer text matches the copy: pass.
- Phone: matches the copy: pass.
- Address: matches the copy: pass.
- Claims: freshness wording matches the approved copy: pass.

## Rollback
- Restore point location: a duplicate of the live theme in the admin.
- Rollback steps: publish the duplicate theme.
- Rollback time: 3 minutes.
- Tested: yes, on staging.

## Defects
| Id | Severity | Where | Evidence | Owner | Status |
|----|----------|-------|----------|-------|--------|
| D1 | major | hero | LCP 2900 ms | `web-developer` | accepted |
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
| D1 hero to AVIF at 70 KB, accepted | `web-developer` | 2026-12-07 |
| Real card test, one refunded order | `web-developer` | 2026-12-06 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | start the gift campaign once released | 2026-12-06 |
| `cro-specialist` | read the speed and accessibility results | 2026-12-08 |
| `seo-specialist` | read the search basics and crawl results | 2026-12-08 |
| `marketing-analyst` | use the tracking test log | 2026-12-08 |
